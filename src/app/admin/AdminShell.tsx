import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "@/app/admin/SignOutButton";

const navItems = [
  { key: "events", label: "Prijave", href: "/admin/events" },
  { key: "archive", label: "Arhiva", href: "/admin/archive" },
  { key: "products", label: "Proizvodi", href: "/admin/products" },
  { key: "orders", label: "Narudžbine", href: "/admin/orders" },
] as const;

type AdminSection = (typeof navItems)[number]["key"];

export function AdminShell({
  title,
  active,
  children,
}: {
  title: string;
  active: AdminSection;
  children: ReactNode;
}) {
  return (
    <div className="force-light min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white lg:sticky lg:top-0 lg:z-30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 px-4 md:px-8">
          <Link href="/" title="Otvori sajt" className="flex h-16 items-center">
            <Image
              src="/logo/vss_logo_black.png"
              alt="VagSocietySerbia, otvori sajt"
              width={1500}
              height={407}
              sizes="110px"
              className="h-auto w-[104px]"
              priority
            />
          </Link>
          <nav
            aria-label="Administracija"
            className="order-last -mx-1 flex w-full gap-1 lg:order-none lg:mx-0 lg:w-auto lg:flex-1"
          >
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={item.key === active ? "page" : undefined}
                className={`flex h-12 items-center border-b-2 px-3 text-sm font-medium transition lg:h-16 ${
                  item.key === active
                    ? "border-black text-black"
                    : "border-transparent text-neutral-600 hover:text-black"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <h1 className="mb-5 text-2xl font-semibold md:text-3xl">{title}</h1>
        {children}
      </main>
    </div>
  );
}
