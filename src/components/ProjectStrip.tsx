"use client";

import * as React from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Container } from "@/components/Container";
import photos from "@/data/project-gallery.json";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const arrowButton =
  "flex h-12 w-12 items-center justify-center rounded-full border border-black/15 transition hover:bg-black hover:text-white dark:border-white/20 dark:hover:bg-white dark:hover:text-black";

export function ProjectStrip() {
  const { language } = useLanguage();
  const stripRef = React.useRef<HTMLDivElement | null>(null);

  const scroll = (direction: 1 | -1) => {
    const el = stripRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <h2 className="section-title">{t("home.gallery.title", language)}</h2>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label={t("home.previousPhoto", language)}
              className={arrowButton}
            >
              <FiChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label={t("home.nextPhoto", language)}
              className={arrowButton}
            >
              <FiChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </div>
        </div>
      </Container>
      <div
        ref={stripRef}
        tabIndex={0}
        role="group"
        aria-label={t("home.gallery.title", language)}
        className="no-scrollbar mt-8 flex gap-3 overflow-x-auto px-6 md:gap-4 md:px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]"
      >
        {photos.map((photo) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={t("home.gallery.photo", language)}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 768px) 620px, 400px"
            className="h-[240px] w-auto max-w-none shrink-0 rounded-2xl object-cover md:h-[400px]"
          />
        ))}
      </div>
    </section>
  );
}
