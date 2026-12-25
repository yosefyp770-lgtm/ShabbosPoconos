import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function SiteFooter() {
  return (
    <footer className="bg-navy text-cream/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid gap-8 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl text-cream">{EVENT.name}</p>
          <p className="font-accent text-gold mt-1">{EVENT.tagline}</p>
        </div>
        <div className="label text-xs leading-7">
          <p>{EVENT.dateRangeGregorian}</p>
          <p>{EVENT.dateRangeHebrew}</p>
          <p>
            {EVENT.venueName}, {EVENT.venueRegion}
          </p>
        </div>
        <div className="label text-xs leading-7">
          <a href={EVENT.phoneHref} className="block hover:text-gold">
            {EVENT.phone}
          </a>
          <a href={EVENT.emailHref} className="block hover:text-gold">
            {EVENT.email}
          </a>
          <div className="flex gap-4 mt-2">
            <Link href="/terms" className="hover:text-gold">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-gold">
              Privacy
            </Link>
          </div>
        </div>
      </div>
      <div className="gold-rule opacity-40" />
      <p className="text-center text-xs py-4 text-cream/50">
        &copy; {new Date().getFullYear()} {EVENT.name}
      </p>
    </footer>
  );
}
