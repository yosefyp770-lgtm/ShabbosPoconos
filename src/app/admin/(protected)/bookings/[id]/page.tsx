import { notFound } from "next/navigation";
import ActionButton from "@/components/admin/ActionButton";
import RefundButtons from "@/components/admin/RefundButtons";
import { getBookingById } from "@/lib/data/booking";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCents } from "@/lib/booking/pricing";
import { isHalfRefundOpen, keptCents } from "@/lib/booking/refunds";
import { roomSummary } from "@/lib/booking/roomSummary";
import type { RoomRow } from "@/lib/supabase/types";
import {
  assignRoomNumber,
  cancelBooking,
  recordPayment,
  refundPayment,
  resendConfirmationEmail,
  updateLeadFields,
} from "./actions";

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await getBookingById(id);
  if (!booking) notFound();

  const db = supabaseAdmin();
  const { data: allRooms } = await db
    .from("rooms")
    .select("*")
    .returns<RoomRow[]>();

  const totalPaid = booking.payments.reduce((s, p) => s + keptCents(p), 0);
  const halfRefundOpen = isHalfRefundOpen();
  const balance = Math.max(0, booking.total_cents - totalPaid);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-navy">
          Booking {booking.reference}
        </h1>
        <span className="label text-xs px-3 py-1 rounded-sm bg-navy text-cream">
          {booking.status.replace("_", " ")}
        </span>
      </div>

      {booking.flagged_reason && (
        <div className="mb-6 border border-red-300 bg-red-50 text-red-800 rounded-sm px-4 py-3 text-sm">
          <strong>Needs attention:</strong> {booking.flagged_reason}
        </div>
      )}

      <form action={updateLeadFields} className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
        <input type="hidden" name="bookingId" value={booking.id} />
        <h2 className="font-display text-lg text-navy mb-4">
          {booking.lead_first_name} {booking.lead_last_name}
        </h2>
        <div className="grid sm:grid-cols-2 gap-3 mb-3">
          <label className="block">
            <span className="label text-[11px] text-navy/60">Phone</span>
            <input name="phone" defaultValue={booking.lead_phone} className="input" />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Email</span>
            <input name="email" defaultValue={booking.lead_email ?? ""} className="input" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label text-[11px] text-navy/60">Address</span>
            <input name="address" defaultValue={booking.lead_address ?? ""} className="input" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label text-[11px] text-navy/60">Private notes (staff only)</span>
            <textarea name="privateNotes" defaultValue={booking.private_notes ?? ""} className="input min-h-16" />
          </label>
        </div>
        <button className="label text-xs bg-gold text-navy px-5 py-2 rounded-sm">Save</button>
      </form>

      {booking.booking_rooms.map((room, i) => {
        const availableOfType = (allRooms ?? []).filter(
          (r) => r.room_type_id === room.room_type_id && (r.status === "available" || r.id === room.room_id)
        );
        return (
          <div key={room.id} className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
            <h3 className="font-display text-lg text-navy mb-2">
              Room {i + 1}: {room.room_type_name_snapshot}
            </h3>
            <p className="text-sm text-navy/70 mb-3">
              {roomSummary({ ...room, connecting: false })} &middot;{" "}
              {formatCents(room.subtotal_cents)}
            </p>
            {room.connecting && (
              <p className="mb-3 text-sm font-semibold text-gold-dark">
                Asked to connect with Room{" "}
                {booking.booking_rooms.findIndex((r) => r.connecting && r.id !== room.id) + 1}
              </p>
            )}
            <ul className="text-sm text-navy/70 mb-3 list-disc list-inside">
              {room.guests.map((g, gi) => (
                <li key={gi}>
                  {g.first_name} {g.last_name}{" "}
                  {g.age_category !== "adult" ? `(age ${g.age ?? "?"})` : "(adult)"}
                </li>
              ))}
            </ul>
            <form action={assignRoomNumber} className="flex items-center gap-2">
              <input type="hidden" name="bookingId" value={booking.id} />
              <input type="hidden" name="bookingRoomId" value={room.id} />
              <span className="label text-[11px] text-navy/60">Room #:</span>
              <select name="roomId" defaultValue={room.room_id ?? ""} className="input w-auto">
                <option value="">Unassigned</option>
                {availableOfType.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.room_number || "(no number yet)"}
                  </option>
                ))}
              </select>
              <button className="label text-xs border border-gold px-3 py-2 rounded-sm">Assign</button>
            </form>
          </div>
        );
      })}

      <div className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
        <h2 className="font-display text-lg text-navy mb-3">Payments</h2>
        <div className="flex justify-between text-sm mb-3">
          <span>Total: {formatCents(booking.total_cents)}</span>
          <span>Paid: {formatCents(totalPaid)}</span>
          <span className="font-semibold">Balance: {formatCents(balance)}</span>
        </div>
        <table className="w-full text-sm mb-4">
          <tbody>
            {booking.payments.map((p) => (
              <tr key={p.id} className="border-t border-gold/10">
                <td className="py-2">{new Date(p.created_at).toLocaleDateString()}</td>
                <td className="py-2">{p.method}</td>
                <td className="py-2">{formatCents(p.amount_cents)}</td>
                <td className="py-2">
                  {p.status === "partially_refunded"
                    ? `${formatCents(p.refunded_cents)} refunded`
                    : p.status}
                </td>
                <td className="py-2">
                  {p.status === "paid" && p.stripe_payment_intent_id && (
                    <RefundButtons
                      action={refundPayment}
                      bookingId={booking.id}
                      paymentId={p.id}
                      amountCents={p.amount_cents}
                      guestName={`${booking.lead_first_name} ${booking.lead_last_name}`}
                      halfRefundOpen={halfRefundOpen}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={recordPayment} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="bookingId" value={booking.id} />
          <label className="block">
            <span className="label text-[11px] text-navy/60">Amount ($)</span>
            <input name="amount" type="number" step="0.01" required className="input w-28" />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Method</span>
            <select name="method" className="input w-32">
              <option value="cash">Cash</option>
              <option value="check">Check</option>
              <option value="zelle">Zelle</option>
              <option value="card">Card</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block flex-1 min-w-32">
            <span className="label text-[11px] text-navy/60">Note</span>
            <input name="note" className="input" />
          </label>
          <button className="label text-xs bg-gold text-navy px-5 py-3 rounded-sm">
            Record Payment
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-3">
        <ActionButton
          action={resendConfirmationEmail}
          fields={{ bookingId: booking.id }}
          label="Resend Confirmation Email"
          pendingLabel="Sending…"
          doneMessage={booking.lead_email ? `Sent to ${booking.lead_email}.` : "Sent to the organizer. This guest has no email address."}
          className="label text-xs border border-gold px-5 py-3 rounded-sm hover:bg-gold/10"
        />
        {booking.status !== "cancelled" && (
          <ActionButton
            action={cancelBooking}
            fields={{ bookingId: booking.id }}
            label="Cancel Booking"
            pendingLabel="Cancelling…"
            doneMessage="Booking cancelled."
            confirmMessage="Cancel this booking and free its rooms? This doesn't refund any payment."
            className="label text-xs border border-red-300 text-red-700 px-5 py-3 rounded-sm hover:bg-red-50"
          />
        )}
      </div>
    </div>
  );
}
