"use client";

import * as React from "react";
import Image from "next/image";
import { usePhotoLightbox } from "@/components/PhotoLightbox";
import photos from "@/data/event-gallery.json";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const INITIAL_COUNT = 9;

export function EventGallery() {
  const { language } = useLanguage();
  const [showAll, setShowAll] = React.useState(false);
  const title = t("home.eventGallery.title", language);
  const { open, lightbox } = usePhotoLightbox(photos, title);

  const visible = showAll ? photos : photos.slice(0, INITIAL_COUNT);

  return (
    <section className="bg-neutral-950 py-16 text-white md:py-24">
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <h2 className="text-balance text-4xl font-semibold leading-tight md:text-6xl">{title}</h2>
        <p className="mt-4 max-w-xl text-base text-white/70 md:text-lg">
          {t("home.eventGallery.description", language)}
        </p>
      </div>

      {/* Redovi se sami poravnavaju prema odnosu stranica, pa prihvataju bilo koji format slike */}
      <div
        className="mt-10 flex flex-wrap justify-center gap-1.5 px-1.5 [--row:120px] md:mt-14 md:gap-2 md:px-2 md:[--row:300px]"
      >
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

      {lightbox}
    </section>
  );
}
