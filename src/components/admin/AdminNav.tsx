"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browserClient";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/rooms", label: "Rooms" },
  { href: "/admin/new-booking", label: "New Booking" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/downloads", label: "Downloads" },
  { href: "/admin/waitlist", label: "Waitlist" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({
  displayName,
  isOwner,
}: {
  displayName: string;
  isOwner: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const links = isOwner ? [...LINKS, { href: "/admin/admins", label: "Logins" }] : LINKS;

  async function handleLogout() {
    await supabaseBrowser().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="bg-navy text-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link href="/admin" className="font-display text-lg">
          Admin
        </Link>
        <nav className="flex gap-1 overflow-x-auto text-xs label">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-2 rounded-sm whitespace-nowrap ${
                pathname === l.href ? "bg-gold text-navy" : "hover:bg-white/10"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-xs whitespace-nowrap">
          <span className="hidden sm:inline text-cream/60">{displayName}</span>
          <button onClick={handleLogout} className="label underline underline-offset-4">
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
}
