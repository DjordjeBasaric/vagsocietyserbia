"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { isAdmin, NOT_ADMIN_MESSAGE } from "@/lib/require-admin";
import { productSchema } from "@/lib/validators";

export type ProductActionState = {
  ok: boolean;
  message: string;
};

function parsePriceToCents(raw: string) {
  const normalized = raw.replace(/,/g, ".");
  const value = Number.parseFloat(normalized);
  if (Number.isNaN(value) || value <= 0) {
    return null;
  }
  return Math.round(value * 100);
}

/** Čuva proizvod: menja postojeći ako je poslat productId, inače pravi novi. */
export async function saveProduct(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };

  const productId = String(formData.get("productId") || "");
  const priceCents = parsePriceToCents(String(formData.get("price") || ""));
  if (!priceCents) {
    return { ok: false, message: "Cena mora biti broj veći od nule, na primer 25 ili 25,50." };
  }

  const parsed = productSchema.safeParse({
    name: String(formData.get("name") || ""),
    description: String(formData.get("description") || ""),
    priceCents,
    imageUrl: String(formData.get("imageUrl") || ""),
    category: String(formData.get("category") || ""),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Neispravni podaci." };
  }

  try {
    if (productId) {
      await prisma.product.update({ where: { id: productId }, data: parsed.data });
    } else {
      await prisma.product.create({ data: parsed.data });
    }
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Proizvod nije sačuvan. Pokušajte ponovo." };
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, message: productId ? "Izmene su sačuvane." : "Proizvod je dodat." };
}

export async function deleteProduct(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };

  const productId = String(formData.get("productId") || "");
  try {
    const orders = await prisma.order.count({ where: { productId } });
    if (orders > 0) {
      return {
        ok: false,
        message: "Proizvod ima narudžbine, pa ne može da se obriše. Umesto toga ga sakrijte iz prodavnice.",
      };
    }
    await prisma.product.delete({ where: { id: productId } });
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Proizvod nije obrisan. Pokušajte ponovo." };
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, message: "" };
}
