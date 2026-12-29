import Image from "next/image";
import { FOOD } from "@/lib/config";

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
          <h2>
            <span className="font-accent block text-2xl text-cream">A Gourmet</span>{" "}
            <span className="font-title mt-1 block text-[2.5rem] text-gold sm:text-6xl lg:text-[3.4rem]">
              Culinary Experience
            </span>
          </h2>
          <p className="mt-4 text-cream/90">
            <span className="font-accent block text-xl">Hosted and served by</span>{" "}
            <span className="font-display mt-1 block text-2xl text-white sm:text-3xl">
              {FOOD.hostedBy}
            </span>
          </p>
          <p className="mt-3 text-cream/90">
            <span className="font-accent block text-xl">Food prepared by</span>{" "}
            <span className="font-display mt-1 block text-2xl text-white sm:text-3xl">
              {FOOD.preparedBy}
            </span>
          </p>
          <div className="mt-5 max-w-md space-y-2 border-t border-gold/60 pt-5 text-lg leading-relaxed text-cream/90">
            <p>Enjoy gourmet meals from Friday To&apos;ameha until after Sunday brunch.</p>
            <p>Our tea room is open 24 hours a day.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
