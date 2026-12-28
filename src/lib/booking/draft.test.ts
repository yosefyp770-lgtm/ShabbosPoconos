import { describe, expect, it } from "vitest";
import { EMPTY_LEAD, EMPTY_NOTES, repairDraft, type BookingDraft } from "./draft";
import { createDefaultRoomSelection } from "./defaults";

function draftWith(roomTypeId: string): BookingDraft {
  return {
    rooms: [{ ...createDefaultRoomSelection(roomTypeId), adults: 1 }],
    guestDetails: {},
    lead: EMPTY_LEAD,
    notes: EMPTY_NOTES,
    agreedToTerms: false,
    step: 2,
  };
}

describe("repairDraft", () => {
  it("leaves a valid draft alone", () => {
    const draft = draftWith("a");
    expect(repairDraft(draft, ["a", "b"])).toBe(draft);
  });

  it("moves a room of an unknown type to the default type and keeps its guests", () => {
    const fixed = repairDraft(draftWith("double-queen"), ["new-id"]);
    expect(fixed?.rooms[0]).toMatchObject({ roomTypeId: "new-id", adults: 1 });
    expect(fixed?.step).toBe(1);
  });

  it("returns to step 1 when a saved room is over today's limits", () => {
    const draft = draftWith("a");
    draft.rooms[0].children = 4;
    const fixed = repairDraft(draft, ["a"]);
    expect(fixed?.step).toBe(1);
    expect(fixed?.rooms[0].children).toBe(4);
  });

  it("discards an empty or unusable draft", () => {
    expect(repairDraft({ ...draftWith("a"), rooms: [] }, ["a"])).toBeNull();
    expect(repairDraft(draftWith("a"), [])).toBeNull();
  });
});
