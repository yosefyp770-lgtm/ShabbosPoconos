import type { RoomSelection } from "./types";

/** Positions of the two rooms the guest wants connected, or null. */
export function connectingPair(
  rooms: Pick<RoomSelection, "connecting">[]
): [number, number] | null {
  const picked = rooms.flatMap((r, i) => (r.connecting ? [i] : []));
  return picked.length === 2 ? [picked[0], picked[1]] : null;
}

export function setConnectingPair(
  rooms: RoomSelection[],
  pair: [number, number] | null
): RoomSelection[] {
  return rooms.map((r, i) => ({ ...r, connecting: pair?.includes(i) ?? false }));
}

/** Every way to pick two rooms: [0,1], [0,2], [1,2], ... */
export function possiblePairs(count: number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let a = 0; a < count; a++) {
    for (let b = a + 1; b < count; b++) pairs.push([a, b]);
  }
  return pairs;
}

/** Removes a room. If it was one of the connecting two, the request goes too. */
export function withoutRoom(rooms: RoomSelection[], localId: string): RoomSelection[] {
  const left = rooms.filter((r) => r.localId !== localId);
  return connectingPair(left) ? left : setConnectingPair(left, null);
}
