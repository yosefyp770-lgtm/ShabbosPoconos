import { describe, expect, it } from "vitest";
import {
  canDecrement,
  canIncrement,
  canIncrementAddon,
  validateBooking,
  validateRoom,
} from "./limits";
import { connectingPair, setConnectingPair, withoutRoom } from "./connecting";
import { createDefaultRoomSelection } from "./defaults";
import type { RoomSelection } from "./types";

function room(overrides: Partial<RoomSelection>): RoomSelection {
  return { ...createDefaultRoomSelection(), adults: 2, children: 2, ...overrides };
}

describe("guest limits: 4 per room, or 6 children with no adult, under-2s not counted", () => {
  it.each([
    [4, 0],
    [3, 1],
    [2, 2],
    [1, 3],
    [0, 4],
    [0, 6],
    [0, 1],
  ])("allows %i adults + %i children", (adults, children) => {
    expect(validateRoom(room({ adults, children }))).toEqual([]);
  });

  it.each([
    [5, 0],
    [2, 3],
    [1, 4],
    [0, 7],
  ])("rejects %i adults + %i children", (adults, children) => {
    const codes = validateRoom(room({ adults, children })).map((i) => i.code);
    expect(codes).toEqual(["max_guests_per_room"]);
  });

  it("doesn't limit under-2s, even in a full room", () => {
    const r = room({ adults: 2, children: 2, under2: 5 });
    expect(validateRoom(r)).toEqual([]);
    expect(canIncrement(r, "under2").ok).toBe(true);
  });

  it("rejects a room with no adult or child", () => {
    const codes = validateRoom(room({ adults: 0, children: 0, under2: 1 })).map((i) => i.code);
    expect(codes).toEqual(["empty_room"]);
  });
});

describe("canIncrement / canDecrement", () => {
  it("blocks a 5th person and points to another room", () => {
    for (const who of ["adults", "children"] as const) {
      const result = canIncrement(room({ adults: 3, children: 1 }), who);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.reason).toMatch(/add another room/i);
    }
  });

  it("takes 6 children without an adult, then no more of anyone", () => {
    expect(canIncrement(room({ adults: 0, children: 5 }), "children").ok).toBe(true);
    expect(canIncrement(room({ adults: 0, children: 6 }), "children").ok).toBe(false);
  });

  it("lets an adult join only while the room would stay within 4", () => {
    expect(canIncrement(room({ adults: 0, children: 3 }), "adults").ok).toBe(true);
    expect(canIncrement(room({ adults: 0, children: 4 }), "adults").ok).toBe(false);
  });

  it("allows removing the last adult, but not going below zero", () => {
    expect(canDecrement(room({ adults: 1, children: 2 }), "adults").ok).toBe(true);
    expect(canDecrement(room({ adults: 0, children: 2 }), "adults").ok).toBe(false);
  });
});

describe("connecting rooms", () => {
  const three = () => [room({}), room({}), room({})];

  it("accepts exactly two flagged rooms, or none", () => {
    expect(validateBooking(three())).toEqual([]);
    const asked = setConnectingPair(three(), [0, 2]);
    expect(connectingPair(asked)).toEqual([0, 2]);
    expect(validateBooking(asked)).toEqual([]);
  });

  it("rejects one or three flagged rooms", () => {
    expect(validateBooking([room({ connecting: true })])).toHaveLength(1);
    expect(validateBooking(three().map((r) => ({ ...r, connecting: true })))).toHaveLength(1);
  });

  it("drops the request when one of the two rooms is removed", () => {
    const asked = setConnectingPair(three(), [0, 2]);
    expect(connectingPair(withoutRoom(asked, asked[1].localId))).toEqual([0, 1]);
    expect(withoutRoom(asked, asked[2].localId).some((r) => r.connecting)).toBe(false);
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
