import Image from "next/image";
import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function HotelSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5 lg:self-center lg:pr-8">
          <p className="font-accent text-2xl text-gold-dark">at the</p>
          <h2 className="font-title mt-1 text-6xl text-navy sm:text-8xl">
            {EVENT.venueName}
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-navy/85">
            Set on 160 wooded acres in the Pocono Mountains, with elegant
            ballrooms, comfortable guest rooms, and an indoor pool.
          </p>
          <p className="mt-5 text-navy">{EVENT.venueAddress}</p>
          <a
            href={EVENT.venueMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="label mt-1 inline-flex min-h-11 items-center text-xs text-gold-dark underline underline-offset-4 hover:text-navy"
          >
            Open in Google Maps
          </a>
          <div className="mt-6">
            <Link href="/gallery" className="btn-gold">
              See the gallery
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-7">
          <div className="relative col-span-2 aspect-[16/10]">
            <Image
              src="/images/home/hotel-sign.jpg"
              alt="The Bushkill Inn's entrance sign, with the hotel behind it"
              fill
              sizes="(max-width: 1023px) 100vw, 660px"
              className="object-cover object-[50%_60%]"
            />
          </div>
          <div className="relative aspect-[4/5]">
            <Image
              src="/images/home/lobby.jpg"
              alt="Calla lilies in the hotel lobby"
              fill
              sizes="(max-width: 1023px) 50vw, 320px"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/5]">
            <Image
              src="/images/home/room.jpg"
              alt="A guest room with two queen beds"
              fill
              sizes="(max-width: 1023px) 50vw, 320px"
              className="object-cover object-[60%_50%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
