"use client";

import { useRef, useState } from "react";
import { EVENT } from "@/lib/config";

export default function TourVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <div className="relative mx-auto mt-8 aspect-video w-full max-w-5xl bg-navy sm:mt-12">
      <video
        ref={video}
        controls={started}
        playsInline
        preload="none"
        poster="/images/gallery/tour-cover.jpg"
        aria-label={`Video tour of the ${EVENT.venueName}`}
        onPlay={() => setStarted(true)}
        className="size-full"
      >
        <source src="/video/bushkill-inn-video-tour.mp4" type="video/mp4" />
      </video>
      {!started && (
        // The whole picture starts the video, not only the round button.
        <button
          type="button"
          aria-label="Play the video tour"
          onClick={() => {
            setStarted(true);
            video.current?.focus();
            // If the browser refuses, its own controls are showing by now.
            video.current?.play().catch(() => {});
          }}
          className="group absolute inset-0 flex items-end justify-start p-3 sm:items-center focus-visible:outline-3 focus-visible:outline-gold sm:p-6"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-gold text-navy transition-colors group-hover:bg-[#d6b06e] sm:size-20">
            <svg viewBox="0 0 24 24" className="ml-1 size-6 sm:size-9" fill="currentColor" aria-hidden="true">
              <path d="M6 4l14 8-14 8z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
