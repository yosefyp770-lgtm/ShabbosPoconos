import Image from "next/image";
import { EVENT } from "@/lib/config";

export default function EitanKatzFeature() {
  return (
    <section className="relative mt-12 overflow-hidden bg-[#0b0f24] sm:mt-20 text-cream">
      <div className="fade-photo relative aspect-[2/1] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%]">
        <Image
          src="/images/home/eitan-katz.jpg"
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 62vw"
          className="object-cover object-[60%_8%]"
        />
      </div>
      <div className="relative mx-auto flex max-w-6xl items-center px-5 pb-10 pt-1 sm:px-6 lg:min-h-[400px] lg:py-10">
        <div className="lg:w-[44%]">
          <p className="font-accent text-2xl text-cream">with</p>
          <h2 className="font-title mt-1 text-5xl text-gold sm:text-7xl">
            {EVENT.featuring}
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-cream/90">
            A weekend filled with uplifting inspiration, lectures, and a Motzei
            Shabbos Musical Kumzitz.
          </p>
        </div>
      </div>
    </section>
  );
}
