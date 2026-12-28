import Image from "next/image";

const TICKETS_URL = "https://www.tickettailor.com/events/poconosmikvah/2535888";

export default function ConcertBanner() {
  return (
    <section className="overflow-hidden bg-linear-to-b from-[#0b1838] via-[#0a1330] via-60% to-[#0b0f24] text-cream">
      <a
        href={TICKETS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto block max-w-[1280px] -outline-offset-4 lg:grid lg:grid-cols-[62.6%_1fr] lg:items-center"
      >
        <div className="concert-photo relative aspect-[1236/742]">
          <Image
            src="/images/home/midwinter-concert.jpg"
            alt="Avraham Fried and Joey Newcomb, performing at the Midwinter Concert"
            fill
            sizes="(max-width: 1023px) 100vw, 802px"
            className="object-cover"
          />
        </div>
        <div className="px-5 pb-12 pt-4 sm:px-6 lg:py-8 lg:pl-7">
          {/* Read out as one sentence, laid out as three lines. */}
          <h2>
            <span className="block text-lg lg:text-xl">Book your room for Shabbos and get</span>{" "}
            <span className="font-display mt-2 block text-[4.5rem] leading-none text-gold lg:text-[clamp(4rem,6.4vw,5.25rem)]">
              15% off
            </span>{" "}
            <span className="font-title mt-3 block text-[2.1rem] leading-[1.12] text-white lg:text-[clamp(1.9rem,3vw,2.4rem)]">
              tickets to the
              <br />
              Midwinter Concert
            </span>
          </h2>
          <div className="mt-5 h-px max-w-[360px] bg-gold" />
          <p className="label mt-5 text-sm lg:text-base">Sunday, January 31, 2027</p>
          <p className="font-accent mt-1 text-xl lg:text-2xl">
            at the Kalahari Convention Center
          </p>
          <span className="sr-only">Purchase concert tickets (opens in a new tab)</span>
        </div>
      </a>
    </section>
  );
}
