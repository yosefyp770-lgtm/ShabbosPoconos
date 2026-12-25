import type {
  BookingTotal,
  LineItem,
  PriceTable,
  RoomSelection,
  RoomTotal,
  TaxConfig,
} from "./types";

export class UnknownRoomTypeError extends Error {
  constructor(roomTypeId: string) {
    super(`Unknown room type: ${roomTypeId}`);
    this.name = "UnknownRoomTypeError";
  }
}

export function calculateRoomTotal(
  room: RoomSelection,
  priceTable: PriceTable
): RoomTotal {
  const roomType = priceTable.roomTypes.find(
    (rt) => rt.roomTypeId === room.roomTypeId
  );
  if (!roomType) throw new UnknownRoomTypeError(room.roomTypeId);

  const lineItems: LineItem[] = [
    {
      label: roomType.name,
      quantity: 1,
      unitCents: roomType.roomPriceCents,
      totalCents: roomType.roomPriceCents,
    },
  ];

  if (room.adults > 0) {
    lineItems.push({
      label: "Adult Gourmet Food (12+)",
      quantity: room.adults,
      unitCents: priceTable.adultMealCents,
      totalCents: room.adults * priceTable.adultMealCents,
    });
  }
  if (room.children > 0) {
    lineItems.push({
      label: "Child Food (2–11)",
      quantity: room.children,
      unitCents: priceTable.childMealCents,
      totalCents: room.children * priceTable.childMealCents,
    });
  }
  if (room.under2 > 0) {
    lineItems.push({
      label: "Under 2",
      quantity: room.under2,
      unitCents: priceTable.under2Cents,
      totalCents: room.under2 * priceTable.under2Cents,
    });
  }
  if (room.cribs > 0) {
    lineItems.push({
      label: "Crib",
      quantity: room.cribs,
      unitCents: priceTable.cribCents,
      totalCents: room.cribs * priceTable.cribCents,
    });
  }
  if (room.cots > 0) {
    lineItems.push({
      label: "Cot",
      quantity: room.cots,
      unitCents: priceTable.cotCents,
      totalCents: room.cots * priceTable.cotCents,
    });
  }

  const subtotalCents = lineItems.reduce((sum, li) => sum + li.totalCents, 0);
  return { localId: room.localId, lineItems, subtotalCents };
}

function calculateTax(subtotalCents: number, tax: TaxConfig): number {
  if (tax.mode === "percent") return Math.round(subtotalCents * (tax.value / 100));
  if (tax.mode === "flat") return Math.round(tax.value * 100);
  return 0;
}

export function calculateBookingTotal(
  rooms: RoomSelection[],
  priceTable: PriceTable,
  tax: TaxConfig = { mode: "none", value: 0, label: "Taxes & Fees" }
): BookingTotal {
  const roomTotals = rooms.map((r) => calculateRoomTotal(r, priceTable));
  const subtotalCents = roomTotals.reduce((sum, r) => sum + r.subtotalCents, 0);
  const taxCents = calculateTax(subtotalCents, tax);

  return {
    rooms: roomTotals,
    subtotalCents,
    taxCents,
    taxLabel: tax.mode === "none" ? null : tax.label,
    totalCents: subtotalCents + taxCents,
  };
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
