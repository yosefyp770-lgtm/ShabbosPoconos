import Link from "next/link";
import { formatCents } from "@/lib/booking/pricing";
import type { RoomTypeDetails } from "@/lib/data/priceTable";

export default function RoomsPricing({
  roomTypes,
  adultMealCents,
  childMealCents,
}: {
  roomTypes: RoomTypeDetails[];
  adultMealCents: number;
  childMealCents: number;
}) {
  return (
    <section id="rooms" className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <p className="font-accent text-gold-dark text-lg">For the Weekend</p>
        <h2 className="font-display text-3xl sm:text-4xl text-navy mt-1">
          Rooms &amp; Pricing
        </h2>
        <div className="gold-rule w-24 mx-auto mt-4" />
        <p className="label text-xs text-gold-dark mt-4">
          All prices cover the entire weekend, not a single night
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {roomTypes.map((rt) => (
          <div
            key={rt.roomTypeId}
            className="border border-gold/40 rounded-sm p-6 bg-white/40"
          >
            <h3 className="font-display text-xl text-navy">{rt.name}</h3>
            {rt.description && (
              <p className="text-sm text-navy/70 mt-1">{rt.description}</p>
            )}
            <p className="font-display text-3xl text-gold-dark mt-4">
              {formatCents(rt.roomPriceCents)}
            </p>
            <p className="label text-[11px] text-navy/60">per room, for the weekend</p>
          </div>
        ))}

        <div className="border border-gold/40 rounded-sm p-6 bg-white/40">
          <h3 className="font-display text-xl text-navy">Food, per person</h3>
          <p className="text-sm text-navy/70 mt-1">
            Gourmet meals for the whole Shabbos, priced separately from the
            room.
          </p>
          <ul className="mt-4 space-y-1 text-navy/90">
            <li>
              Adults (12+):{" "}
              <span className="font-semibold">{formatCents(adultMealCents)}</span>
            </li>
            <li>
              Children (2–11):{" "}
              <span className="font-semibold">{formatCents(childMealCents)}</span>
            </li>
            <li>Under 2: Free</li>
          </ul>
        </div>

        <div className="border border-gold/40 rounded-sm p-6 bg-white/40 sm:col-span-2">
          <h3 className="font-display text-xl text-navy">Cribs &amp; Cots</h3>
          <p className="text-sm text-navy/70 mt-1">
            $25 each, added to any room.
          </p>
        </div>
      </div>

      <div className="text-center mt-10">
        <Link
          href="/book"
          className="label inline-flex items-center justify-center bg-gold text-navy font-semibold text-sm px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11"
        >
          Book Now
        </Link>
      </div>
    </section>
  );
}
