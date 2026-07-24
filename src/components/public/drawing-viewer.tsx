"use client";

import { useEffect, useState } from "react";

type DrawingViewerProps = {
  imageUrl: string;
  alt: string;
};

export function DrawingViewer({ imageUrl, alt }: DrawingViewerProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[0.5rem] border border-neutral-200 bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black lg:aspect-auto lg:h-[min(31rem,calc(100svh-15rem))]"
        aria-label="Открыть чертёж на весь экран"
      >
        {/* Администратор задаёт URL; обычный img поддерживает внешние HTTP(S)-изображения. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={alt} className="size-full object-contain p-3" />
        <span className="absolute bottom-4 right-4 rounded-full bg-black px-4 py-2 text-xs font-medium text-white shadow-lg transition group-hover:bg-neutral-800">
          Развернуть
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-[0.5rem] ring-1 ring-inset ring-black/10" />
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setIsOpen(false)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-medium text-black sm:right-8 sm:top-8"
            onClick={() => setIsOpen(false)}
          >
            Закрыть
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={alt}
            className="max-h-full max-w-full object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </>
  );
}
