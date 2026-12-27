import Image from "next/image";
import { EVENT } from "@/lib/config";

export default function EitanKatzFeature() {
  return (
    <section className="relative overflow-hidden bg-[#0b0f24] text-cream">
      <div className="music-photo relative aspect-[3/2] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%]">
        <Image
          src="/images/home/eitan-katz.jpg"
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 62vw"
          className="object-cover object-[60%_30%]"
        />
      </div>
      <div className="relative mx-auto flex max-w-6xl items-center px-5 pb-16 pt-2 sm:px-6 lg:min-h-[600px] lg:py-20">
        <div className="lg:w-[44%]">
          <p className="font-accent text-2xl text-cream">with</p>
          <h2 className="font-title mt-1 text-6xl text-gold sm:text-8xl">
            {EVENT.featuring}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/90">
            A weekend filled with uplifting inspiration, lectures, and a Motzei
            Shabbos Musical Kumzitz to carry it into the week.
          </p>
        </div>
      </div>
    </section>
  );
}
