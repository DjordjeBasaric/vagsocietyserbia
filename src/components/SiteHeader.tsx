 "use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiShoppingCart } from "react-icons/fi";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

// Prodavnica je privremeno sakrivena iz menija; stranica /shop i dalje radi
const SHOW_SHOP = false;

function getNavItems(lang: "sr" | "en") {
  return [
    {
      href: "/",
      label: t("nav.home", lang),
      icon: (
        <FiHome aria-hidden className="h-6 w-6" strokeWidth={1.4} />
      ),
    },
    ...(SHOW_SHOP
      ? [
          {
            href: "/shop",
            label: t("nav.shop", lang),
            icon: (
              <FiShoppingCart aria-hidden className="h-6 w-6" strokeWidth={1.5} />
            ),
          },
        ]
      : []),
    {
      href: "/events/may",
      label: t("nav.event", lang),
      icon: (
        <span
          aria-hidden
          className="inline-flex h-6 w-12 translate-y-[3px] items-center justify-center"
        >
          <Image
            src="/navbar/corrado_skup_black.png"
            alt=""
            width={96}
            height={48}
            className="block h-6 w-auto object-contain dark:hidden"
            sizes="48px"
          />
          <Image
            src="/navbar/corrado_skup_white.png"
            alt=""
            width={96}
            height={48}
            className="hidden h-6 w-auto object-contain dark:block"
            sizes="48px"
          />
        </span>
      ),
    },
  ];
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const isPageScrolled = () => window.scrollY > 24;
const isPageScrolledOnServer = () => false;

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const { language } = useLanguage();
  const navItems = getNavItems(language);
  const hasHero = pathname === "/" || pathname === "/events/may";
  const isScrolled = React.useSyncExternalStore(
    subscribeToScroll,
    isPageScrolled,
    isPageScrolledOnServer
  );
  // Na vrhu ovih strana navbar stoji preko videa/slike: providan, sa belim logom i tekstom
  const isOverlay = hasHero && !isScrolled;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const navByHref = new Map(navItems.map((item) => [item.href, item]));
  const mobileNav = ["/shop", "/", "/events/may"]
    .map((href) => navByHref.get(href))
    .filter(Boolean) as typeof navItems;

  const activeMobileIndex = Math.max(
    0,
    mobileNav.findIndex((item) => isActive(item.href))
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-16 transition-colors duration-300 md:h-20 ${
          hasHero ? "-mb-16 md:-mb-20" : ""
        } ${
          isOverlay
            ? "dark bg-transparent"
            : "bg-white/95 shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur-xl dark:bg-black/80 dark:shadow-[0_1px_0_rgba(255,255,255,0.1)]"
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between px-6 md:px-10">
          <Link href="/" className="transition hover:opacity-70" aria-label="VagSocietySerbia">
            <Logo size={128} className="w-[104px] md:w-32" />
          </Link>
          <div className="flex items-center gap-1 md:gap-2">
            <nav
              aria-label={language === "sr" ? "Glavna navigacija" : "Main navigation"}
              className="mr-4 hidden items-center gap-8 md:flex"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative py-2 text-base font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 motion-reduce:after:transition-none ${
                    isActive(item.href)
                      ? "text-black after:scale-x-100 dark:text-white"
                      : "text-black/65 after:scale-x-0 hover:text-black dark:text-white/75 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <nav
        aria-label="Primarna navigacija"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-3xl bg-white/90 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] ring-1 ring-black/5 backdrop-blur-xl dark:bg-neutral-900/90 dark:ring-white/10 md:hidden"
      >
        <div className="relative flex items-stretch">
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 rounded-[1.125rem] bg-black/[0.07] dark:bg-white/15 transition-transform duration-300 ease-out"
            style={{
              width: `${100 / Math.max(1, mobileNav.length)}%`,
              transform: `translateX(${activeMobileIndex * 100}%)`,
            }}
          />
          {mobileNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-1 rounded-[1.125rem] px-2 py-2 transition ${
                isActive(item.href)
                  ? "text-black dark:text-white"
                  : "text-black/65 dark:text-white/70"
              }`}
            >
              <span className="flex h-6 items-center text-black dark:text-white">{item.icon}</span>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
