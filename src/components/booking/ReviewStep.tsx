"use client";

import { useEffect, useState } from "react";
import type { BookingDraft } from "@/lib/booking/draft";
import type { SiteSettings } from "@/lib/data/priceTable";
import type { BookingTotal } from "@/lib/booking/types";
import { CANCELLATION_POLICY, PRICE_NOTE } from "@/lib/config";
import { formatCents } from "@/lib/booking/pricing";
import { roomSummary } from "@/lib/booking/roomSummary";

export default function ReviewStep({
  draft,
  settings,
  total,
  onAgreedChange,
  onBack,
}: {
  draft: BookingDraft;
  settings: SiteSettings;
  total: BookingTotal;
  onAgreedChange: (agreed: boolean) => void;
  onBack: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Swiping back from the payment page can restore this one mid-"submitting".
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setSubmitting(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const amountDueNowCents =
    settings.paymentMode === "deposit"
      ? Math.min(settings.depositAmountCents * draft.rooms.length, total.totalCents)
      : total.totalCents;

  async function handlePay() {
    if (!draft.agreedToTerms) {
      setError("Please agree to the terms to continue.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/booking/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-navy mb-1">Review &amp; Pay</h1>
      <p className="text-navy/60 text-sm mb-6">
        Please review your booking before paying.
      </p>

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        <h2 className="font-display text-lg text-navy mb-3">Lead Guest</h2>
        <p className="text-navy/80 text-sm">
          {draft.lead.firstName} {draft.lead.lastName}
          <br />
          {draft.lead.email} &middot; {draft.lead.phone}
          <br />
          {draft.lead.address}
        </p>
      </section>

      {draft.rooms.map((room, i) => {
        const roomTotal = total.rooms.find((r) => r.localId === room.localId);
        return (
          <section
            key={room.localId}
            className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6"
          >
            <h2 className="font-display text-lg text-navy mb-3">Room {i + 1}</h2>
            <p className="text-sm text-navy/80 mb-4">{roomSummary(room)}</p>
            {roomTotal && (
              <div className="text-sm space-y-0.5">
                {roomTotal.lineItems.map((li) => (
                  <div key={li.label} className="flex justify-between">
                    <span className="text-navy/70">
                      {li.label}
                      {li.quantity > 1 ? ` x${li.quantity}` : ""}
                    </span>
                    <span>{formatCents(li.totalCents)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}

      {(draft.notes.seatingRequests || draft.notes.guestNotes) && (
        <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6 text-sm text-navy/80 space-y-2">
          {draft.notes.seatingRequests && (
            <p>
              <strong>Seating requests:</strong> {draft.notes.seatingRequests}
            </p>
          )}
          {draft.notes.guestNotes && (
            <p>
              <strong>Notes:</strong> {draft.notes.guestNotes}
            </p>
          )}
        </section>
      )}

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        {total.taxLabel && (
          <div className="flex justify-between text-sm text-navy/80 mb-2">
            <span>{total.taxLabel}</span>
            <span>{formatCents(total.taxCents)}</span>
          </div>
        )}
        <div className="flex justify-between font-display text-xl text-navy mb-1">
          <span>Total</span>
          <span>{formatCents(total.totalCents)}</span>
        </div>
        <p className="text-sm text-navy/70 mb-4">{PRICE_NOTE}</p>
        {settings.paymentMode === "deposit" && (
          <p className="text-sm text-navy/70 mb-4">
            A deposit of {formatCents(amountDueNowCents)} is due now; the balance
            will be payable later by a link we&apos;ll send you.
          </p>
        )}
        <p className="text-sm text-navy/70 mb-4">
          {CANCELLATION_POLICY.refund} {CANCELLATION_POLICY.lastDay}{" "}
          {CANCELLATION_POLICY.after}
        </p>
        <label className="flex items-start gap-3 text-sm text-navy/80">
          <input
            type="checkbox"
            checked={draft.agreedToTerms}
            onChange={(e) => onAgreedChange(e.target.checked)}
            className="mt-1 w-5 h-5"
          />
          <span>
            I agree to the{" "}
            <a href="/terms" target="_blank" className="underline underline-offset-4">
              Terms &amp; Cancellation Policy
            </a>
            .
          </span>
        </label>
        {error && <p className="text-sm text-red-700 mt-3">{error}</p>}
      </section>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="label text-sm border border-gold text-navy px-8 py-4 rounded-sm hover:bg-gold/10 min-h-11"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handlePay}
          disabled={submitting || !draft.agreedToTerms}
          className="label text-sm bg-gold text-navy font-semibold px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? "Redirecting to payment…" : `Pay ${formatCents(amountDueNowCents)}`}
        </button>
      </div>
    </div>
  );
}
