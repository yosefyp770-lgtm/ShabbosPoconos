import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-gold/30">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex items-center justify-between h-16">
        <Link
          href="/"
          className="font-title flex min-h-11 items-center text-xl text-navy sm:text-2xl"
        >
          {EVENT.name}
        </Link>
        <nav className="hidden md:flex items-center gap-8 label text-xs text-gold-dark">
          <Link href="/#experience" className="hover:text-navy transition-colors">
            Experience
          </Link>
          <Link href="/gallery" className="hover:text-navy transition-colors">
            Gallery
          </Link>
          <Link href="/#faq" className="hover:text-navy transition-colors">
            FAQ
          </Link>
          <Link href="/#contact" className="hover:text-navy transition-colors">
            Contact
          </Link>
        </nav>
        <Link
          href="/book"
          className="label text-xs bg-gold text-navy font-semibold px-5 py-2.5 hover:bg-gold-soft transition-colors min-h-11 flex items-center"
        >
          Book Now
        </Link>
      </div>
    </header>
  );
}
