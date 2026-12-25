import { describe, expect, it } from "vitest";
import { calculateBookingTotal, formatCents } from "./pricing";
import {
  createDefaultRoomSelection,
  DOUBLE_QUEEN_ROOM_TYPE_ID,
  SEED_PRICE_TABLE,
} from "./defaults";
import type { RoomSelection } from "./types";

function room(overrides: Partial<RoomSelection>): RoomSelection {
  return {
    ...createDefaultRoomSelection(),
    adults: 0,
    children: 0,
    under2: 0,
    cribs: 0,
    cots: 0,
    ...overrides,
  };
}

describe("calculateBookingTotal — required totals table", () => {
  it("1 room, 2 adults, 2 children (the default) = $1,649", () => {
    const r = room({ adults: 2, children: 2 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.totalCents).toBe(164_900);
    expect(formatCents(total.totalCents)).toBe("$1,649.00");
  });

  it("1 room, 2 adults, 0 children = $1,299", () => {
    const r = room({ adults: 2, children: 0 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.totalCents).toBe(129_900);
  });

  it("1 room, 2 adults, 2 children, 1 under 2, 1 crib = $1,674", () => {
    const r = room({ adults: 2, children: 2, under2: 1, cribs: 1 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.totalCents).toBe(167_400);
  });

  it("1 room, 6 adults, 2 children, 2 cots = $2,699", () => {
    const r = room({ adults: 6, children: 2, cots: 2 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.totalCents).toBe(269_900);
  });

  it("2 rooms, both at the default = $3,298", () => {
    const r1 = room({ adults: 2, children: 2 });
    const r2 = room({ adults: 2, children: 2 });
    const total = calculateBookingTotal([r1, r2], SEED_PRICE_TABLE);
    expect(total.totalCents).toBe(329_800);
  });
});

describe("calculateBookingTotal — tax/fees line", () => {
  it("adds a percentage line when configured", () => {
    const r = room({ adults: 2, children: 2 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE, {
      mode: "percent",
      value: 10,
      label: "Taxes & Fees",
    });
    expect(total.subtotalCents).toBe(164_900);
    expect(total.taxCents).toBe(16_490);
    expect(total.totalCents).toBe(181_390);
    expect(total.taxLabel).toBe("Taxes & Fees");
  });

  it("adds a flat fee when configured", () => {
    const r = room({ adults: 2, children: 0 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE, {
      mode: "flat",
      value: 15,
      label: "Resort Fee",
    });
    expect(total.taxCents).toBe(1_500);
    expect(total.totalCents).toBe(131_400);
  });

  it("omits the line entirely when mode is none", () => {
    const r = room({ adults: 2, children: 2 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.taxCents).toBe(0);
    expect(total.taxLabel).toBeNull();
  });
});

describe("calculateBookingTotal — unknown room type", () => {
  it("throws rather than silently pricing at zero", () => {
    const r = room({ roomTypeId: "not-a-real-type", adults: 2 });
    expect(() => calculateBookingTotal([r], SEED_PRICE_TABLE)).toThrow(
      /Unknown room type/
    );
  });
});

describe("room line items", () => {
  it("does not include a line item for a zero-count category", () => {
    const r = room({ adults: 2, children: 0, under2: 0, cribs: 0, cots: 0 });
    const total = calculateBookingTotal([r], SEED_PRICE_TABLE);
    expect(total.rooms[0].lineItems.map((li) => li.label)).toEqual([
      "Double Queen Room",
      "Adult Gourmet Food (12+)",
    ]);
  });

  it("room type id matches the seed constant", () => {
    const r = room({ roomTypeId: DOUBLE_QUEEN_ROOM_TYPE_ID, adults: 1 });
    expect(() => calculateBookingTotal([r], SEED_PRICE_TABLE)).not.toThrow();
  });
});
