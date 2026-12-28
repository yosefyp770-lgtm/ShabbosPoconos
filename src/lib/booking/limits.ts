import { ROOM_LIMITS, ADDON_LIMITS } from "@/lib/config";
import { connectingPair } from "./connecting";
import type { RoomSelection, ValidationIssue } from "./types";

/** "One crib per room." / "Up to 2 cribs per room." */
function addonLimitMessage(max: number, one: string): string {
  return max === 1 ? `One ${one} per room.` : `Up to ${max} ${one}s per room.`;
}

/** People who count toward the room limit. Under-2s don't. */
export function countedGuests(room: RoomSelection): number {
  return room.adults + room.children;
}

/** How many adults and children fit: more when it's only children. */
export function guestLimit(adults: number): number {
  return adults === 0 ? ROOM_LIMITS.maxChildrenWithoutAdult : ROOM_LIMITS.maxGuestsPerRoom;
}

/** Can another guest of this category be added without breaking a limit? */
export function canIncrement(
  room: RoomSelection,
  category: "adults" | "children" | "under2"
): { ok: true } | { ok: false; reason: string } {
  const limit = guestLimit(category === "adults" ? room.adults + 1 : room.adults);
  if (category !== "under2" && countedGuests(room) >= limit) {
    return {
      ok: false,
      reason: `This room is full (${limit} people). Add another room for more people.`,
    };
  }
  return { ok: true };
}

export function canDecrement(
  room: RoomSelection,
  category: "adults" | "children" | "under2"
): { ok: true } | { ok: false; reason: string } {
  return room[category] > 0 ? { ok: true } : { ok: false, reason: "Already at zero." };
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

  const counted = countedGuests(room);
  const limit = guestLimit(room.adults);
  if (counted > limit) {
    issues.push({
      roomLocalId: room.localId,
      code: "max_guests_per_room",
      message: `This room has ${counted} adults and children, more than the ${limit} allowed. Move some to another room.`,
    });
  }
  if (counted === 0) {
    issues.push({
      roomLocalId: room.localId,
      code: "empty_room",
      message: "Add at least one adult or child to this room.",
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
  const issues = rooms.flatMap(validateRoom);
  if (rooms.some((r) => r.connecting) && !connectingPair(rooms)) {
    issues.push({
      roomLocalId: rooms[0].localId,
      code: "connecting_rooms",
      message: "Choose two rooms to connect.",
    });
  }
  return issues;
}
