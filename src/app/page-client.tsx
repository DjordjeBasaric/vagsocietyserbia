"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiInstagram } from "react-icons/fi";
import { Container } from "@/components/Container";
import { EventCountdown } from "@/components/EventCountdown";
import { EventGallery } from "@/components/EventGallery";
import { OurEvents } from "@/components/OurEvents";
import { ProjectStrip } from "@/components/ProjectStrip";
import { SponsorsSection } from "@/components/SponsorsSection";
import { EVENT_LOCATION_URL } from "@/lib/event";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

// Telefon dobija uspravan video, a računar široki: isti snimak u tri uspravna kadra.
// Za novi video dodati fajl pod novim imenom, da pregledači ne prikažu stari iz keša.
const HERO_VIDEO = "/video/skup-2026.mp4";
const HERO_POSTER = "/video/skup-2026.jpg";
const HERO_VIDEO_WIDE = "/video/skup-2026-siroki.mp4";
const HERO_POSTER_WIDE = "/video/skup-2026-siroki.jpg";

export function HomePageClient() {
  const { language } = useLanguage();

  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = async () => {
      try {
        await video.play();
      } catch {
        // Autoplay blocked
      }
    };

    if (video.readyState >= 3) {
      tryPlay();
    }
    video.addEventListener("canplay", tryPlay, { once: true });
    return () => video.removeEventListener("canplay", tryPlay);
  }, []);

  // Stats
  const stats = [
    { key: "founded", value: "2023" },
    { key: "members", value: "100+" },
  ];

  return (
    <>
      <main className="pb-24 md:pb-0">
      <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-black pb-32 pt-24 md:pb-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image src={HERO_POSTER} alt="" fill sizes="100vw" className="object-cover lg:hidden" />
          <Image
            src={HERO_POSTER_WIDE}
            alt=""
            fill
            sizes="100vw"
            className="hidden object-cover lg:block"
          />
          <video
            ref={videoRef}
            className="hero-video absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            controls={false}
            controlsList="nodownload noplaybackrate noremoteplayback"
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
          >
            <source src={HERO_VIDEO} type="video/mp4" media="(max-width: 1023px)" />
            <source src={HERO_VIDEO_WIDE} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        </div>

        <Container>
          <div className="relative z-10 flex flex-col gap-10 text-white lg:flex-row lg:items-end lg:justify-between">
            <div className="fade-up delay-1">
              <h1 className="sr-only">VagSocietySerbia</h1>
              <p className="text-lg text-white/85 md:text-xl">
                {t("home.stats.nextEvent", language)}
              </p>
              <p className="mt-2 max-w-[9ch] text-6xl font-semibold leading-none tracking-tight md:text-8xl">
                {t("home.nextEventDate", language)}
              </p>
              <p className="mt-5 text-lg text-white/85 md:text-xl">
                <a
                  href={EVENT_LOCATION_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-white/40 underline-offset-4 transition hover:text-white hover:decoration-white"
                >
                  {t("home.nextEventLocation", language)}
                </a>
              </p>
            </div>
            <div className="fade-up delay-2">
              <EventCountdown />
            </div>
          </div>
        </Container>
      </section>

      <EventGallery />

      <section className="py-16 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div className="space-y-4">
              <h2 className="section-title">{t("home.story.title", language)}</h2>
              <p className="text-slate-600 dark:text-slate-300">
                {t("home.story.paragraph1", language)}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                {t("home.story.paragraph2", language)}
              </p>
              <dl className="flex gap-12 pt-4">
                {stats.map((stat) => (
                  <div key={stat.key} className="flex flex-col-reverse">
                    <dt className="text-sm text-slate-500 dark:text-slate-400">
                      {t(`home.stats.${stat.key}`, language)}
                    </dt>
                    <dd className="text-3xl font-semibold text-slate-900 dark:text-white">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/events/may"
                className="inline-block pt-2 text-sm text-slate-500 underline underline-offset-4 decoration-black/20 transition hover:text-slate-900 hover:decoration-black/60 dark:text-slate-400 dark:decoration-white/20 dark:hover:text-white dark:hover:decoration-white/60"
              >
                {t("home.registerButton", language)}
              </Link>
            </div>
            <div className="flex justify-center py-6 lg:py-0">
              <Image
                src="/logo/vss_logo_black.png"
                alt="VagSocietySerbia"
                width={1500}
                height={407}
                sizes="(min-width: 1024px) 500px, 80vw"
                className="h-auto w-full max-w-lg dark:hidden"
              />
              <Image
                src="/logo/vss_logo_white.png"
                alt="VagSocietySerbia"
                width={1500}
                height={407}
                sizes="(min-width: 1024px) 500px, 80vw"
                className="hidden h-auto w-full max-w-lg dark:block"
              />
            </div>
          </div>
        </Container>
      </section>

      <ProjectStrip />

      <section className="relative isolate flex min-h-[70svh] items-end overflow-hidden bg-black py-14 text-white md:py-20">
        <Image
          src="/gallery/36.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={85}
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/50 to-black/10" />
        <Container>
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-balance text-4xl font-semibold leading-tight md:text-6xl">
                {t("home.join.title", language)}
              </h2>
              <p className="mt-4 max-w-xl text-base text-white/85 md:text-lg">
                {t("home.join.description", language)}
              </p>
            </div>
            <a
              href="https://www.instagram.com/vag_society_serbia/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-medium text-black transition hover:bg-black hover:text-white"
            >
              <FiInstagram aria-hidden className="h-5 w-5" />
              Instagram
            </a>
          </div>
        </Container>
      </section>

      <OurEvents />

      <SponsorsSection />
    </main>
    </>
  );
}

