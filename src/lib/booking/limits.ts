import { ROOM_LIMITS, ADDON_LIMITS } from "@/lib/config";
import type { RoomSelection, ValidationIssue } from "./types";
/** "One crib per room." / "Up to 2 cribs per room." */
function addonLimitMessage(max: number, one: string): string {
  return max === 1 ? `One ${one} per room.` : `Up to ${max} ${one}s per room.`;
}


export function totalGuests(room: RoomSelection): number {
  return room.adults + room.children + room.under2;
}

/** Can another guest of this category be added without breaking a limit? */
export function canIncrement(
  room: RoomSelection,
  category: "adults" | "children" | "under2"
): { ok: true } | { ok: false; reason: string } {
  const projected = { ...room, [category]: room[category] + 1 };

  if (totalGuests(projected) > ROOM_LIMITS.maxGuestsPerRoom) {
    return {
      ok: false,
      reason: `This room is full (${ROOM_LIMITS.maxGuestsPerRoom} guests). Add another room for more people.`,
    };
  }
  if (category === "adults" && projected.adults > ROOM_LIMITS.maxAdultsPerRoom) {
    return {
      ok: false,
      reason: `A room can have at most ${ROOM_LIMITS.maxAdultsPerRoom} adults. Add another room for more adults.`,
    };
  }
  return { ok: true };
}

/** Can a guest of this category be removed without breaking a limit (e.g. minimum 1 adult)? */
export function canDecrement(
  room: RoomSelection,
  category: "adults" | "children" | "under2"
): { ok: true } | { ok: false; reason: string } {
  if (room[category] <= 0) return { ok: false, reason: "Already at zero." };
  if (category === "adults" && room.adults - 1 < ROOM_LIMITS.minAdultsPerRoom) {
    return {
      ok: false,
      reason: `Every room needs at least ${ROOM_LIMITS.minAdultsPerRoom} adult.`,
    };
  }
  return { ok: true };
}

export function canIncrementAddon(
  room: RoomSelection,
  addon: "cribs" | "cots"
): { ok: true } | { ok: false; reason: string } {
  const max = addon === "cribs" ? ADDON_LIMITS.maxCribsPerRoom : ADDON_LIMITS.maxCotsPerRoom;
  if (room[addon] + 1 > max) {
    return {
      ok: false,
      reason: addonLimitMessage(max, addon === "cribs" ? "crib" : "cot"),
    };
  }
  return { ok: true };
}

/** Full server-side (and client-side) validation of one room's guest counts. */
export function validateRoom(room: RoomSelection): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const total = totalGuests(room);

  if (total > ROOM_LIMITS.maxGuestsPerRoom) {
    issues.push({
      roomLocalId: room.localId,
      code: "max_guests_per_room",
      message: `This room has ${total} guests, more than the ${ROOM_LIMITS.maxGuestsPerRoom} allowed. Add another room or remove guests.`,
    });
  }
  if (room.adults > ROOM_LIMITS.maxAdultsPerRoom) {
    issues.push({
      roomLocalId: room.localId,
      code: "max_adults_per_room",
      message: `This room has ${room.adults} adults, more than the ${ROOM_LIMITS.maxAdultsPerRoom} allowed per room.`,
    });
  }
  if (room.adults < ROOM_LIMITS.minAdultsPerRoom) {
    issues.push({
      roomLocalId: room.localId,
      code: "min_adults_per_room",
      message: `Every room needs at least ${ROOM_LIMITS.minAdultsPerRoom} adult.`,
    });
  }
  if (room.cribs > ADDON_LIMITS.maxCribsPerRoom) {
    issues.push({
      roomLocalId: room.localId,
      code: "max_cribs_per_room",
      message: addonLimitMessage(ADDON_LIMITS.maxCribsPerRoom, "crib"),
    });
  }
  if (room.cots > ADDON_LIMITS.maxCotsPerRoom) {
    issues.push({
      roomLocalId: room.localId,
      code: "max_cots_per_room",
      message: addonLimitMessage(ADDON_LIMITS.maxCotsPerRoom, "cot"),
    });
  }
  return issues;
}

export function validateBooking(rooms: RoomSelection[]): ValidationIssue[] {
  return rooms.flatMap(validateRoom);
}
