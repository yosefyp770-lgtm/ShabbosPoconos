import type { Metadata } from "next";
import { CANCELLATION_POLICY, EVENT } from "@/lib/config";

export const metadata: Metadata = { title: "Terms & Cancellation Policy" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      <h1 className="font-display text-3xl text-navy mb-8">
        Terms &amp; Cancellation Policy
      </h1>
      <div className="space-y-8 text-lg leading-relaxed text-navy/85">
        <section>
          <h2 className="font-display text-xl text-navy mb-2">Cancellations and refunds</h2>
          <p>{CANCELLATION_POLICY.refund}</p>
          <p className="mt-3">
            {EVENT.name} starts on Friday, January 29, 2027. {CANCELLATION_POLICY.lastDay}{" "}
            {CANCELLATION_POLICY.after}
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl text-navy mb-2">How to cancel</h2>
          <p>
            Text or WhatsApp us at{" "}
            <a href={EVENT.whatsappHref} className="whitespace-nowrap underline underline-offset-4">
              {EVENT.phone}
            </a>{" "}
            or email{" "}
            <a href={EVENT.emailHref} className="underline underline-offset-4">
              {EVENT.email}
            </a>
            . Please include your booking reference.
          </p>
        </section>
      </div>
    </div>
  );
}
