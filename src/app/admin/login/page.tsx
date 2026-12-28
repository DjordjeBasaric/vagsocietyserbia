"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { ui } from "@/app/admin/ui";

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? "";
  // Samo adrese unutar admina, da link ne može da odvede na tuđi sajt
  const next = /^\/admin(?:[/?]|$)/.test(nextParam) ? nextParam : "/admin/events";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      setError("Email ili lozinka nisu ispravni.");
      setLoading(false);
      return;
    }
    router.replace(next);
  }

  return (
    <main className="force-light grid min-h-screen place-items-center bg-neutral-50 p-4 text-neutral-900">
      <div className={`${ui.card} w-full max-w-sm p-6 md:p-8`}>
        <Image src="/logo/vss_logo_black.png" alt="VagSocietySerbia" width={1500} height={407} sizes="150px" className="h-auto w-36" priority />
        <h1 className="mt-6 text-2xl font-semibold">Prijava u administraciju</h1>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className={ui.label}>Email adresa</label>
            <input id="email" name="email" type="email" autoComplete="username" autoFocus className={ui.input} required />
          </div>
          <div>
            <label htmlFor="password" className={ui.label}>Lozinka</label>
            <input id="password" name="password" type="password" autoComplete="current-password" className={ui.input} required />
          </div>
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
          <button type="submit" className={`${ui.primary} w-full`} disabled={loading}>
            {loading ? "Prijavljujem..." : "Prijavi se"}
          </button>
        </form>
      </div>
    </main>
  );
}
