import type { LeadGuest } from "./draft";

export type LeadErrors = Partial<Record<keyof LeadGuest, string>>;

/** What still needs fixing before the booking can be reviewed. */
export function findLeadErrors(lead: LeadGuest): LeadErrors {
  const errors: LeadErrors = {};
  if (!lead.firstName.trim()) errors.firstName = "Please enter your first name.";
  if (!lead.lastName.trim()) errors.lastName = "Please enter your last name.";
  if (!lead.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email.trim()))
    errors.email = "This email address doesn't look right. Please check it.";
  if (!lead.phone.trim()) errors.phone = "Please enter your mobile phone number.";
  else if (lead.phone.replace(/\D/g, "").length < 7)
    errors.phone = "This phone number looks too short. Please check it.";
  if (!lead.address.trim()) errors.address = "Please enter your home address.";
  return errors;
}
