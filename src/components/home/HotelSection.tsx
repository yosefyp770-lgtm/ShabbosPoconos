import Image from "next/image";
import { EVENT } from "@/lib/config";

export default function HotelSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
      <div className="relative rounded-sm overflow-hidden shadow-lg aspect-[4/3]">
        <Image
          src="/images/bushkill-inn.jpg"
          alt={`${EVENT.venueName} exterior`}
          fill
          sizes="(max-width: 768px) 100vw, 480px"
          className="object-cover"
        />
      </div>
      <div>
        <p className="font-accent text-xl text-gold-dark">At the</p>
        <h2 className="font-display text-3xl sm:text-4xl text-navy mt-1">
          {EVENT.venueName}
        </h2>
        <div className="gold-rule w-16 mt-4 mb-5" />
        <p className="leading-relaxed text-navy/80">
          Nestled in the {EVENT.venueRegion}, {EVENT.venueName} is home to
          elegant ballrooms, an indoor pool, and a 24 hour tea room — the
          perfect setting for an uplifting Shabbos together.
        </p>
        <a
          href={EVENT.venueMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="label text-xs text-gold-dark underline underline-offset-4 mt-2 inline-flex items-center min-h-11 py-2"
        >
          View on map
        </a>
      </div>
    </section>
  );
}
