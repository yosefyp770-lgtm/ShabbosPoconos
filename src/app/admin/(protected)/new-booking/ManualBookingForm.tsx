"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AGE_CATEGORIES } from "@/lib/config";
import { withoutRoom } from "@/lib/booking/connecting";
import { createDefaultRoomSelection } from "@/lib/booking/defaults";
import { canDecrement, canIncrement, validateBooking } from "@/lib/booking/limits";
import { calculateBookingTotal, formatCents } from "@/lib/booking/pricing";
import type { RoomSelection } from "@/lib/booking/types";
import {
  resizeGuestList,
  type RoomGuestDetails,
} from "@/lib/booking/draft";
import type { SiteSettings } from "@/lib/data/priceTable";
import ConnectingRooms from "@/components/booking/ConnectingRooms";
import Stepper from "@/components/booking/Stepper";

export default function ManualBookingForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const defaultRoomTypeId = settings.priceTable.roomTypes[0]?.roomTypeId ?? "double-queen";

  const [rooms, setRooms] = useState<RoomSelection[]>(() => [
    createDefaultRoomSelection(defaultRoomTypeId),
  ]);
  const [guestDetails, setGuestDetails] = useState<Record<string, RoomGuestDetails>>(() => {
    const room = rooms[0];
    return {
      [room.localId]: {
        adults: resizeGuestList([], room.adults),
        children: resizeGuestList([], room.children),
        under2: resizeGuestList([], room.under2),
      },
    };
  });

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [discountCents, setDiscountCents] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [recordPayment, setRecordPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash" | "check" | "zelle" | "other">(
    "cash"
  );
  const [sendEmail, setSendEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const total = useMemo(
    () => calculateBookingTotal(rooms, settings.priceTable, settings.tax),
    [rooms, settings]
  );
  const finalTotal = Math.max(0, total.totalCents - discountCents);
  const validationIssues = useMemo(() => validateBooking(rooms), [rooms]);

  function updateRoom(localId: string, patch: Partial<RoomSelection>) {
    setRooms((rs) => {
      const next = rs.map((r) => (r.localId === localId ? { ...r, ...patch } : r));
      const updated = next.find((r) => r.localId === localId)!;
      setGuestDetails((gd) => ({
        ...gd,
        [localId]: {
          adults: resizeGuestList(gd[localId]?.adults ?? [], updated.adults),
          children: resizeGuestList(gd[localId]?.children ?? [], updated.children),
          under2: resizeGuestList(gd[localId]?.under2 ?? [], updated.under2),
        },
      }));
      return next;
    });
  }

  function addRoom() {
    const room = createDefaultRoomSelection(defaultRoomTypeId);
    setRooms((rs) => [...rs, room]);
    setGuestDetails((gd) => ({
      ...gd,
      [room.localId]: {
        adults: resizeGuestList([], room.adults),
        children: resizeGuestList([], room.children),
        under2: resizeGuestList([], room.under2),
      },
    }));
  }

  function removeRoom(localId: string) {
    setRooms((rs) => withoutRoom(rs, localId));
    setGuestDetails((gd) => {
      const next = { ...gd };
      delete next[localId];
      return next;
    });
  }

  async function handleSubmit() {
    setError(null);
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError("Lead guest first name, last name, and phone are required.");
      return;
    }
    if (discountCents > 0 && !discountReason.trim()) {
      setError("A reason is required for a discount or custom price.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/manual-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rooms,
          guestDetails,
          lead: { firstName, lastName, phone, email, address: "" },
          notes: {},
          discountCents,
          discountReason,
          sendConfirmationEmail: sendEmail,
          payment: recordPayment
            ? { amountCents: paymentAmount, method: paymentMethod, note: "" }
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      setSuccess(`Booking ${data.reference} created.`);
      router.push(`/admin/bookings/${data.bookingId}`);
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      <div>
        <section className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
          <h2 className="font-display text-lg text-navy mb-4">Lead Guest</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              placeholder="First name *"
              className="input"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              placeholder="Last name *"
              className="input"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <input
              placeholder="Phone *"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              placeholder="Email (optional)"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </section>

        {rooms.map((room, i) => (
          <section key={room.localId} className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
            <div className="flex justify-between mb-2">
              <h2 className="font-display text-lg text-navy">Room {i + 1}</h2>
              {rooms.length > 1 && (
                <button
                  className="label text-[11px] text-gold-dark underline"
                  onClick={() => removeRoom(room.localId)}
                >
                  Remove
                </button>
              )}
            </div>
            <div className="divide-y divide-gold/15">
              <Stepper
                label={`${AGE_CATEGORIES.adult.label}`}
                value={room.adults}
                onIncrement={() => updateRoom(room.localId, { adults: room.adults + 1 })}
                onDecrement={() => updateRoom(room.localId, { adults: room.adults - 1 })}
                incrementBlocked={canIncrement(room, "adults")}
                decrementBlocked={canDecrement(room, "adults")}
              />
              <Stepper
                label={`${AGE_CATEGORIES.child.label}`}
                value={room.children}
                onIncrement={() => updateRoom(room.localId, { children: room.children + 1 })}
                onDecrement={() => updateRoom(room.localId, { children: room.children - 1 })}
                incrementBlocked={canIncrement(room, "children")}
                decrementBlocked={canDecrement(room, "children")}
              />
              <Stepper
                label={`${AGE_CATEGORIES.under2.label}`}
                value={room.under2}
                onIncrement={() => updateRoom(room.localId, { under2: room.under2 + 1 })}
                onDecrement={() => updateRoom(room.localId, { under2: room.under2 - 1 })}
                incrementBlocked={canIncrement(room, "under2")}
                decrementBlocked={canDecrement(room, "under2")}
              />
            </div>
          </section>
        ))}

        <button
          onClick={addRoom}
          className="label text-xs border border-gold text-gold-dark px-6 py-3 rounded-sm hover:bg-gold/10"
        >
          + Add Another Room
        </button>

        <ConnectingRooms rooms={rooms} onChange={setRooms} />

        <section className="border border-gold/30 rounded-sm bg-white/50 p-5 my-6">
          <h2 className="font-display text-lg text-navy mb-4">Discount / Payment / Email</h2>
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <label className="block">
              <span className="label text-[11px] text-navy/60">Discount ($)</span>
              <input
                type="number"
                className="input"
                value={discountCents / 100}
                onChange={(e) => setDiscountCents(Math.round(Number(e.target.value) * 100) || 0)}
              />
            </label>
            <label className="block">
              <span className="label text-[11px] text-navy/60">Discount reason</span>
              <input
                className="input"
                value={discountReason}
                onChange={(e) => setDiscountReason(e.target.value)}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm mb-3">
            <input
              type="checkbox"
              checked={recordPayment}
              onChange={(e) => setRecordPayment(e.target.checked)}
            />
            Record a payment now
          </label>
          {recordPayment && (
            <div className="grid sm:grid-cols-2 gap-3 mb-3">
              <label className="block">
                <span className="label text-[11px] text-navy/60">Amount ($)</span>
                <input
                  type="number"
                  className="input"
                  value={paymentAmount / 100}
                  onChange={(e) =>
                    setPaymentAmount(Math.round(Number(e.target.value) * 100) || 0)
                  }
                />
              </label>
              <label className="block">
                <span className="label text-[11px] text-navy/60">Method</span>
                <select
                  className="input"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                >
                  <option value="cash">Cash</option>
                  <option value="check">Check</option>
                  <option value="zelle">Zelle</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
            />
            Email the guest a confirmation
          </label>
        </section>

        {error && <p className="text-sm text-red-700 mb-4">{error}</p>}
        {success && <p className="text-sm text-green-700 mb-4">{success}</p>}
        {validationIssues.length > 0 && (
          <p className="text-sm text-red-700 mb-4">{validationIssues[0].message}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting || validationIssues.length > 0}
          className="label text-sm bg-gold text-navy font-semibold px-10 py-4 rounded-sm hover:bg-gold-soft min-h-11 disabled:opacity-40"
        >
          {submitting ? "Creating…" : "Create Booking"}
        </button>
      </div>

      <aside className="border border-gold/30 rounded-sm bg-white/60 p-5 h-fit sticky top-20">
        <h2 className="font-display text-lg text-navy mb-3">Total</h2>
        <div className="flex justify-between text-sm mb-1">
          <span>Subtotal</span>
          <span>{formatCents(total.subtotalCents)}</span>
        </div>
        {total.taxLabel && (
          <div className="flex justify-between text-sm mb-1">
            <span>{total.taxLabel}</span>
            <span>{formatCents(total.taxCents)}</span>
          </div>
        )}
        {discountCents > 0 && (
          <div className="flex justify-between text-sm mb-1 text-gold-dark">
            <span>Discount</span>
            <span>-{formatCents(discountCents)}</span>
          </div>
        )}
        <div className="flex justify-between font-display text-xl text-navy pt-2 border-t border-gold/20 mt-2">
          <span>Total</span>
          <span>{formatCents(finalTotal)}</span>
        </div>
      </aside>
    </div>
  );
}
