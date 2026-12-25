import type { Metadata } from "next";
import { EVENT } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 text-navy/80 text-sm leading-relaxed space-y-4">
      <h1 className="font-display text-3xl text-navy mb-4">Privacy Policy</h1>
      <p>
        We collect the information you provide when booking — names, contact
        details, and any notes you add — solely to plan and run{" "}
        {EVENT.name}. Guest and payment information is stored securely and is
        never sold or shared with outside parties, other than the payment
        processor (Stripe) needed to process your payment.
      </p>
      <p>
        When you type your home address, what you type is sent to an address
        lookup service (Google or OpenStreetMap) so it can suggest matches.
      </p>
      <p>
        Card details are entered directly with our payment processor and
        never pass through or get stored on our servers.
      </p>
      <p>
        Questions about your data? Contact us at{" "}
        <a href={EVENT.emailHref} className="underline underline-offset-4">
          {EVENT.email}
        </a>
        .
      </p>
    </div>
  );
}
