"use client";

import * as React from "react";
import Image from "next/image";
import { usePhotoLightbox, type Photo } from "@/components/PhotoLightbox";
import grocka2025 from "@/data/grocka-2025-gallery.json";
import grocka2026 from "@/data/grocka-2026-gallery.json";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

type PastEvent = { place: string; year: number; photos: Photo[]; covers: number[] };

// Najnoviji skup ide prvi. `covers` su redni brojevi (od 0) slika koje se smenjuju kao naslovne.
// Slike se dodaju komandom: npm run event-photos -- folder naziv
const EVENTS: PastEvent[] = [
  { place: "Grocka", year: 2026, photos: grocka2026, covers: [0, 1, 5] },
  { place: "Grocka", year: 2025, photos: grocka2025, covers: [0, 4, 3, 12] },
];

const COVER_DURATION = 6000;

const gutter = "px-6 md:px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]";

export function OurEvents() {
  const { language } = useLanguage();

  return (
    <section className="bg-neutral-950 pt-16 text-white md:pt-24">
      <h2 className={`${gutter} pb-8 text-4xl font-semibold leading-tight md:pb-12 md:text-6xl`}>
        {t("home.ourEvents.title", language)}
      </h2>
      <div className="space-y-1.5 md:space-y-2">
        {EVENTS.map((event) => (
          <EventPanel key={`${event.place}-${event.year}`} {...event} />
        ))}
      </div>
    </section>
  );
}

function EventPanel({ place, year, photos, covers }: PastEvent) {
  const { language } = useLanguage();
  const name = `${place} ${year}`;
  const { open, isOpen, lightbox } = usePhotoLightbox(photos, name);
  const panelRef = React.useRef<HTMLElement | null>(null);
  const [slide, setSlide] = React.useState({ current: 0, previous: -1, furthest: 0 });
  const [loaded, setLoaded] = React.useState<number[]>([]);
  const [inView, setInView] = React.useState(false);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (!panelRef.current) return;
    // Preko pola ekrana, pa se dva skupa nikad ne smenjuju istovremeno
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.6 }
    );
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  const next = (slide.current + 1) % covers.length;
  const running = inView && !paused && !isOpen && covers.length > 1 && loaded.includes(next);

  React.useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () =>
        setSlide(({ current, furthest }) => ({
          current: next,
          previous: current,
          furthest: Math.max(furthest, next),
        })),
      COVER_DURATION
    );
    return () => window.clearTimeout(timer);
  }, [running, next]);

  const coverIndex = covers[slide.current];
  const openLabel = (index: number) =>
    `${name}: ${t("home.eventGallery.open", language, { number: index + 1 })}`;

  return (
    <article
      ref={panelRef}
      className="relative isolate flex min-h-[85svh] flex-col justify-end overflow-hidden pb-6 pt-40 md:min-h-svh md:pb-10"
      onFocus={(event) => setPaused(event.target.matches(":focus-visible"))}
      onBlur={() => setPaused(false)}
    >
      {covers.map((photoIndex, i) =>
        // Sledeća naslovna se učitava tek kad je skup na ekranu
        i === 0 || i <= slide.furthest + (inView ? 1 : 0) ? (
          <Image
            key={photoIndex}
            src={photos[photoIndex].src}
            alt=""
            fill
            sizes="100vw"
            quality={85}
            onLoad={() => setLoaded((list) => (list.includes(i) ? list : [...list, i]))}
            // Nova slika se pojavljuje preko prethodne, pa pozadina nikad ne potamni
            className={`object-cover ${
              i === slide.current
                ? "-z-10 opacity-100 transition-opacity duration-[2000ms] ease-in-out motion-reduce:transition-none"
                : i === slide.previous
                  ? "-z-20 opacity-100"
                  : "-z-30 opacity-0"
            }`}
          />
        ) : null
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
      <button
        type="button"
        onClick={() => open(coverIndex)}
        aria-label={openLabel(coverIndex)}
        className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      />

      <h3 className={`${gutter} pointer-events-none relative font-semibold leading-[0.85] tracking-tight`}>
        <span className="block text-7xl md:text-[10rem]">{place}</span>
        <span className="mt-3 block text-4xl md:mt-5 md:text-7xl">{year}</span>
      </h3>

      <div
        role="group"
        aria-label={name}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`no-scrollbar relative mt-8 flex snap-x gap-2 overflow-x-auto scroll-px-6 py-1 md:mt-12 md:gap-3 md:scroll-px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] ${gutter}`}
      >
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => open(index)}
            aria-label={openLabel(index)}
            className="relative h-28 shrink-0 cursor-zoom-in snap-start overflow-hidden rounded-lg transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-44"
            style={{ aspectRatio: photo.width / photo.height }}
          >
            <Image src={photo.src} alt="" fill sizes="(min-width: 768px) 270px, 170px" className="object-cover" />
          </button>
        ))}
      </div>
      {lightbox}
    </article>
  );
}
