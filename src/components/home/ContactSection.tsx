import { EVENT } from "@/lib/config";

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="bg-navy text-cream py-16 text-center"
    >
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <h2 className="font-display text-3xl sm:text-4xl">
          Questions? We&apos;re happy to help.
        </h2>
        <div className="gold-rule w-24 mx-auto mt-4 mb-8 opacity-60" />
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={EVENT.phoneHref}
            className="label text-sm bg-gold text-navy font-semibold px-8 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11 flex items-center justify-center gap-2"
          >
            Call {EVENT.phone}
          </a>
          <a
            href={EVENT.emailHref}
            className="label text-sm border border-cream/40 text-cream px-8 py-4 rounded-sm hover:bg-cream/10 transition-colors min-h-11 flex items-center justify-center gap-2"
          >
            Email Us
          </a>
        </div>
      </div>
    </section>
  );
}
