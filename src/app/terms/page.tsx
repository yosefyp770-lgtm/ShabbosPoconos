import type { Metadata } from "next";
import { EVENT } from "@/lib/config";

export const metadata: Metadata = { title: "Terms & Cancellation Policy" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
      <h1 className="font-display text-3xl text-navy mb-4">
        Terms &amp; Cancellation Policy
      </h1>
      <div className="border border-gold/40 bg-gold/10 rounded-sm p-6 text-navy/80 text-sm leading-relaxed">
        <p className="font-semibold mb-2">This page is a placeholder.</p>
        <p>
          The organizers of {EVENT.name} have not yet supplied cancellation,
          refund, or other terms for this event. This text will be replaced
          once that policy is provided — nothing here should be treated as
          final until then.
        </p>
      </div>
    </div>
  );
}
