import type { Prisma, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export type RegistrationSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 30;
const MAX_TAKE = 600;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Stare HEIC slike: Cloudinary ih na osnovu nastavka isporučuje kao JPG. */
const displayUrl = (url: string) =>
  url.startsWith("https://res.cloudinary.com/") ? url.replace(/\.hei[cf]$/i, ".jpg") : url;

/** Mala slova bez kvačica: „Čačak“ = „cacak“, „Đorđe“ = „djordje“ = „dorde“. */
const fold = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ|dj/g, "d");

const phoneDigits = (phone: string) => phone.replace(/\D/g, "");

/**
 * Traži po imenu, emailu, telefonu, automobilu, mestu i tekstu o automobilu.
 * Svaka reč mora da se nađe u bar jednom od tih polja.
 */
async function findMatchingIds(eventYear: number, query: string): Promise<string[]> {
  const words = fold(query)
    .split(/\s+/)
    // „060/123-456“ i „+38160123456“ se porede samo po ciframa
    .map((word) => (/^[+(]?\d[\d/()-]{2,}$/.test(word) ? phoneDigits(word) : word))
    .filter(Boolean);
  const rows = await prisma.eventRegistration.findMany({
    where: { eventYear },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      carModel: true,
      country: true,
      city: true,
      additionalInfo: true,
    },
  });

  return rows
    .filter((row) => {
      const text = fold(
        [
          row.firstName,
          row.lastName,
          row.email,
          row.phone,
          phoneDigits(row.phone),
          phoneDigits(row.phone).replace(/^(00)?381/, "0"),
          row.carModel,
          row.country,
          row.city,
          row.additionalInfo ?? "",
        ].join("\n")
      );
      return words.every((word) => text.includes(word));
    })
    .map((row) => row.id);
}

export async function loadRegistrations(
  eventYear: number,
  params: Awaited<RegistrationSearchParams>
) {
  const statusParam = first(params.status);
  const status: RegistrationStatus =
    statusParam === "approved" ? "APPROVED" : statusParam === "declined" ? "DECLINED" : "PENDING";
  const query = (first(params.q) ?? "").trim().slice(0, 100);
  const oldestFirst = first(params.sort) === "oldest";
  const requested = Number.parseInt(first(params.take) ?? "", 10);
  const take = Number.isFinite(requested)
    ? Math.min(Math.max(requested, PAGE_SIZE), MAX_TAKE)
    : PAGE_SIZE;

  const where: Prisma.EventRegistrationWhereInput = {
    eventYear,
    ...(query ? { id: { in: await findMatchingIds(eventYear, query) } } : {}),
  };
  const [groups, rows] = await Promise.all([
    prisma.eventRegistration.groupBy({ by: ["status"], where, _count: { _all: true } }),
    prisma.eventRegistration.findMany({
      where: { ...where, status },
      orderBy: [{ createdAt: oldestFirst ? "asc" : "desc" }, { id: "asc" }],
      include: { images: { orderBy: { createdAt: "asc" } } },
      take,
    }),
  ]);

  const counts = { PENDING: 0, APPROVED: 0, DECLINED: 0 };
  for (const group of groups) counts[group.status] = group._count._all;

  return {
    status,
    query,
    oldestFirst,
    counts,
    nextTake: counts[status] > rows.length && take < MAX_TAKE ? take + PAGE_SIZE : null,
    registrations: rows.map((row) => ({
      id: row.id,
      name: `${row.firstName} ${row.lastName}`.trim(),
      email: row.email,
      phone: row.phone,
      carModel: row.carModel,
      country: row.country,
      city: row.city,
      arrivingWithTrailer: row.arrivingWithTrailer,
      additionalInfo: row.additionalInfo,
      language: row.language,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      images: row.images.map((image) => ({ id: image.id, url: displayUrl(image.url) })),
    })),
  };
}

export type RegistrationsData = Awaited<ReturnType<typeof loadRegistrations>>;
export type RegistrationItem = RegistrationsData["registrations"][number];
