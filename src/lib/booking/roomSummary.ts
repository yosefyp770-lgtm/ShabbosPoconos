interface RoomCounts {
  adults: number;
  children: number;
  under2: number;
  cribs: number;
  cots: number;
  connecting?: boolean;
}

const count = (n: number, one: string, many: string) =>
  n > 0 ? `${n} ${n === 1 ? one : many}` : null;

/** "2 adults, 1 child, 1 crib, connecting room requested". Leaves out zeros. */
export function roomSummary(room: RoomCounts): string {
  return [
    count(room.adults, "adult", "adults"),
    count(room.children, "child", "children"),
    count(room.under2, "under 2", "under 2"),
    count(room.cribs, "crib", "cribs"),
    count(room.cots, "cot", "cots"),
    room.connecting ? "connecting room requested" : null,
  ]
    .filter(Boolean)
    .join(", ");
}
