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
  it("allows 6 adults + 2 children (8 total)", () => {
    const r = room({ adults: 6, children: 2, under2: 0 });
    expect(validateRoom(r)).toEqual([]);
  });

  it("allows 2 adults + 6 children (8 total)", () => {
    const r = room({ adults: 2, children: 6, under2: 0 });
    expect(validateRoom(r)).toEqual([]);
  });

  it("rejects 7 adults", () => {
    const r = room({ adults: 7, children: 0 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "max_adults_per_room")).toBe(true);
  });

  it("rejects 6 adults + 3 children (9 total)", () => {
    const r = room({ adults: 6, children: 3 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "max_guests_per_room")).toBe(true);
  });

  it("requires at least 1 adult", () => {
    const r = room({ adults: 0, children: 2 });
    const issues = validateRoom(r);
    expect(issues.some((i) => i.code === "min_adults_per_room")).toBe(true);
  });

  it("counts under-2s toward the 8-guest total", () => {
    const r = room({ adults: 6, children: 1, under2: 1 });
    expect(totalGuests(r)).toBe(8);
    expect(validateRoom(r)).toEqual([]);

    const over = room({ adults: 6, children: 2, under2: 1 });
    expect(validateRoom(over).some((i) => i.code === "max_guests_per_room")).toBe(
      true
    );
  });
});

describe("canIncrement / canDecrement", () => {
  it("blocks adding a guest once the room has 8", () => {
    const r = room({ adults: 6, children: 2 });
    const result = canIncrement(r, "children");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toMatch(/full/i);
      expect(result.reason).toMatch(/add another room/i);
    }
  });

  it("blocks a 7th adult even with room for more guests", () => {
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

  it("blocks a 3rd crib (default max 2)", () => {
    const r = room({ cribs: 2 });
    expect(canIncrementAddon(r, "cribs").ok).toBe(false);
  });

  it("allows a 2nd cot", () => {
    const r = room({ cots: 1 });
    expect(canIncrementAddon(r, "cots").ok).toBe(true);
  });
});
