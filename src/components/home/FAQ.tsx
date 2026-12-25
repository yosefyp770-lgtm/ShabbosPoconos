import Link from "next/link";
import { EVENT } from "@/lib/config";

const FAQS = [
  {
    q: "Does the room price include food?",
    a: "No — food is priced separately, per person, so you can choose exactly what your family needs.",
  },
  {
    q: "What ages count as adults, children, and under 2?",
    a: "Adults are 12 and up, children are ages 2–11, and under 2 stays free. Ages are measured as of January 29, 2027.",
  },
  {
    q: "Can we book more than one room?",
    a: "Yes. You can add as many rooms as you need, and each room has its own guests and add-ons.",
  },
  {
    q: "Is there a limit on how many people can stay in one room?",
    a: "Yes — up to 8 guests per room in total, with no more than 6 adults among them, and at least 1 adult per room.",
  },
  {
    q: "Can we add a crib or cot?",
    a: "Yes, for $25 each, up to 2 of each per room.",
  },
  {
    q: "What is the cancellation policy?",
    a: "See our Terms & Cancellation Policy page.",
    link: { href: "/terms", label: "Terms & Cancellation Policy" },
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <h2 className="font-display text-3xl sm:text-4xl text-navy">
          Frequently Asked Questions
        </h2>
        <div className="gold-rule w-24 mx-auto mt-4" />
      </div>
      <div className="space-y-3">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group border border-gold/30 rounded-sm bg-white/40 open:bg-white/70"
          >
            <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 font-medium text-navy">
              {item.q}
              <span
                aria-hidden
                className="text-gold text-lg transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="px-5 pb-4 text-navy/80 text-sm leading-relaxed">
              {item.a}{" "}
              {item.link && (
                <Link
                  href={item.link.href}
                  className="text-gold-dark underline underline-offset-4"
                >
                  {item.link.label}
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
      <p className="text-center text-sm text-navy/60 mt-8">
        Have another question? Reach us at{" "}
        <a href={EVENT.phoneHref} className="underline underline-offset-4">
          {EVENT.phone}
        </a>{" "}
        or{" "}
        <a href={EVENT.emailHref} className="underline underline-offset-4">
          {EVENT.email}
        </a>
        .
      </p>
    </section>
  );
}
