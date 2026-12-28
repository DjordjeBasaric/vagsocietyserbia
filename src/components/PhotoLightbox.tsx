"use client";

import * as React from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

export type Photo = { src: string; width: number; height: number };

const roundButton =
  "absolute z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Slike preko celog ekrana. Prikazati `lightbox`, a sliku otvoriti sa `open(index)`. */
export function usePhotoLightbox(photos: Photo[], title: string) {
  const { language } = useLanguage();
  const [active, setActive] = React.useState<number | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);
  const current = active === null ? null : photos[active];

  const open = (index: number) => {
    setActive(index);
    dialogRef.current?.showModal();
  };
  const move = (delta: number) =>
    setActive((index) =>
      index === null ? null : (index + delta + photos.length) % photos.length
    );

  const lightbox = (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={() => setActive(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 text-white"
    >
      {current && active !== null ? (
        <>
          <Image
            key={current.src}
            src={current.src}
            alt={t("home.eventGallery.photo", language, {
              number: active + 1,
              count: photos.length,
            })}
            fill
            sizes="100vw"
            quality={85}
            className="pointer-events-none object-contain py-20 md:px-20 md:py-10"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t("home.eventGallery.close", language)}
            className={`${roundButton} right-4 top-4`}
          >
            <FiX aria-hidden className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={t("home.previousPhoto", language)}
            className={`${roundButton} bottom-4 left-4 md:bottom-auto md:top-1/2 md:-translate-y-1/2`}
          >
            <FiChevronLeft aria-hidden className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={t("home.nextPhoto", language)}
            className={`${roundButton} bottom-4 right-4 md:bottom-auto md:top-1/2 md:-translate-y-1/2`}
          >
            <FiChevronRight aria-hidden className="h-6 w-6" />
          </button>
          <p className="pointer-events-none absolute inset-x-0 bottom-7 text-center text-sm tabular-nums text-white/70 md:bottom-3">
            {active + 1} / {photos.length}
          </p>
        </>
      ) : null}
    </dialog>
  );

  return { open, isOpen: active !== null, lightbox };
}
