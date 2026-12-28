/** A single room's guests and add-ons within a booking. All money is whole cents. */
export interface RoomSelection {
  /** Client-side id, stable across re-renders (not a DB id). */
  localId: string;
  roomTypeId: string;
  adults: number;
  children: number;
  under2: number;
  cribs: number;
  cots: number;
  /** Asked to connect to the other flagged room. Two rooms per booking, or none. */
  connecting?: boolean;
}

/** Per-room-type prices, in whole cents, as currently stored (admin-editable). */
export interface RoomTypePrice {
  roomTypeId: string;
  name: string;
  roomPriceCents: number;
}

/** The full set of prices needed to quote a booking. Always read from the database, never hardcoded in a component. */
export interface PriceTable {
  roomTypes: RoomTypePrice[];
  adultMealCents: number;
  childMealCents: number;
  under2Cents: number;
  cribCents: number;
  cotCents: number;
}

export interface TaxConfig {
  mode: "none" | "percent" | "flat";
  value: number;
  label: string;
}

export interface LineItem {
  label: string;
  quantity: number;
  unitCents: number;
  totalCents: number;
}

export interface RoomTotal {
  localId: string;
  lineItems: LineItem[];
  subtotalCents: number;
}

export interface BookingTotal {
  rooms: RoomTotal[];
  subtotalCents: number;
  taxCents: number;
  taxLabel: string | null;
  totalCents: number;
}

export type LimitReasonCode =
  | "max_guests_per_room"
  | "empty_room"
  | "connecting_rooms"
  | "max_cribs_per_room"
  | "max_cots_per_room";

export interface ValidationIssue {
  roomLocalId: string;
  code: LimitReasonCode;
  message: string;
}
