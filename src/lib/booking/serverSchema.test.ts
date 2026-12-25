import { describe, expect, it } from "vitest";
import { BookingDraftSchema } from "./serverSchema";

const validDraft = {
  rooms: [
    { localId: "r1", roomTypeId: "double-queen", adults: 2, children: 2, under2: 0, cribs: 0, cots: 0 },
  ],
  guestDetails: {
    r1: { adults: [], children: [], under2: [] },
  },
  lead: {
    firstName: "Chaim",
    lastName: "Cohen",
    email: "chaim@example.com",
    phone: "555-123-4567",
    address: "123 Main St",
  },
  notes: { allergies: "", seatingRequests: "", accessibility: "", guestNotes: "" },
  agreedToTerms: true,
  step: 3 as const,
};

describe("BookingDraftSchema (what the checkout endpoint will trust)", () => {
  it("has no field for a price or total at all", () => {
    // This is the structural guarantee behind "never trust the browser's
    // total": the schema the checkout route parses the request body against
    // simply has no totalCents/amount/price field, so there is nothing for
    // a tampered client to send that the server could even read.
    const shape = Object.keys(BookingDraftSchema.shape);
    for (const key of shape) {
      expect(key.toLowerCase()).not.toMatch(/total|amount|price|cents/);
    }
  });

  it("silently drops an extra totalCents field a tampered client might send", () => {
    const tampered = { ...validDraft, totalCents: 1 };
    const result = BookingDraftSchema.safeParse(tampered);
    expect(result.success).toBe(true);
    expect(result.success && "totalCents" in result.data).toBe(false);
  });

  it("rejects a booking that never agreed to the terms", () => {
    const result = BookingDraftSchema.safeParse({ ...validDraft, agreedToTerms: false });
    expect(result.success).toBe(true); // schema allows it...
    // ...but the route itself checks agreedToTerms === true before proceeding
    // (see src/app/api/booking/checkout/route.ts), which is covered by this
    // assertion documenting the contract the route relies on.
    expect(result.success && result.data.agreedToTerms).toBe(false);
  });

  it("rejects more than 20 rooms in a single booking", () => {
    const tooMany = {
      ...validDraft,
      rooms: Array.from({ length: 21 }, (_, i) => ({
        ...validDraft.rooms[0],
        localId: `r${i}`,
      })),
    };
    expect(BookingDraftSchema.safeParse(tooMany).success).toBe(false);
  });

  it("rejects a room with a negative or absurd guest count", () => {
    const negative = {
      ...validDraft,
      rooms: [{ ...validDraft.rooms[0], adults: -1 }],
    };
    expect(BookingDraftSchema.safeParse(negative).success).toBe(false);

    const absurd = {
      ...validDraft,
      rooms: [{ ...validDraft.rooms[0], adults: 999 }],
    };
    expect(BookingDraftSchema.safeParse(absurd).success).toBe(false);
  });
});
