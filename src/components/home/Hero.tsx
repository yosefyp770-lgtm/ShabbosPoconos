import Image from "next/image";
import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function Hero() {
  return (
    <section className="overflow-hidden pt-7 sm:pt-9">
      <p className="label px-4 pb-5 text-center text-[0.68rem] text-gold-dark sm:text-sm">
        {EVENT.tagline}
      </p>

      <div className="hero-stage">
        <div className="hero-panel sky">
          <h1 className="hero-title">
            <Image
              src="/images/home/title.svg"
              alt={EVENT.name}
              width={2888}
              height={1148}
              priority
              unoptimized
              className="h-auto w-full"
            />
            <span aria-hidden className="hero-in-the font-accent">
              in
              <br />
              &nbsp;the
            </span>
          </h1>

          <div className="relative z-10 mt-5 px-4 sm:mt-6">
            <p className="label text-base sm:text-xl">Jan 29 – 31, 2027</p>
            <p className="label mt-1 text-sm sm:text-lg">{EVENT.dateRangeHebrew}</p>
            <p className="font-display mt-3 text-xl leading-tight font-bold text-white sm:text-3xl sm:leading-tight lg:text-[1.4rem] xl:text-[1.7rem]">
              Bushkill Conference Center
              <br />
              Pocono Mountains
            </p>
            <p className="font-accent mt-1 text-base sm:text-xl">{EVENT.parsha}</p>
            <Link href="/book" className="btn-gold mt-6 max-md:hidden">
              Book your room
            </Link>
          </div>

          <div className="hero-hotel">
            <Image
              src="/images/home/hotel-atrium.jpg"
              alt="The Bushkill Inn and its glass-roofed atrium"
              fill
              priority
              sizes="(max-width: 700px) 100vw, 620px"
              className="object-cover object-bottom saturate-[.78]"
            />
          </div>
        </div>

        <div className="hero-sides">
          <figure className="hero-side hero-side-food">
            <div className="print aspect-square lg:aspect-[8/7]">
              <Image
                src="/images/home/dining.jpg"
                alt="A dining table at the Bushkill Inn set with glassware and fresh flowers"
                fill
                sizes="(max-width: 1023px) 45vw, 340px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-navy">
              <span className="font-accent block text-lg font-semibold sm:text-xl">Gourmet</span>
              <span className="label block text-[0.7rem] leading-relaxed sm:text-sm">
                Culinary
                <br />
                Experience
              </span>
            </figcaption>
          </figure>

          <figure className="hero-side hero-side-ballroom pt-8 lg:pt-0">
            <div className="print aspect-square lg:aspect-[3/2]">
              <Image
                src="/images/gallery/ballroom.jpg"
                alt="A ballroom at the Bushkill Inn with a lit wooden ceiling and rows of tables"
                fill
                sizes="(max-width: 1023px) 55vw, 390px"
                className="object-cover object-[50%_45%]"
              />
            </div>
            <figcaption className="mt-3 text-right text-navy">
              <span className="font-accent block text-lg font-semibold sm:text-xl">Elegant</span>
              <span className="label block text-[0.7rem] leading-relaxed sm:text-sm">
                Ballrooms
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
