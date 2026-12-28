"use client";

import * as React from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import photos from "@/data/event-gallery.json";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const INITIAL_COUNT = 9;

const roundButton =
  "absolute z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function EventGallery() {
  const { language } = useLanguage();
  const [showAll, setShowAll] = React.useState(false);
  const [active, setActive] = React.useState<number | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);

  const visible = showAll ? photos : photos.slice(0, INITIAL_COUNT);
  const current = active === null ? null : photos[active];

  const open = (index: number) => {
    setActive(index);
    dialogRef.current?.showModal();
  };
  const move = (delta: number) =>
    setActive((index) =>
      index === null ? null : (index + delta + photos.length) % photos.length
    );

  if (!photos.length) return null;

  return (
    <section className="bg-neutral-950 py-16 text-white md:py-24">
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <h2 className="text-balance text-4xl font-semibold leading-tight md:text-6xl">
          {t("home.eventGallery.title", language)}
        </h2>
        <p className="mt-4 max-w-xl text-base text-white/70 md:text-lg">
          {t("home.eventGallery.description", language)}
        </p>
      </div>

      {/* Redovi se sami poravnavaju prema odnosu stranica, pa prihvataju bilo koji format slike */}
      <div className="mt-10 flex flex-wrap justify-center gap-1.5 px-1.5 [--row:120px] md:mt-14 md:gap-2 md:px-2 md:[--row:300px]">
        {visible.map((photo, index) => {
          const ratio = photo.width / photo.height;
          const isLead = index === 0;
          return (
            <button
              key={photo.src}
              type="button"
              onClick={() => open(index)}
              aria-label={t("home.eventGallery.open", language, { number: index + 1 })}
              className={`group relative cursor-zoom-in overflow-hidden bg-white/5 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white ${
                isLead ? "aspect-[4/3] w-full md:aspect-[21/9]" : ""
              }`}
              style={
                isLead
                  ? undefined
                  : {
                      flexGrow: ratio,
                      flexBasis: `calc(var(--row) * ${ratio})`,
                      aspectRatio: ratio,
                      // Da usamljena slika u poslednjem redu ne postane ogromna
                      maxWidth: `calc(var(--row) * ${ratio} * 2.1)`,
                    }
              }
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes={isLead ? "100vw" : "(min-width: 768px) 40vw, 60vw"}
                quality={isLead ? 85 : 75}
                className="object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          );
        })}
      </div>

      {!showAll && photos.length > INITIAL_COUNT ? (
        <div className="mt-10 flex justify-center px-6">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full border border-white/30 px-7 py-3 text-base font-medium transition hover:bg-white hover:text-black"
          >
            {t("home.eventGallery.showAll", language, { count: photos.length })}
          </button>
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-label={t("home.eventGallery.title", language)}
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
    </section>
  );
}
