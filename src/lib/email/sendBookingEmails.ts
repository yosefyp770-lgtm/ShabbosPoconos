import "server-only";
import { EVENT } from "@/lib/config";
import { getBookingById } from "@/lib/data/booking";
import { isResendConfigured, resendClient, fromAddress } from "./resend";
import { guestConfirmationEmail, organizerNoticeEmail } from "./templates";

/**
 * Sends the guest confirmation and organizer notice for a paid booking.
 * Safe to call more than once for the same booking (e.g. a manual resend
 * from admin) — it always sends the current state of the booking.
 */
export async function sendBookingEmails(
  bookingId: string,
  opts: { flagged?: boolean } = {}
): Promise<void> {
  if (!isResendConfigured()) {
    console.warn("Resend is not configured — skipping booking emails for", bookingId);
    return;
  }

  const booking = await getBookingById(bookingId);
  if (!booking) return;

  const resend = resendClient();
  // Resend reports failures in its answer instead of throwing.
  const failures: string[] = [];

  if (booking.lead_email) {
    const guestEmail = guestConfirmationEmail(booking, Boolean(opts.flagged));
    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: booking.lead_email,
      replyTo: EVENT.email,
      subject: guestEmail.subject,
      html: guestEmail.html,
    });
    if (error) failures.push(`guest confirmation: ${error.message}`);
  }

  const organizerEmail = organizerNoticeEmail(booking);
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: EVENT.email,
    replyTo: booking.lead_email || EVENT.email,
    subject: organizerEmail.subject,
    html: organizerEmail.html,
  });
  if (error) failures.push(`organizer notice: ${error.message}`);

  if (failures.length > 0) {
    throw new Error(`Emails for ${booking.reference} failed (${failures.join("; ")})`);
  }
}
