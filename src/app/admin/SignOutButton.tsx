"use client";

import { signOut } from "next-auth/react";
import { FiLogOut } from "react-icons/fi";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-black"
    >
      <FiLogOut aria-hidden className="h-4 w-4" />
      Odjavi se
    </button>
  );
}
