import { z } from "zod";

export const GuestDetailSchema = z.object({
  firstName: z.string().trim().max(100),
  lastName: z.string().trim().max(100),
  age: z.number().int().min(0).max(120).nullable(),
});

export const RoomSelectionSchema = z.object({
  localId: z.string().min(1),
  roomTypeId: z.string().min(1),
  adults: z.number().int().min(0).max(20),
  children: z.number().int().min(0).max(20),
  under2: z.number().int().min(0).max(20),
  cribs: z.number().int().min(0).max(10),
  cots: z.number().int().min(0).max(10),
  connecting: z.boolean().optional(),
});

export const RoomGuestDetailsSchema = z.object({
  adults: z.array(GuestDetailSchema),
  children: z.array(GuestDetailSchema),
  under2: z.array(GuestDetailSchema),
});

export const LeadGuestSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(7).max(40),
  address: z.string().trim().min(1).max(300),
});

/** Admin manual bookings only require the lead's name and phone up front. */
export const ManualLeadGuestSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200).or(z.literal("")),
  phone: z.string().trim().min(7).max(40),
  address: z.string().trim().max(300).optional().default(""),
});

export const BookingNotesSchema = z.object({
  allergies: z.string().trim().max(2000),
  seatingRequests: z.string().trim().max(2000),
  accessibility: z.string().trim().max(2000),
  guestNotes: z.string().trim().max(2000),
});

export const BookingDraftSchema = z.object({
  rooms: z.array(RoomSelectionSchema).min(1).max(20),
  guestDetails: z.record(z.string(), RoomGuestDetailsSchema),
  lead: LeadGuestSchema,
  notes: BookingNotesSchema,
  agreedToTerms: z.boolean(),
  step: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export type ValidatedBookingDraft = z.infer<typeof BookingDraftSchema>;

export const ManualBookingSchema = z.object({
  rooms: z.array(RoomSelectionSchema).min(1).max(20),
  guestDetails: z.record(z.string(), RoomGuestDetailsSchema),
  lead: ManualLeadGuestSchema,
  notes: BookingNotesSchema.partial().default({}),
  discountCents: z.number().int().min(0).max(10_000_00).default(0),
  discountReason: z.string().trim().max(500).optional().default(""),
  sendConfirmationEmail: z.boolean().default(false),
  payment: z
    .object({
      amountCents: z.number().int().min(0),
      method: z.enum(["card", "cash", "check", "zelle", "other"]),
      note: z.string().trim().max(500).optional().default(""),
    })
    .optional(),
});
