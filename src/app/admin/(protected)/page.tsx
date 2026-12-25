import Link from "next/link";
import { getDashboardStats } from "@/lib/admin/dashboard";
import { formatCents } from "@/lib/booking/pricing";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-gold/30 rounded-sm bg-white/60 p-5">
      <p className="label text-[11px] text-navy/50 mb-1">{label}</p>
      <p className="font-display text-2xl text-navy">{value}</p>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">Dashboard</h1>

      {!stats.realRoomsConfirmed && (
        <div className="mb-6 border border-gold bg-gold/10 text-gold-dark rounded-sm px-4 py-3 text-sm flex items-center justify-between gap-4">
          <span>
            Test inventory (10 Double Queen rooms) is loaded. Confirm your real
            room count in Settings before going live.
          </span>
          <Link href="/admin/settings" className="underline underline-offset-4 whitespace-nowrap">
            Go to Settings
          </Link>
        </div>
      )}

      <h2 className="label text-xs text-navy/50 mb-2">Rooms</h2>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total" value={stats.rooms.total} />
        <StatCard label="Booked" value={stats.rooms.booked} />
        <StatCard label="On Hold" value={stats.rooms.onHold} />
        <StatCard label="Blocked" value={stats.rooms.blocked} />
        <StatCard label="Available" value={stats.rooms.available} />
      </div>

      <h2 className="label text-xs text-navy/50 mb-2">Guests</h2>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <StatCard label="Adults" value={stats.guests.adults} />
        <StatCard label="Children" value={stats.guests.children} />
        <StatCard label="Under 2" value={stats.guests.under2} />
        <StatCard label="Cribs" value={stats.guests.cribs} />
        <StatCard label="Cots" value={stats.guests.cots} />
      </div>

      <h2 className="label text-xs text-navy/50 mb-2">Money</h2>
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Collected" value={formatCents(stats.money.collectedCents)} />
        <StatCard label="Balance Due" value={formatCents(stats.money.balanceDueCents)} />
      </div>
    </div>
  );
}
