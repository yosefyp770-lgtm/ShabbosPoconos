import Image from "next/image";
import { CATERER } from "@/lib/config";

export default function CulinaryFeature() {
  return (
    <section className="relative mt-20 overflow-hidden bg-[#0a0a0f] text-cream sm:mt-28">
      <div className="fade-photo relative aspect-[7/5] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[58%]">
        <Image
          src="/images/home/boosur-rib-steak.jpg"
          alt="Grilled rib steaks from Boosur Meat & Deli"
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover object-[60%_50%]"
        />
      </div>
      <div className="relative mx-auto flex max-w-6xl items-center px-5 pb-16 pt-4 sm:px-6 lg:min-h-[680px] lg:py-20">
        <div className="lg:w-[50%]">
          <p className="font-accent text-2xl text-cream">Gourmet</p>
          <h2 className="font-title mt-1 text-5xl text-gold sm:text-8xl lg:text-[5.25rem]">
            Culinary Experience
          </h2>
          <p className="mt-6 text-cream/90">
            <span className="font-accent block text-xl">catered by</span>{" "}
            <span className="font-display mt-1 block text-3xl text-white sm:text-4xl">
              {CATERER.name}
            </span>
          </p>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/90">
            Gourmet meals for the whole Shabbos, and a tea room open 24 hours a
            day. Food is priced per person, so you book exactly what your family
            needs.
          </p>
          <div className="mt-8 flex max-w-md items-center gap-5 border-t border-gold/60 pt-7">
            <Image
              src="/images/home/minchas-chinuch-seal.png"
              alt=""
              width={406}
              height={354}
              sizes="144px"
              className="w-32 shrink-0 sm:w-36"
            />
            <p>
              <span className="label block text-xs text-gold">Certified kosher by</span>{" "}
              <span className="font-display mt-1.5 block text-balance text-xl leading-snug text-white">
                {CATERER.certifier}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
