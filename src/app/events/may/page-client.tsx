"use client";

import Image from "next/image";
import { Container } from "@/components/Container";
import { SponsorsSection } from "@/components/SponsorsSection";
import { RegistrationForm } from "@/app/events/may/RegistrationForm";
import { EVENT_LOCATION_URL } from "@/lib/event";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

export function MayEventPageClient() {
  const { language } = useLanguage();

  const details = [
    {
      key: "date",
      value: t("home.nextEventDate", language),
    },
    {
      key: "location",
      value: (
        <a
          href={EVENT_LOCATION_URL}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-white/40 underline-offset-4 transition hover:decoration-white"
        >
          Beograd – Kovilovo Resort
        </a>
      ),
    },
  ];

  return (
    <main>
      <section className="relative isolate flex min-h-[80svh] flex-col justify-end overflow-hidden bg-black pb-10 pt-28 text-white md:pb-14">
        <Image
          src="/prijava-2027.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          quality={85}
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/70 to-transparent" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/20" />
        <Container>
          <div className="fade-up">
            <h1 className="text-5xl font-semibold leading-none tracking-tight md:text-8xl">
              {t("event.title", language)}
            </h1>
            <p className="mt-5 max-w-2xl text-base text-white/85 md:text-lg">
              {t("event.description", language)}
            </p>
          </div>
          <dl className="fade-up delay-1 mt-10 grid gap-5 border-t border-white/25 pt-6 md:grid-cols-2 md:gap-8">
            {details.map((item) => (
              <div key={item.key}>
                <dt className="text-sm text-white/70">
                  {t(`event.details.${item.key}`, language)}
                </dt>
                <dd className="mt-1 text-lg font-medium md:text-xl">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-14 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <h2 className="section-title">{t("event.form.title", language)}</h2>
              <p className="mt-4 text-slate-600 dark:text-slate-300">
                {t("event.form.subtitle", language)}
              </p>
              <Image
                src="/plakat-2027.jpg"
                alt={`VAG Society Event, ${t("home.nextEventDate", language)}, Kovilovo Resort`}
                width={900}
                height={1600}
                sizes="280px"
                className="mt-8 hidden h-auto w-70 rounded-2xl lg:block"
              />
            </div>
            <RegistrationForm />
          </div>
        </Container>
      </section>

      <SponsorsSection />
    </main>
  );
}
