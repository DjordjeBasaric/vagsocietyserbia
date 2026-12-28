"use client";

import * as React from "react";
import Image from "next/image";
import { SPONSORS, type Sponsor } from "@/data/sponsors";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const ROW_COUNT = 3;
const COPIES = 3;
/** Brzina redova u px/s; negativna vrednost ide udesno. */
const ROW_SPEEDS = [32, -26, 38];
/** Koliko brzo (u sekundama) red posle prevlačenja vraća svoju brzinu. */
const SETTLE_TIME = 0.7;
const MAX_FLICK_SPEED = 2500;

/** Raspoređuje sponzore u redove; razlika između redova je najviše 1. */
function splitIntoRows(list: readonly Sponsor[]): Sponsor[][] {
  const rows: Sponsor[][] = [];
  let start = 0;
  for (let i = 0; i < ROW_COUNT; i++) {
    const size = Math.ceil((list.length - start) / (ROW_COUNT - i));
    rows.push(list.slice(start, start + size));
    start += size;
  }
  return rows;
}

const ROWS = splitIntoRows(SPONSORS);

function SponsorRow({ sponsors, speed }: { sponsors: Sponsor[]; speed: number }) {
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const motion = React.useRef({
    offset: 0,
    velocity: 0,
    hovered: false,
    dragging: false,
    lastX: 0,
    lastTime: 0,
  });

  React.useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;

    const state = motion.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let blockWidth = 0;
    let frame = 0;
    let previous = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (!state.dragging) {
        const target = state.hovered || reducedMotion.matches ? 0 : speed;
        state.velocity += (target - state.velocity) * (1 - Math.exp(-dt / SETTLE_TIME));
        state.offset += state.velocity * dt;
      }
      if (blockWidth > 0) {
        state.offset = ((state.offset % blockWidth) + blockWidth) % blockWidth;
        track.style.transform = `translate3d(${-state.offset}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      blockWidth = track.offsetWidth / COPIES;
    });
    resize.observe(track);

    // Animacija radi samo dok je red na ekranu
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visibility.observe(row);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [speed]);

  const endDrag = (event: React.PointerEvent) => {
    const state = motion.current;
    if (!state.dragging) return;
    state.dragging = false;
    // Ako je pokazivač mirovao pre puštanja, red ne treba da odleti
    if (event.timeStamp - state.lastTime > 80) state.velocity = 0;
  };

  return (
    <div
      ref={rowRef}
      // pan-y: vodoravni potez pomera red, a uspravni i dalje skroluje stranicu
      className="cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") motion.current.hovered = true;
      }}
      onPointerLeave={() => {
        motion.current.hovered = false;
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        Object.assign(motion.current, {
          dragging: true,
          velocity: 0,
          lastX: event.clientX,
          lastTime: event.timeStamp,
        });
      }}
      onPointerMove={(event) => {
        const state = motion.current;
        if (!state.dragging) return;
        const delta = state.lastX - event.clientX;
        const dt = Math.max((event.timeStamp - state.lastTime) / 1000, 0.001);
        const flick = Math.max(-MAX_FLICK_SPEED, Math.min(MAX_FLICK_SPEED, delta / dt));
        state.offset += delta;
        state.velocity = state.velocity * 0.6 + flick * 0.4;
        state.lastX = event.clientX;
        state.lastTime = event.timeStamp;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
            {sponsors.map((sponsor) => (
              <li
                key={sponsor.src}
                className="relative mr-3 h-24 w-40 shrink-0 overflow-hidden rounded-2xl ring-1 ring-inset ring-black/10 dark:ring-white/20 md:mr-4 md:h-36 md:w-60"
                style={{ backgroundColor: sponsor.bg ?? "#ffffff" }}
              >
                <Image
                  src={sponsor.src}
                  alt={copy === 0 ? sponsor.alt : ""}
                  fill
                  draggable={false}
                  sizes="(min-width: 768px) 240px, 160px"
                  className={`pointer-events-none ${
                    sponsor.cover ? "object-cover" : "object-contain p-3 md:p-5"
                  }`}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function SponsorsSection() {
  const { language } = useLanguage();

  return (
    <section className="py-16 md:py-24">
      <h2 className="section-title px-6 text-center">{t("event.sponsors.title", language)}</h2>
      <div className="mt-8 space-y-3 md:mt-12 md:space-y-4">
        {ROWS.map((sponsors, index) => (
          <SponsorRow key={index} sponsors={sponsors} speed={ROW_SPEEDS[index]} />
        ))}
      </div>
    </section>
  );
}
