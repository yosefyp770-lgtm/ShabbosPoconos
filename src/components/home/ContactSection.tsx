import Link from "next/link";
import { EVENT } from "@/lib/config";

export default function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-16 bg-gold text-navy">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-title text-5xl sm:text-6xl">Join us for Shabbos</h2>
          <p className="mt-3 text-lg">
            <a href={EVENT.emailHref} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {EVENT.email}
            </a>
          </p>
        </div>
        <Link href="/book" className="btn-gold bg-navy text-cream hover:bg-sky-top">
          Book now
        </Link>
      </div>
    </section>
  );
}
