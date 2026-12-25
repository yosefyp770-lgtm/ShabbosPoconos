"use client";

import { useState } from "react";
import { AGE_CATEGORIES } from "@/lib/config";
import type { RoomSelection } from "@/lib/booking/types";
import type { BookingNotes, GuestDetail, LeadGuest, RoomGuestDetails } from "@/lib/booking/draft";

type Category = "adults" | "children" | "under2";

function expectedRangeLabel(category: Category): string {
  if (category === "adults") return AGE_CATEGORIES.adult.range;
  if (category === "children") return AGE_CATEGORIES.child.range;
  return AGE_CATEGORIES.under2.range;
}

function categoryForAge(age: number): Category {
  if (age < 2) return "under2";
  if (age <= 11) return "children";
  return "adults";
}

function categoryLabel(category: Category): string {
  if (category === "adults") return "Adults";
  if (category === "children") return "Children";
  return "Under 2";
}

export default function DetailsStep({
  rooms,
  guestDetails,
  onRoomsChange,
  onGuestDetailsChange,
  lead,
  onLeadChange,
  notes,
  onNotesChange,
  onBack,
  onNext,
}: {
  rooms: RoomSelection[];
  guestDetails: Record<string, RoomGuestDetails>;
  onRoomsChange: (rooms: RoomSelection[]) => void;
  onGuestDetailsChange: (roomLocalId: string, details: RoomGuestDetails) => void;
  lead: LeadGuest;
  onLeadChange: (lead: LeadGuest) => void;
  notes: BookingNotes;
  onNotesChange: (notes: BookingNotes) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function setGuestField(
    room: RoomSelection,
    category: Category,
    index: number,
    patch: Partial<GuestDetail>
  ) {
    const details = guestDetails[room.localId];
    const list = [...details[category]];
    list[index] = { ...list[index], ...patch };
    onGuestDetailsChange(room.localId, { ...details, [category]: list });
  }

  function moveGuest(room: RoomSelection, fromCategory: Category, index: number, toCategory: Category) {
    const details = guestDetails[room.localId];
    const guest = details[fromCategory][index];

    const updatedRoom: RoomSelection = {
      ...room,
      [fromCategory]: room[fromCategory] - 1,
      [toCategory]: room[toCategory] + 1,
    };
    onRoomsChange(rooms.map((r) => (r.localId === room.localId ? updatedRoom : r)));

    const newFrom = details[fromCategory].filter((_, i) => i !== index);
    const newTo = [...details[toCategory], guest];
    onGuestDetailsChange(room.localId, {
      ...details,
      [fromCategory]: newFrom,
      [toCategory]: newTo,
    });
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!lead.firstName.trim()) next.firstName = "First name is required.";
    if (!lead.lastName.trim()) next.lastName = "Last name is required.";
    if (!lead.phone.trim()) next.phone = "A mobile phone number is required.";
    if (!lead.email.trim()) next.email = "An email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))
      next.email = "Enter a valid email address.";
    if (!lead.address.trim()) next.address = "A home address is required.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleContinue() {
    if (validate()) onNext();
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-navy mb-1">Your Details</h1>
      <p className="text-navy/60 text-sm mb-6">
        We just need a few details to prepare for your stay.
      </p>

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        <h2 className="font-display text-lg text-navy mb-4">Lead Guest</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="First name" error={errors.firstName}>
            <input
              value={lead.firstName}
              onChange={(e) => onLeadChange({ ...lead, firstName: e.target.value })}
              className="input"
              autoComplete="given-name"
            />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <input
              value={lead.lastName}
              onChange={(e) => onLeadChange({ ...lead, lastName: e.target.value })}
              className="input"
              autoComplete="family-name"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={lead.email}
              onChange={(e) => onLeadChange({ ...lead, email: e.target.value })}
              className="input"
              autoComplete="email"
            />
          </Field>
          <Field label="Mobile phone" error={errors.phone}>
            <input
              type="tel"
              value={lead.phone}
              onChange={(e) => onLeadChange({ ...lead, phone: e.target.value })}
              className="input"
              autoComplete="tel"
            />
          </Field>
          <Field label="Home address" error={errors.address} full>
            <input
              value={lead.address}
              onChange={(e) => onLeadChange({ ...lead, address: e.target.value })}
              className="input"
              autoComplete="street-address"
            />
          </Field>
        </div>
      </section>

      {rooms.map((room, roomIndex) => {
        const details = guestDetails[room.localId];
        if (!details) return null;
        return (
          <section
            key={room.localId}
            className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6"
          >
            <h2 className="font-display text-lg text-navy mb-4">
              Room {roomIndex + 1} Guests
            </h2>
            {(["adults", "children", "under2"] as Category[]).map((category) =>
              details[category].map((guest, i) => {
                const needsAge = category !== "adults";
                const mismatch =
                  needsAge &&
                  guest.age !== null &&
                  categoryForAge(guest.age) !== category;
                return (
                  <div
                    key={`${category}-${i}`}
                    className="grid sm:grid-cols-[1fr_1fr_120px] gap-3 items-start mb-3"
                  >
                    <input
                      placeholder={`${categoryLabel(category)} ${i + 1} first name`}
                      value={guest.firstName}
                      onChange={(e) =>
                        setGuestField(room, category, i, { firstName: e.target.value })
                      }
                      className="input"
                      aria-label={`${categoryLabel(category)} ${i + 1} first name`}
                    />
                    <input
                      placeholder="Last name"
                      value={guest.lastName}
                      onChange={(e) =>
                        setGuestField(room, category, i, { lastName: e.target.value })
                      }
                      className="input"
                      aria-label={`${categoryLabel(category)} ${i + 1} last name`}
                    />
                    {needsAge ? (
                      <div>
                        <input
                          type="number"
                          min={0}
                          max={11}
                          placeholder={`Age (${expectedRangeLabel(category)})`}
                          value={guest.age ?? ""}
                          onChange={(e) =>
                            setGuestField(room, category, i, {
                              age: e.target.value === "" ? null : Number(e.target.value),
                            })
                          }
                          className="input"
                          aria-label={`${categoryLabel(category)} ${i + 1} age`}
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-navy/40 pt-3 text-center">12+</span>
                    )}
                    {mismatch && guest.age !== null && (
                      <div className="sm:col-span-3 text-xs text-gold-dark bg-gold/10 border border-gold/30 rounded-sm px-3 py-2">
                        Age {guest.age} doesn&apos;t match {categoryLabel(category)} (
                        {expectedRangeLabel(category)}).{" "}
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() => moveGuest(room, category, i, categoryForAge(guest.age!))}
                        >
                          Move to {categoryLabel(categoryForAge(guest.age))}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </section>
        );
      })}

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6 mb-6">
        <h2 className="font-display text-lg text-navy mb-4">
          Anything Else? <span className="text-navy/40 text-sm font-normal">(optional)</span>
        </h2>
        <div className="grid gap-4">
          <Field label="Allergies or dietary needs" full>
            <textarea
              value={notes.allergies}
              onChange={(e) => onNotesChange({ ...notes, allergies: e.target.value })}
              className="input min-h-20"
            />
          </Field>
          <Field label="Families you'd like to sit near" full>
            <textarea
              value={notes.seatingRequests}
              onChange={(e) => onNotesChange({ ...notes, seatingRequests: e.target.value })}
              className="input min-h-16"
            />
          </Field>
          <Field label="Accessibility needs" full>
            <textarea
              value={notes.accessibility}
              onChange={(e) => onNotesChange({ ...notes, accessibility: e.target.value })}
              className="input min-h-16"
            />
          </Field>
          <Field label="Anything else we should know?" full>
            <textarea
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
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={full ? "sm:col-span-2 block" : "block"}>
      <span className="label text-[11px] text-navy/60 block mb-1">{label}</span>
      {children}
      {error && <span className="text-xs text-red-700 block mt-1">{error}</span>}
    </label>
  );
}
