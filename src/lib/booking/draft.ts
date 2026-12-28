import { validateBooking } from "./limits";
import type { RoomSelection } from "./types";

export interface GuestDetail {
  firstName: string;
  lastName: string;
  age: number | null; // required for children/under2, not for adults
}

/** One room's guest-detail slots, in the same order as adults/children/under2 counts. */
export interface RoomGuestDetails {
  adults: GuestDetail[];
  children: GuestDetail[];
  under2: GuestDetail[];
}

export interface LeadGuest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

export interface BookingNotes {
  allergies: string;
  seatingRequests: string;
  accessibility: string;
  guestNotes: string;
}

export interface BookingDraft {
  rooms: RoomSelection[];
  guestDetails: Record<string, RoomGuestDetails>; // keyed by room.localId
  lead: LeadGuest;
  notes: BookingNotes;
  agreedToTerms: boolean;
  step: 1 | 2 | 3;
}

export const EMPTY_LEAD: LeadGuest = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
};

export const EMPTY_NOTES: BookingNotes = {
  allergies: "",
  seatingRequests: "",
  accessibility: "",
  guestNotes: "",
};

const STORAGE_KEY = "shabbos-poconos-booking-draft-v3";

export function emptyGuestDetail(): GuestDetail {
  return { firstName: "", lastName: "", age: null };
}

/** Resizes a list of guest-detail slots to match a target count, keeping existing entries. */
export function resizeGuestList(list: GuestDetail[], count: number): GuestDetail[] {
  if (list.length === count) return list;
  if (list.length > count) return list.slice(0, count);
  return [...list, ...Array.from({ length: count - list.length }, emptyGuestDetail)];
}

export function syncGuestDetailsToRoom(
  existing: RoomGuestDetails | undefined,
  room: RoomSelection
): RoomGuestDetails {
  return {
    adults: resizeGuestList(existing?.adults ?? [], room.adults),
    children: resizeGuestList(existing?.children ?? [], room.children),
    under2: resizeGuestList(existing?.under2 ?? [], room.under2),
  };
}

export function loadDraft(): BookingDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BookingDraft;
  } catch {
    return null;
  }
}

/**
 * A saved draft can name a room type that has since been removed or replaced.
 * Move those rooms to the default type, keeping the guests already entered.
 * Goes back to step 1 when anything changed, so the visitor sees the new room.
 */
export function repairDraft(
  draft: BookingDraft,
  validRoomTypeIds: string[]
): BookingDraft | null {
  if (!Array.isArray(draft.rooms) || draft.rooms.length === 0) return null;
  if (validRoomTypeIds.length === 0) return null;
  if (draft.rooms.every((r) => validRoomTypeIds.includes(r.roomTypeId))) {
    // Saved before the room limits changed: step 1 is where that gets fixed.
    return validateBooking(draft.rooms).length > 0 ? { ...draft, step: 1 } : draft;
  }
  return {
    ...draft,
    step: 1,
    rooms: draft.rooms.map((r) =>
      validRoomTypeIds.includes(r.roomTypeId)
        ? r
        : { ...r, roomTypeId: validRoomTypeIds[0] }
    ),
  };
}

export function saveDraft(draft: BookingDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // storage unavailable (private browsing, quota) — booking still works, just isn't restored on refresh
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
