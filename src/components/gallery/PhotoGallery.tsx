"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY } from "./photos";

const ALL = GALLERY.flatMap((s) => s.rows.flat());
const SWIPE_PX = 45;

export default function PhotoGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? null : ALL[index];

  // Opening adds a history entry, so the phone's back button or back swipe
  // closes the photo instead of leaving the page.
  const open = (i: number) => {
    window.history.pushState({ ...window.history.state, photo: true }, "");
    setIndex(i);
    dialog.current?.showModal();
  };

  const close = () => window.history.back();

  const move = useCallback((by: number) => {
    setIndex((i) => (i === null ? i : (i + by + ALL.length) % ALL.length));
  }, []);

  useEffect(() => {
    const onPop = () => {
      dialog.current?.close();
      setIndex(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <>
      {GALLERY.map((section) => (
        <section key={section.title} className="mt-16 sm:mt-24">
          <h2 className="font-title text-center text-4xl text-navy sm:text-6xl">
            {section.title}
          </h2>
          <div className="mt-6 space-y-2 sm:mt-10 sm:space-y-4">
            {section.rows.map((row) => (
              <div key={row[0].src} className="flex gap-2 sm:gap-4">
                {row.map((p) => {
                  // A photo alone in its row is cropped wider, so it doesn't
                  // fill the whole screen.
                  const ratio = row.length === 1 ? 1.6 : p.width / p.height;
                  return (
                    <button
                      key={p.src}
                      type="button"
                      onClick={() => open(ALL.indexOf(p))}
                      aria-label={`Enlarge photo: ${p.alt}`}
                      className="group relative min-w-0 cursor-zoom-in overflow-hidden focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      style={{ flex: `${ratio} 1 0%`, aspectRatio: ratio }}
                    >
                      <Image
                        src={p.src}
                        alt=""
                        fill
                        sizes={
                          row.length === 1
                            ? "(max-width: 1152px) 100vw, 1104px"
                            : "(max-width: 1152px) 60vw, 680px"
                        }
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                      />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      ))}

      <dialog
        ref={dialog}
        aria-label="Enlarged photo"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onTouchStart={(e) => {
          touchStart.current =
            e.touches.length === 1
              ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
              : null;
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
            move(dx < 0 ? 1 : -1);
          }
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-navy text-cream"
      >
        {photo && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between pl-5 pr-2 pt-2">
              <p className="text-sm text-cream/80">
                {index! + 1} of {ALL.length}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close photo"
                className="flex size-12 items-center justify-center hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
              >
                <Icon d="M5 5l14 14M19 5L5 19" />
              </button>
            </div>
            <div
              className="relative min-h-0 flex-1 sm:mx-20"
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
            >
              <Image
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="100vw"
                className="pointer-events-none object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-2 px-2 py-3 sm:justify-center sm:gap-8">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous photo"
                className="flex size-12 shrink-0 items-center justify-center hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
              >
                <Icon d="M15 4l-8 8 8 8" />
              </button>
              <p
                aria-live="polite"
                className="font-accent text-center text-lg sm:min-w-72 sm:text-xl"
              >
                {photo.caption}
              </p>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next photo"
                className="flex size-12 shrink-0 items-center justify-center hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
              >
                <Icon d="M9 4l8 8-8 8" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
