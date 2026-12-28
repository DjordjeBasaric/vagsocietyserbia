import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

/** Server akcije mogu da se pozovu i mimo /admin strana, pa svaka sama proverava prijavu. */
export async function isAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  return Boolean(session?.user);
}

/**
 * Poziva se na početku svake admin strane, pre čitanja podataka. middleware.ts radi isto,
 * ali se ne pokreće u razvojnom režimu, pa strane ne smeju da zavise samo od njega.
 */
export async function requireAdmin(path: string): Promise<void> {
  if (!(await isAdmin())) redirect(`/admin/login?next=${encodeURIComponent(path)}`);
}

export const NOT_ADMIN_MESSAGE = "Prijava je istekla. Osvežite stranicu i prijavite se ponovo.";
