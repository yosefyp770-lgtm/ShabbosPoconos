import "server-only";
import { Resend } from "resend";

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

let cached: Resend | null = null;

export function resendClient(): Resend {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    throw new Error("Resend is not configured. Set RESEND_API_KEY.");
  }
  if (!cached) cached = new Resend(key);
  return cached;
}

export function fromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || "bookings@example.com";
}
