"use server";

import { revalidatePath } from "next/cache";
import { readFileSync } from "fs";
import { join } from "path";
import { prisma } from "@/lib/db";
import { eventRegistrationSchema } from "@/lib/validators";
import { storeEventImages } from "@/lib/file-storage";
import { sendEmail } from "@/lib/email";
import { CURRENT_EVENT_YEAR } from "@/lib/event";
import { buildApprovedEmail, buildDeclinedEmail, buildPendingEmail } from "@/lib/registration-emails";
import { isAdmin, NOT_ADMIN_MESSAGE } from "@/lib/require-admin";

export type RegistrationActionState = {
  ok: boolean;
  message: string;
};

function normalizeLanguage(value: unknown): "sr" | "en" {
  return String(value).toLowerCase() === "en" ? "en" : "sr";
}

function isAllowedCarImage(file: File) {
  const type = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  const isJpeg =
    type === "image/jpeg" ||
    type === "image/jpg" ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg");
  const isPng = type === "image/png" || name.endsWith(".png");
  const isHeic =
    type === "image/heic" ||
    type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif");
  return isJpeg || isPng || isHeic;
}

export async function submitEventRegistration(
  _prevState: RegistrationActionState,
  formData: FormData
): Promise<RegistrationActionState> {
  try {
    // Pokušaj da dobiješ podatke sa i bez prefiksa (Next.js dodaje prefiks)
    const getValue = (key: string) => {
      // Prvo probaj bez prefiksa
      let value = formData.get(key);
      if (!value) {
        // Probaj sa prefiksom 1_
        value = formData.get(`1_${key}`);
      }
      return value;
    };

    const getAllValues = (key: string) => {
      // Prvo probaj bez prefiksa
      let values = formData.getAll(key);
      if (values.length === 0) {
        // Probaj sa prefiksom 1_
        values = formData.getAll(`1_${key}`);
      }
      return values;
    };

    const raw = {
      fullName: String(getValue("fullName") || ""),
      email: String(getValue("email") || ""),
      phone: String(getValue("phone") || ""),
      carModel: String(getValue("carModel") || ""),
      country: String(getValue("country") || ""),
      city: String(getValue("city") || ""),
      arrivingWithTrailer: getValue("arrivingWithTrailer") === "on",
      additionalInfo: String(getValue("additionalInfo") || ""),
    };
    const language = normalizeLanguage(getValue("language"));

    const parsed = eventRegistrationSchema.safeParse(raw);
    if (!parsed.success) {
      console.error("[Registration] Validation error:", parsed.error);
      return {
        ok: false,
        message: parsed.error.issues[0]?.message || "Neispravni podaci.",
      };
    }

    const allCarImages = getAllValues("carImages");
    const files = allCarImages.filter((file) => {
      return file instanceof File && file.size > 0;
    }) as File[];

    const invalid = files.find((f) => !isAllowedCarImage(f));
    if (invalid) {
      return {
        ok: false,
        message:
          language === "en"
            ? "Only JPG/JPEG, PNG and HEIC/HEIF image formats are allowed."
            : "Dozvoljeni su samo JPG/JPEG, PNG i HEIC/HEIF formati slika.",
      };
    }

    // Check file sizes (Vercel max request body is 4.5MB, use 4MB total with margin)
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB per file
    const MAX_TOTAL_SIZE = 4 * 1024 * 1024; // 4MB total

    const oversized = files.find((f) => f.size > MAX_FILE_SIZE);
    if (oversized) {
      return {
        ok: false,
        message:
          language === "en"
            ? `File "${oversized.name}" is too large (max 2MB per image). Please select smaller images.`
            : `Fajl "${oversized.name}" je prevelik (max 2MB po slici). Molimo izaberite manje slike.`,
      };
    }

    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      return {
        ok: false,
        message:
          language === "en"
            ? "Total size of all images is too large (max 4MB). Please select fewer or smaller images."
            : "Ukupna veličina svih slika je prevelika (max 4MB). Molimo izaberite manje ili manje slika.",
      };
    }

    console.log(`[Registration] Received ${allCarImages.length} carImages entries, ${files.length} valid files`);

    if (files.length < 3) {
      return {
        ok: false,
        message:
          language === "en"
            ? `At least 3 photos are required. Received: ${files.length}.`
            : `Potrebno je najmanje 3 fotografije. Primljeno: ${files.length}.`,
      };
    }

    if (files.length > 5) {
      return {
        ok: false,
        message:
          language === "en"
            ? "You can upload a maximum of 5 photos."
            : "Maksimalno je moguće poslati 5 fotografija.",
      };
    }

    const nameParts = parsed.data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] ?? "";
    const lastName = nameParts.slice(1).join(" ");

    // Note: if Prisma Client types are stale in-editor, keep the call permissive.
    // Runtime is validated by the database schema/migrations.
    const registration = await (prisma.eventRegistration as any).create({
      data: {
        firstName,
        lastName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone.trim(),
        language,
        carModel: parsed.data.carModel,
        country: parsed.data.country,
        city: parsed.data.city,
        arrivingWithTrailer: parsed.data.arrivingWithTrailer,
        additionalInfo: parsed.data.additionalInfo || "",
        eventYear: CURRENT_EVENT_YEAR,
      },
    });

    try {
      const stored = await storeEventImages(files, registration.id);
      await prisma.carImage.createMany({
        data: stored.map((file) => ({
          url: file.url,
          registrationId: registration.id,
        })),
      });
    } catch (uploadError) {
      console.error("[Registration] Failed to store images:", uploadError);
      // Bez ovoga bi ostala prijava bez slika, a ponovni pokušaj bi napravio duplikat
      await prisma.eventRegistration.delete({ where: { id: registration.id } });
      return {
        ok: false,
        message:
          language === "en"
            ? "The photos could not be uploaded, so the registration was not sent. Please try again."
            : "Slike nisu otpremljene, pa prijava nije poslata. Pokušajte ponovo.",
      };
    }

    // Pokušaj da pošalješ email, ali ne dozvoli da greška spreči čuvanje prijave
    try {
      const emailPayload = buildPendingEmail(language, registration.firstName);
      await sendEmail({
        to: registration.email,
        subject: emailPayload.subject,
        text: emailPayload.text,
        html: emailPayload.html,
      });
    } catch (emailError) {
      console.error("[Registration] Failed to send confirmation email:", emailError);
      // Ne baci grešku - prijava je već sačuvana
    }

    revalidatePath("/events/may");
    return {
      ok: true,
      message: "",
    };
  } catch (error) {
    console.error("[Registration] Error:", error);
    return {
      ok: false,
      message:
        formData.get("language") === "en"
          ? "The registration could not be sent. Please try again."
          : "Prijava nije poslata. Pokušajte ponovo.",
    };
  }
}

export type Decision = "APPROVED" | "DECLINED";
export type DecisionResult = { ok: boolean; emailSent: boolean; message: string };

function loadPriceListAttachment() {
  try {
    const content = readFileSync(join(process.cwd(), "public", "cenovnik_resort.jpg"));
    return [{ filename: "cenovnik_resort.jpg", content }];
  } catch (error) {
    console.warn("[Registration] Failed to load price list attachment:", error);
    return undefined;
  }
}

/** Menja status prijave i učesniku šalje mejl o odluci. */
export async function decideRegistration(
  id: string,
  previousStatus: "PENDING" | Decision,
  decision: Decision
): Promise<DecisionResult> {
  if (!(await isAdmin())) {
    return { ok: false, emailSent: false, message: NOT_ADMIN_MESSAGE };
  }
  if (decision !== "APPROVED" && decision !== "DECLINED") {
    return { ok: false, emailSent: false, message: "Nepoznata odluka." };
  }

  try {
    // Arhivirane prijave se ne menjaju, a prethodni status sprečava dvostruki mejl
    // ako je drugi administrator u međuvremenu već odlučio.
    const { count } = await prisma.eventRegistration.updateMany({
      where: {
        AND: [{ status: previousStatus }, { status: { not: decision } }],
        id,
        eventYear: CURRENT_EVENT_YEAR,
      },
      data: { status: decision },
    });
    if (count === 0) {
      return {
        ok: false,
        emailSent: false,
        message: "Ova prijava je u međuvremenu promenjena. Osvežili smo spisak.",
      };
    }
  } catch (error) {
    console.error("[Registration] Failed to save decision:", error);
    return {
      ok: false,
      emailSent: false,
      message: "Odluka nije sačuvana i mejl nije poslat. Pokušajte ponovo.",
    };
  }

  let emailSent = false;
  try {
    const registration = await prisma.eventRegistration.findUniqueOrThrow({ where: { id } });
    const lang = normalizeLanguage(registration.language);
    const email =
      decision === "APPROVED"
        ? buildApprovedEmail(lang, registration.firstName)
        : buildDeclinedEmail(lang, registration.firstName);
    emailSent = await sendEmail({
      to: registration.email,
      ...email,
      attachments: decision === "APPROVED" ? loadPriceListAttachment() : undefined,
    });
  } catch (error) {
    console.error("[Registration] Failed to send decision email:", error);
  }

  revalidatePath("/admin/events");
  return { ok: true, emailSent, message: "" };
}
