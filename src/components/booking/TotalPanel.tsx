"use client";

import { useState } from "react";
import { PRICE_NOTE } from "@/lib/config";
import { formatCents } from "@/lib/booking/pricing";
import type { BookingTotal } from "@/lib/booking/types";

function Breakdown({ total, taxLabel }: { total: BookingTotal; taxLabel: string | null }) {
  return (
    <div className="space-y-4">
      {total.rooms.map((room, i) => (
        <div key={room.localId}>
          <p className="label text-xs text-gold-dark mb-1">Room {i + 1}</p>
          <div className="space-y-0.5 text-sm">
            {room.lineItems.map((li) => (
              <div key={li.label} className="flex justify-between gap-2">
                <span className="text-navy/80">
                  {li.label}
                  {li.quantity > 1 ? ` x${li.quantity}` : ""}
                </span>
                <span className="text-navy tabular-nums">{formatCents(li.totalCents)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="gold-rule" />
      <div className="flex justify-between text-sm">
        <span className="text-navy/80">Subtotal</span>
        <span className="tabular-nums">{formatCents(total.subtotalCents)}</span>
      </div>
      {taxLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-navy/80">{taxLabel}</span>
          <span className="tabular-nums">{formatCents(total.taxCents)}</span>
        </div>
      )}
      <div className="flex justify-between font-display text-xl text-navy pt-1">
        <span>Total</span>
        <span className="tabular-nums">{formatCents(total.totalCents)}</span>
      </div>
      <p className="text-xs text-navy/70">{PRICE_NOTE}</p>
    </div>
  );
}

export default function TotalPanel({
  total,
  taxLabel,
}: {
  total: BookingTotal;
  taxLabel: string | null;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Desktop side panel */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 border border-gold/30 rounded-sm bg-white/60 p-6">
          <h2 className="font-display text-lg text-navy mb-4">Your Total</h2>
          <Breakdown total={total} taxLabel={taxLabel} />
        </div>
      </aside>

      {/* Mobile sticky bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-cream border-t border-gold/30">
        {expanded && (
          <div className="max-h-[50vh] overflow-y-auto p-4 border-b border-gold/20">
            <Breakdown total={total} taxLabel={taxLabel} />
          </div>
        )}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-between px-4 py-3 min-h-11"
          aria-expanded={expanded}
        >
          <span className="label text-xs text-navy/70">
            {expanded ? "Hide details" : "Total"}
          </span>
          <span className="font-display text-xl text-navy tabular-nums">
            {formatCents(total.totalCents)}
          </span>
        </button>
      </div>
    </>
  );
}
