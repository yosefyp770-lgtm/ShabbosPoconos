"use client";

import { useEffect, useRef, useState } from "react";
import type { BookingNotes, LeadGuest } from "@/lib/booking/draft";
import AddressInput from "./AddressInput";

type Errors = Partial<Record<keyof LeadGuest, string>>;

/** Top to bottom as shown on the page, so the first error is the highest one. */
const FIELD_ORDER: (keyof LeadGuest)[] = ["firstName", "lastName", "email", "phone", "address"];

function findErrors(lead: LeadGuest): Errors {
  const errors: Errors = {};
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

export default function DetailsStep({
  lead,
  onLeadChange,
  notes,
  onNotesChange,
  onBack,
  onNext,
}: {
  lead: LeadGuest;
  onLeadChange: (lead: LeadGuest) => void;
  notes: BookingNotes;
  onNotesChange: (notes: BookingNotes) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const latestLead = useRef(lead);
  useEffect(() => {
    latestLead.current = lead;
  }, [lead]);

  function setField(field: keyof LeadGuest, value: string) {
    // The address box can answer a moment later, after other fields changed.
    latestLead.current = { ...latestLead.current, [field]: value };
    onLeadChange(latestLead.current);
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function handleContinue() {
    const found = findErrors(lead);
    setErrors(found);
    const first = FIELD_ORDER.find((f) => found[f]);
    if (!first) {
      onNext();
      return;
    }
    const input = document.getElementById(`lead-${first}`);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }

  function textField(
    field: Exclude<keyof LeadGuest, "address">,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>
  ) {
    return (
      <Field id={`lead-${field}`} label={label} error={errors[field]}>
        <input
          {...props}
          id={`lead-${field}`}
          value={lead[field]}
          onChange={(e) => setField(field, e.target.value)}
          className="input"
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? `lead-${field}-error` : undefined}
        />
      </Field>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-navy mb-1">Your Details</h1>
      <p className="text-navy/70 text-sm mb-6">
        We only need the details of the person making the booking.
      </p>

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        <h2 className="font-display text-lg text-navy mb-4">Lead Guest</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {textField("firstName", "First name", { autoComplete: "given-name" })}
          {textField("lastName", "Last name", { autoComplete: "family-name" })}
          {textField("email", "Email", { type: "email", autoComplete: "email" })}
          {textField("phone", "Mobile phone", { type: "tel", autoComplete: "tel" })}
          <Field id="lead-address" label="Home address" error={errors.address} full>
            <AddressInput
              id="lead-address"
              value={lead.address}
              onChange={(v) => setField("address", v)}
              invalid={Boolean(errors.address)}
              describedBy={errors.address ? "lead-address-error" : undefined}
            />
          </Field>
        </div>
      </section>

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        <h2 className="font-display text-lg text-navy mb-4">
          Anything Else? <span className="text-navy/70 text-sm font-normal">(optional)</span>
        </h2>
        <div className="grid gap-4">
          <Field id="notes-seating" label="Families you'd like to sit near" full>
            <textarea
              id="notes-seating"
              value={notes.seatingRequests}
              onChange={(e) => onNotesChange({ ...notes, seatingRequests: e.target.value })}
              className="input min-h-16"
            />
          </Field>
          <Field id="notes-guest" label="Anything else we should know?" full>
            <textarea
              id="notes-guest"
              value={notes.guestNotes}
              onChange={(e) => onNotesChange({ ...notes, guestNotes: e.target.value })}
              className="input min-h-16"
            />
          </Field>
        </div>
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
          onClick={handleContinue}
          className="label text-sm bg-gold text-navy font-semibold px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  full,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="label text-[11px] text-navy/70 block mb-1">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
