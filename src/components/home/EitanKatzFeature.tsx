import Image from "next/image";
import { EVENT } from "@/lib/config";

export default function EitanKatzFeature() {
  return (
    <section className="bg-gradient-to-b from-sky-top via-sky-mid to-sky-bottom text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="relative rounded-sm overflow-hidden shadow-lg aspect-square md:order-2">
          <Image
            src="/images/eitan-katz.jpg"
            alt={`${EVENT.featuring} performing`}
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            className="object-cover"
          />
        </div>
        <div className="md:order-1">
          <p className="font-accent text-xl text-gold">with</p>
          <h2 className="font-display text-3xl sm:text-4xl mt-1">
            {EVENT.featuring}
          </h2>
          <div className="gold-rule w-16 mt-4 mb-5" />
          <p className="leading-relaxed text-cream/90">
            Join us for an inspiring Shabbos filled with uplifting music,
            featuring {EVENT.featuring}, with a Motzei Shabbos musical to
            close out the weekend.
          </p>
        </div>
      </div>
    </section>
  );
}
