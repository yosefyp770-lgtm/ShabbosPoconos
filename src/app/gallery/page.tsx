import type { Metadata } from "next";
import Link from "next/link";
import { EVENT } from "@/lib/config";
import PhotoGallery from "@/components/gallery/PhotoGallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: `See the ${EVENT.venueName}: the dining room, ballrooms, guest rooms, indoor pool and grounds.`,
};

export default function GalleryPage() {
  return (
    <>
      <section className="sky px-4 pb-12 pt-12 text-center text-cream sm:px-6 sm:pb-20 sm:pt-16">
        <h1 className="font-title text-6xl sm:text-8xl">Gallery</h1>
        <p className="font-accent mt-3 text-xl sm:text-2xl">
          A look around the {EVENT.venueName}
        </p>
        <video
          controls
          playsInline
          preload="none"
          poster="/images/gallery/tour-cover.jpg"
          aria-label={`Video tour of the ${EVENT.venueName}`}
          className="mx-auto mt-8 aspect-video w-full max-w-5xl bg-navy sm:mt-12"
        >
          <source src="/video/bushkill-inn-tour.mp4" type="video/mp4" />
        </video>
      </section>

      <div className="mx-auto max-w-6xl px-3 pb-20 sm:px-6 sm:pb-28">
        <PhotoGallery />
        <div className="mt-16 text-center sm:mt-24">
          <Link href="/book" className="btn-gold">
            Book Now
          </Link>
          <p className="mx-auto mt-8 max-w-md text-balance text-sm text-navy/75">
            Please note: not all activities and rooms shown here will be
            available.
          </p>
        </div>
      </div>
    </>
  );
}
