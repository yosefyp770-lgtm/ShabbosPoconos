import { DEFAULT_GUESTS } from "@/lib/config";
import type { PriceTable, RoomSelection } from "./types";

export const DOUBLE_QUEEN_ROOM_TYPE_ID = "double-queen";

/** Prices from the brief (Section 2), used as seed data and in tests. The live site always reads prices from the database. */
export const SEED_PRICE_TABLE: PriceTable = {
  roomTypes: [
    {
      roomTypeId: DOUBLE_QUEEN_ROOM_TYPE_ID,
      name: "Double Queen Room",
      roomPriceCents: 79_900,
    },
  ],
  adultMealCents: 25_000,
  childMealCents: 17_500,
  under2Cents: 0,
  cribCents: 2_500,
  cotCents: 2_500,
};

let localIdCounter = 0;
export function nextLocalId(): string {
  localIdCounter += 1;
  return `room-${Date.now()}-${localIdCounter}`;
}

export function createDefaultRoomSelection(
  roomTypeId: string = DOUBLE_QUEEN_ROOM_TYPE_ID
): RoomSelection {
  return {
    localId: nextLocalId(),
    roomTypeId,
    adults: DEFAULT_GUESTS.adults,
    children: DEFAULT_GUESTS.children,
    under2: DEFAULT_GUESTS.under2,
    cribs: 0,
    cots: 0,
  };
}
