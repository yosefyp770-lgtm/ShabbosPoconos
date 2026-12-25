import Image from "next/image";
import Link from "next/link";
import { formatCents } from "@/lib/booking/pricing";
import type { RoomTypeDetails } from "@/lib/data/priceTable";

/** $799 rather than $799.00; cents still show when a price has them. */
const price = (cents: number) => formatCents(cents).replace(/\.00$/, "");

function Line({
  name,
  note,
  amount,
}: {
  name: string;
  note: string;
  amount: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-t border-white/30 py-4">
      <dt>
        <span className="font-display text-lg text-white">{name}</span>
        <span className="block text-base text-white">{note}</span>
      </dt>
      <dd className="font-display whitespace-nowrap text-2xl text-white">{amount}</dd>
    </div>
  );
}

export default function RoomsPricing({
  roomTypes,
  adultMealCents,
  childMealCents,
  cribCents,
  cotCents,
}: {
  roomTypes: RoomTypeDetails[];
  adultMealCents: number;
  childMealCents: number;
  cribCents: number;
  cotCents: number;
}) {
  return (
    <section id="rooms" className="scroll-mt-16 bg-[linear-gradient(to_bottom,#253E5F,#4a6285)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-title text-5xl text-[#dcb878] sm:text-7xl">
            Rooms &amp; Pricing
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white">
            Every price covers the entire weekend, not a single night.
          </p>
          <div className="relative mt-8 aspect-[9/8]">
            <Image
              src="/images/home/room.jpg"
              alt="A guest room at the Bushkill Inn with two queen beds"
              fill
              sizes="(max-width: 1023px) 100vw, 540px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:pt-6">
          {roomTypes.map((rt) => (
            <div key={rt.roomTypeId} className="mb-9">
              <h3 className="font-display text-2xl text-white">{rt.name}</h3>
              <p className="font-title mt-2 text-7xl text-[#dcb878] sm:text-8xl">
                {price(rt.roomPriceCents)}
              </p>
              <p className="mt-2 text-lg text-white">
                per room, for up to {rt.maxGuests} guests
              </p>
            </div>
          ))}

          <dl className="border-b border-white/30">
            <Line name="Adult gourmet food" note="Ages 12 and up, per person" amount={price(adultMealCents)} />
            <Line name="Child food" note="Ages 2–11, per child" amount={price(childMealCents)} />
            <Line name="Under 2" note="No charge" amount="Free" />
            <Line name="Crib" note="Added to any room" amount={price(cribCents)} />
            <Line name="Cot" note="Added to any room" amount={price(cotCents)} />
          </dl>

          <Link href="/book" className="btn-gold mt-9 w-full">
            Choose your room
          </Link>
        </div>
      </div>
    </section>
  );
}
