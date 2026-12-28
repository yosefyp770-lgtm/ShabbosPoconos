import ActionButton from "@/components/admin/ActionButton";
import { formatCents } from "@/lib/booking/pricing";
import { halfRefundCents } from "@/lib/booking/refunds";

export default function RefundButtons({
  action,
  bookingId,
  paymentId,
  amountCents,
  guestName,
  halfRefundOpen,
}: {
  action: (formData: FormData) => Promise<void>;
  bookingId: string;
  paymentId: string;
  amountCents: number;
  guestName: string;
  halfRefundOpen: boolean;
}) {
  const warning = "This can't be undone. The room stays booked unless you also cancel the booking.";
  const className = "label text-[11px] text-red-700 underline underline-offset-4";

  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
      <div>
        <ActionButton
          action={action}
          fields={{ bookingId, paymentId, portion: "half" }}
          label="Refund 50%"
          pendingLabel="Refunding…"
          doneMessage="50% refunded."
          confirmMessage={`Refund ${formatCents(halfRefundCents(amountCents))} (50%) to ${guestName}? ${warning}`}
          className={className}
          disabled={!halfRefundOpen}
        />
        <p className="text-xs text-navy/60">
          {halfRefundOpen ? "Until January 21" : "Ended January 21"}
        </p>
      </div>
      <ActionButton
        action={action}
        fields={{ bookingId, paymentId }}
        label="Refund in full"
        pendingLabel="Refunding…"
        doneMessage="Refunded."
        confirmMessage={`Refund the full ${formatCents(amountCents)} to ${guestName}? ${warning}`}
        className={className}
      />
    </div>
  );
}
