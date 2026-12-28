import Image from "next/image";
import { CATERER } from "@/lib/config";

export default function CulinaryFeature() {
  return (
    <section className="relative mt-20 overflow-hidden bg-[#0a0a0f] text-cream sm:mt-28">
      <div className="fade-photo relative aspect-[2/1] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[58%]">
        <Image
          src="/images/home/boosur-rib-steak.jpg"
          alt="Grilled rib steaks"
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover object-[60%_50%]"
        />
      </div>
      <div className="relative mx-auto flex max-w-6xl items-center px-5 pb-10 pt-3 sm:px-6 lg:py-10">
        <div className="lg:w-[50%]">
          <p className="font-accent text-2xl text-cream">Gourmet</p>
          <h2 className="font-title mt-1 text-[2.5rem] text-gold sm:text-6xl lg:text-[3.4rem]">
            Culinary Experience
          </h2>
          <p className="mt-3 text-cream/90">
            <span className="font-accent text-xl">catered by</span>{" "}
            <span className="font-display whitespace-nowrap text-2xl text-white sm:text-3xl">
              {CATERER.name}
            </span>
          </p>
          <p className="mt-1 text-lg text-cream/90">Food prepared by {CATERER.preparedBy}</p>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-cream/90">
            Gourmet meals for the whole Shabbos, and a tea room open 24 hours a
            day. Food is priced per person, so you book exactly what your family
            needs.
          </p>
          <div className="mt-5 flex max-w-md items-center gap-4 border-t border-gold/60 pt-5">
            <Image
              src="/images/home/svaliva-seal.png"
              alt=""
              width={275}
              height={166}
              sizes="144px"
              className="w-28 shrink-0 sm:w-36"
            />
            <p>
              <span className="label block text-xs text-gold">Caterer certified by</span>{" "}
              <span className="font-display mt-1 block text-balance text-xl leading-snug text-white">
                {CATERER.certifier}
              </span>{" "}
              <span className="mt-0.5 block text-sm text-cream/90">{CATERER.certifierTitle}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
