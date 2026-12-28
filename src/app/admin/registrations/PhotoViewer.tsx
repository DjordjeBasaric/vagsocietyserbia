"use client";

import * as React from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

const roundButton =
  "absolute z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white";

export function PhotoViewer({ images }: { images: { id: string; url: string }[] }) {
  const [active, setActive] = React.useState<number | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);
  const current = active === null ? null : images[active];

  if (!images.length) {
    return <p className="rounded-lg bg-neutral-100 p-6 text-neutral-600">Nema poslatih slika.</p>;
  }

  const move = (delta: number) =>
    setActive((index) =>
      index === null ? null : (index + delta + images.length) % images.length
    );

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            aria-label={`Uvećaj sliku ${index + 1}`}
            onClick={() => {
              setActive(index);
              dialogRef.current?.showModal();
            }}
            className={`relative cursor-zoom-in overflow-hidden rounded-lg bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              index === 0 ? "col-span-2 aspect-[4/3] sm:row-span-2 sm:aspect-auto" : "aspect-[4/3]"
            }`}
          >
            <Image
              src={image.url}
              alt=""
              fill
              sizes={index === 0 ? "(min-width: 640px) 420px, 100vw" : "(min-width: 640px) 210px, 50vw"}
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Slike automobila"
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
              key={current.id}
              src={current.url}
              alt={`Slika ${active + 1} od ${images.length}`}
              fill
              sizes="100vw"
              className="pointer-events-none object-contain py-20 md:px-20 md:py-10"
            />
            <button type="button" aria-label="Zatvori" onClick={() => dialogRef.current?.close()} className={`${roundButton} right-4 top-4`}>
              <FiX aria-hidden className="h-6 w-6" />
            </button>
            {images.length > 1 ? (
              <>
                <button type="button" aria-label="Prethodna slika" onClick={() => move(-1)} className={`${roundButton} bottom-4 left-4 md:bottom-1/2`}>
                  <FiChevronLeft aria-hidden className="h-6 w-6" />
                </button>
                <button type="button" aria-label="Sledeća slika" onClick={() => move(1)} className={`${roundButton} bottom-4 right-4 md:bottom-1/2`}>
                  <FiChevronRight aria-hidden className="h-6 w-6" />
                </button>
              </>
            ) : null}
            <p className="pointer-events-none absolute inset-x-0 bottom-7 text-center text-sm tabular-nums md:bottom-3">
              {active + 1} / {images.length}
            </p>
          </>
        ) : null}
      </dialog>
    </>
  );
}
