import Image from "next/image";
import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-24">
        <p className="label text-xs text-gold-dark text-center mb-4">
          An Uplifting Shabbos Experience
        </p>

        <div className="relative mx-auto max-w-xl">
          <div className="relative rounded-sm overflow-hidden shadow-xl bg-gradient-to-b from-sky-top via-sky-mid to-sky-bottom aspect-[4/5] motion-fade">
            <Image
              src="/images/flyer.jpg"
              alt={`${EVENT.name} flyer: ${EVENT.dateRangeGregorian} at ${EVENT.venueName}, ${EVENT.venueRegion}, featuring ${EVENT.featuring}`}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 576px"
              className="object-cover object-top"
            />
          </div>
        </div>

        <div className="text-center mt-8 motion-fade">
          <h1 className="sr-only">{EVENT.name}: {EVENT.tagline}</h1>
          <p className="font-display text-2xl sm:text-3xl text-navy">
            {EVENT.dateRangeGregorian}
          </p>
          <p className="font-accent text-lg text-gold-dark mt-1">
            {EVENT.dateRangeHebrew} &middot; {EVENT.parsha}
          </p>
          <p className="label text-sm text-navy mt-3">
            {EVENT.venueName}, {EVENT.venueRegion}
          </p>

          <Link
            href="/book"
            className="label mt-8 inline-flex items-center justify-center bg-gold text-navy font-semibold text-sm px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11"
          >
            Book Now
          </Link>
        </div>
      </div>
    </section>
  );
}
