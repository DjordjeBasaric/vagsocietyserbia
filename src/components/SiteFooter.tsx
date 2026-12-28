"use client";

import Image from "next/image";
import Link from "next/link";
import { FiInstagram, FiMail, FiMapPin } from "react-icons/fi";
import { Container } from "@/components/Container";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const linkClass =
  "inline-flex min-h-11 items-center gap-3 text-white/80 transition hover:text-white";

export function SiteFooter() {
  const { language } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-neutral-950 pb-32 pt-14 text-white md:pb-10 md:pt-20">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.6fr_0.7fr_1.2fr] md:gap-10">
          <div>
            <Link href="/" className="inline-block transition hover:opacity-70">
              <Image
                src="/logo/vss_logo_white.png"
                alt="VagSocietySerbia"
                width={1500}
                height={407}
                sizes="220px"
                className="h-auto w-48 md:w-55"
              />
            </Link>
            <p className="mt-6 max-w-sm text-white/70">{t("footer.description", language)}</p>
          </div>

          <nav aria-labelledby="footer-menu">
            <h2 id="footer-menu" className="mb-2 text-lg font-semibold">
              {t("footer.menuTitle", language)}
            </h2>
            <ul>
              <li>
                <Link href="/" className={linkClass}>
                  {t("nav.home", language)}
                </Link>
              </li>
              <li>
                <Link href="/events/may" className={linkClass}>
                  {t("nav.event", language)}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="mb-2 text-lg font-semibold">{t("footer.contactTitle", language)}</h2>
            <ul>
              <li>
                <a href="mailto:vagsocietyserbia@gmail.com" className={linkClass}>
                  <FiMail aria-hidden className="h-5 w-5 shrink-0" />
                  vagsocietyserbia@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/vag_society_serbia/"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  <FiInstagram aria-hidden className="h-5 w-5 shrink-0" />
                  @vag_society_serbia
                </a>
              </li>
              <li className="flex min-h-11 items-center gap-3 text-white/80">
                <FiMapPin aria-hidden className="h-5 w-5 shrink-0" />
                {t("footer.location", language)}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-white/60 md:mt-16 md:flex-row md:justify-between">
          <p>{t("footer.rights", language, { year })}</p>
          <p>
            Developed by{" "}
            <a
              href="https://www.instagram.com/djordjebasaric/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white"
            >
              Đorđe Basarić
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
