import { concertCodeFor } from "@/lib/concertCode";
import { CANCELLATION_POLICY, EVENT } from "@/lib/config";
import { formatCents } from "@/lib/booking/pricing";
import { keptCents } from "@/lib/booking/refunds";
import { roomSummary } from "@/lib/booking/roomSummary";
import type { BookingWithDetails } from "@/lib/data/booking";

/** Guests type these values, so they must never be read as HTML. */
export function escapeHtml(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#F1EDE4;font-family:Georgia,'Times New Roman',serif;color:#0D0E3C;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1EDE4;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #C69C56;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background:#0D0E3C;padding:24px;text-align:center;">
                <div style="color:#C69C56;font-size:13px;letter-spacing:2px;text-transform:uppercase;">${EVENT.tagline}</div>
                <div style="color:#F1EDE4;font-size:24px;margin-top:6px;">${EVENT.name}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px;">
                <h1 style="font-size:20px;margin:0 0 16px;">${title}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;background:#F1EDE4;text-align:center;font-size:12px;color:#755F2E;">
                ${EVENT.venueName}, ${EVENT.venueRegion} &middot; ${EVENT.dateRangeGregorian}<br/>
                Text or WhatsApp ${EVENT.phone} &middot; ${EVENT.email}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function roomsSummaryHtml(booking: BookingWithDetails): string {
  return booking.booking_rooms
    .map((room, i) => {
      const bits = roomSummary(room);
      return `<p style="margin:0 0 8px;font-size:14px;"><strong>Room ${i + 1}: ${escapeHtml(room.room_type_name_snapshot)}</strong><br/>${bits}<br/>${formatCents(room.subtotal_cents)}</p>`;
    })
    .join("");
}

export function guestConfirmationEmail(booking: BookingWithDetails, flagged: boolean): {
  subject: string;
  html: string;
} {
  const totalPaid = booking.payments.reduce((s, p) => s + keptCents(p), 0);
  const concertCode = concertCodeFor(booking);
  const balance = Math.max(0, booking.total_cents - totalPaid);

  const body = `
    <p style="font-size:14px;">Dear ${escapeHtml(booking.lead_first_name)},</p>
    <p style="font-size:14px;">Thank you for booking ${EVENT.name}! Here is your confirmation.</p>
    <p style="font-size:14px;"><strong>Reference:</strong> ${booking.reference}</p>
    ${roomsSummaryHtml(booking)}
    <p style="font-size:14px;margin-top:16px;"><strong>Total:</strong> ${formatCents(booking.total_cents)}<br/>
    <strong>Paid:</strong> ${formatCents(totalPaid)}
    ${balance > 0 ? `<br/><strong>Balance Due:</strong> ${formatCents(balance)}` : ""}</p>
    ${concertCode ? `<p style="font-size:14px;">Your code for 15% off tickets to the Midwinter Concert: <strong>${escapeHtml(concertCode)}</strong><br/>Use it at midwinterconcert.com.</p>` : ""}
    <p style="font-size:14px;"><strong>Cancellations:</strong> ${CANCELLATION_POLICY.refund} ${CANCELLATION_POLICY.lastDay} ${CANCELLATION_POLICY.after}</p>
    <p style="font-size:14px;">Questions? Text or WhatsApp us at ${EVENT.phone}, or reply to this email.</p>
    ${flagged ? `<p style="font-size:12px;color:#755F2E;">Our team is confirming your exact room number and will follow up shortly.</p>` : ""}
  `;

  return {
    subject: `Your booking is confirmed — ${booking.reference}`,
    html: layout("Booking Confirmed", body),
  };
}

export function organizerNoticeEmail(booking: BookingWithDetails): {
  subject: string;
  html: string;
} {
  const body = `
    <p style="font-size:14px;"><strong>New booking:</strong> ${booking.reference}</p>
    <p style="font-size:14px;">${escapeHtml(booking.lead_first_name)} ${escapeHtml(booking.lead_last_name)}<br/>
    ${escapeHtml(booking.lead_email)} &middot; ${escapeHtml(booking.lead_phone)}<br/>
    ${escapeHtml(booking.lead_address)}</p>
    ${roomsSummaryHtml(booking)}
    <p style="font-size:14px;"><strong>Total:</strong> ${formatCents(booking.total_cents)}</p>
    ${
      booking.allergies_notes
        ? `<p style="font-size:14px;"><strong>Allergies/dietary:</strong> ${escapeHtml(booking.allergies_notes)}</p>`
        : ""
    }
    ${
      booking.seating_requests
        ? `<p style="font-size:14px;"><strong>Seating requests:</strong> ${escapeHtml(booking.seating_requests)}</p>`
        : ""
    }
    ${
      booking.accessibility_notes
        ? `<p style="font-size:14px;"><strong>Accessibility:</strong> ${escapeHtml(booking.accessibility_notes)}</p>`
        : ""
    }
    ${
      booking.guest_notes
        ? `<p style="font-size:14px;"><strong>Notes:</strong> ${escapeHtml(booking.guest_notes)}</p>`
        : ""
    }
  `;

  return {
    subject: `New booking: ${booking.reference} (${booking.lead_last_name})`,
    html: layout("New Booking", body),
  };
}
