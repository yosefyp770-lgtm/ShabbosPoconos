"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StickyBookBar() {
  const pathname = usePathname();
  const hideOn = ["/book", "/admin"];
  if (hideOn.some((p) => pathname?.startsWith(p))) return null;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 p-3 bg-cream/95 backdrop-blur border-t border-gold/30">
      <Link
        href="/book"
        className="label text-sm font-semibold w-full flex items-center justify-center bg-gold text-navy py-3.5 rounded-sm min-h-11"
      >
        Book Now
      </Link>
    </div>
  );
}
