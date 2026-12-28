import Link from "next/link";
import { CANCELLATION_POLICY, CATERER } from "@/lib/config";

const FAQS = [
  {
    q: "Does the room price include food?",
    a: "No — food is priced separately, per person, so you can choose exactly what your family needs.",
  },
  {
    q: "Who is the caterer?",
    a: `The food is catered by ${CATERER.name}.`,
  },
  {
    q: "What is the kosher certification?",
    a: `${CATERER.name} is certified kosher by ${CATERER.certifier}.`,
  },
  {
    q: "What ages count as adults, children, and under 2?",
    a: "Adults are 12 and up, children are ages 2–11, and under 2 stays free.",
  },
  {
    q: "Can we book more than one room?",
    a: "Yes. You can add as many rooms as you need, and each room has its own guests and add-ons. When you book two or more, you can ask for two connecting rooms.",
  },
  {
    q: "Is there a limit on how many people can stay in one room?",
    a: "Yes, up to 4 people per room, in any mix of adults and children. A room with no adults can have up to 6 children. Babies under 2 don't count toward the limit.",
  },
  {
    q: "Can we add a crib or cot?",
    a: "Yes, one crib and one cot per room. Add them when you choose your room.",
  },
  {
    q: "What is the cancellation policy?",
    a: `${CANCELLATION_POLICY.refund} ${CANCELLATION_POLICY.lastDay} ${CANCELLATION_POLICY.after}`,
    link: { href: "/terms", label: "Terms & Cancellation Policy" },
  },
];

export default function FAQ() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-6xl scroll-mt-16 gap-8 px-5 pb-20 sm:px-6 sm:pb-28 lg:grid-cols-12"
    >
      <h2 className="font-title text-5xl text-navy sm:text-6xl lg:col-span-4">
        Good to know
      </h2>
      <div className="border-b border-gold/60 lg:col-span-8">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group border-t border-gold/60"
          >
            <summary className="cursor-pointer font-display flex min-h-14 list-none items-center justify-between gap-4 py-4 text-lg text-navy">
              {item.q}
              <span
                aria-hidden
                className="font-body text-2xl text-gold-dark transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="max-w-2xl pb-6 text-lg leading-relaxed text-navy/85">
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
    </section>
  );
}
