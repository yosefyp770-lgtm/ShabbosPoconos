"use client";

import { connectingPair, possiblePairs, setConnectingPair } from "@/lib/booking/connecting";
import type { RoomSelection } from "@/lib/booking/types";

/** Shown once a booking has two or more rooms. */
export default function ConnectingRooms({
  rooms,
  onChange,
}: {
  rooms: RoomSelection[];
  onChange: (rooms: RoomSelection[]) => void;
}) {
  if (rooms.length < 2) return null;
  const pair = connectingPair(rooms);

  return (
    <div className="mt-6 rounded-sm border border-gold/30 bg-white/50 p-5 sm:px-6">
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={pair !== null}
          onChange={(e) =>
            onChange(setConnectingPair(rooms, e.target.checked ? [0, 1] : null))
          }
          className="mt-1 h-5 w-5 shrink-0"
        />
        <span>
          <span className="block font-medium text-navy">
            I&apos;d like 2 connecting rooms
          </span>
          <span className="block text-sm text-navy/70">
            Two rooms with a door between them. This is a request, and depends
            on what the hotel has available.
          </span>
        </span>
      </label>
      {pair && rooms.length > 2 && (
        <label className="mt-3 block pl-8">
          <span className="block text-sm text-navy">Which two rooms?</span>
          <select
            className="input mt-1 max-w-xs"
            value={pair.join("-")}
            onChange={(e) => {
              const [a, b] = e.target.value.split("-").map(Number);
              onChange(setConnectingPair(rooms, [a, b]));
            }}
          >
            {possiblePairs(rooms.length).map(([a, b]) => (
              <option key={`${a}-${b}`} value={`${a}-${b}`}>
                Room {a + 1} and Room {b + 1}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
