import { describe, expect, it } from "vitest";
import {
  canDecrement,
  canIncrement,
  canIncrementAddon,
  totalGuests,
  validateRoom,
} from "./limits";
import { createDefaultRoomSelection } from "./defaults";
import type { RoomSelection } from "./types";

function room(overrides: Partial<RoomSelection>): RoomSelection {
  return { ...createDefaultRoomSelection(), ...overrides };
}

describe("guest limits (Section 3)", () => {
  it("allows 6 adults", () => {
    const r = room({ adults: 6, children: 0, under2: 0 });
    expect(validateRoom(r)).toEqual([]);
  });

  it("allows 2 adults + 4 children (6 total)", () => {
    const r = room({ adults: 2, children: 4, under2: 0 });
    expect(validateRoom(r)).toEqual([]);
  });

  it("rejects 7 adults", () => {
    const r = room({ adults: 7, children: 0 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "max_adults_per_room")).toBe(true);
  });

  it("rejects 2 adults + 5 children (7 total)", () => {
    const r = room({ adults: 2, children: 5 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "max_guests_per_room")).toBe(true);
  });

  it("requires at least 1 adult", () => {
    const r = room({ adults: 0, children: 2 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "min_adults_per_room")).toBe(true);
  });

  it("counts under-2s toward the 6-guest total", () => {
    const r = room({ adults: 2, children: 3, under2: 1 });
    expect(totalGuests(r)).toBe(6);
    expect(validateRoom(r)).toEqual([]);

    const over = room({ adults: 2, children: 4, under2: 1 });
    expect(validateRoom(over).some((i) => i.code === "max_guests_per_room")).toBe(
      true
    );
  });
});

describe("canIncrement / canDecrement", () => {
  it("blocks adding a guest once the room has 6", () => {
    const r = room({ adults: 2, children: 4 });
    const result = canIncrement(r, "children");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toMatch(/full/i);
      expect(result.reason).toMatch(/add another room/i);
    }
  });

  it("blocks a 7th adult", () => {
    const r = room({ adults: 6, children: 0 });
    const result = canIncrement(r, "adults");
    expect(result.ok).toBe(false);
  });

  it("allows adding a child when under both limits", () => {
    const r = room({ adults: 2, children: 2 });
    expect(canIncrement(r, "children").ok).toBe(true);
  });

  it("blocks removing the last adult", () => {
    const r = room({ adults: 1, children: 2 });
    const result = canDecrement(r, "adults");
    expect(result.ok).toBe(false);
  });

  it("allows removing an adult when 2 or more remain", () => {
    const r = room({ adults: 2, children: 2 });
    expect(canDecrement(r, "adults").ok).toBe(true);
  });
});

describe("add-on limits", () => {
  it("defaults to 0 cribs and cots", () => {
    const r = createDefaultRoomSelection();
    expect(r.cribs).toBe(0);
    expect(r.cots).toBe(0);
  });

  it("blocks a 2nd crib and says why", () => {
    const r = room({ cribs: 1 });
    expect(canIncrementAddon(r, "cribs")).toEqual({ ok: false, reason: "One crib per room." });
  });

  it("allows one cot but not a 2nd", () => {
    expect(canIncrementAddon(room({}), "cots").ok).toBe(true);
    expect(canIncrementAddon(room({ cots: 1 }), "cots").ok).toBe(false);
  });
});
