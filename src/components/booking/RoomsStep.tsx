"use client";

import { useState } from "react";
import { AGE_CATEGORIES, PRICE_NOTE, ROOM_LIMITS } from "@/lib/config";
import {
  canDecrement,
  canIncrement,
  canIncrementAddon,
} from "@/lib/booking/limits";
import { withoutRoom } from "@/lib/booking/connecting";
import { createDefaultRoomSelection } from "@/lib/booking/defaults";
import { formatCents } from "@/lib/booking/pricing";
import type { ValidationIssue } from "@/lib/booking/types";
import type { RoomSelection } from "@/lib/booking/types";
import type { SiteSettings } from "@/lib/data/priceTable";
import ConnectingRooms from "./ConnectingRooms";
import Stepper from "./Stepper";

/** $250 rather than $250.00; cents still show when a price has them. */
const shortPrice = (cents: number) => formatCents(cents).replace(/\.00$/, "");

export default function RoomsStep({
  settings,
  rooms,
  onChange,
  validationIssues,
  onNext,
}: {
  settings: SiteSettings;
  rooms: RoomSelection[];
  onChange: (rooms: RoomSelection[]) => void;
  validationIssues: ValidationIssue[];
  onNext: () => void;
}) {
  const roomType = settings.roomTypeDetails[0];
  const [tried, setTried] = useState(false);

  function updateRoom(localId: string, patch: Partial<RoomSelection>) {
    onChange(rooms.map((r) => (r.localId === localId ? { ...r, ...patch } : r)));
  }

  function addRoom() {
    onChange([...rooms, createDefaultRoomSelection(roomType?.roomTypeId)]);
  }

  function removeRoom(localId: string) {
    onChange(withoutRoom(rooms, localId));
  }

  function handleNext() {
    if (validationIssues.length === 0) return onNext();
    setTried(true);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById(`room-${validationIssues[0].roomLocalId}`)
      ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-navy mb-1">
        Rooms &amp; Guests
      </h1>
      <p className="text-navy/60 text-sm mb-6">
        Add everyone who&apos;s coming, room by room.
      </p>

      <div className="space-y-6">
        {rooms.map((room, index) => {
          // An empty room is where everyone starts, so it's only pointed out
          // after pressing Continue.
          const roomIssues = validationIssues.filter(
            (i) => i.roomLocalId === room.localId && (tried || i.code !== "empty_room")
          );
          return (
            <div
              key={room.localId}
              id={`room-${room.localId}`}
              className="border border-gold/30 rounded-sm bg-white/50 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-lg text-navy">
                  Room {index + 1}: {roomType?.name ?? "Double Queen Room"}
                </h2>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRoom(room.localId)}
                    className="label text-[11px] text-gold-dark underline underline-offset-4"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-sm text-navy/60 mb-2">
                {shortPrice(roomType?.roomPriceCents ?? 0)} for the weekend, plus
                food per person. {PRICE_NOTE}
                {settings.tax.mode === "percent" &&
                  ` A ${settings.tax.value}% ${settings.tax.label.toLowerCase()} is added to your total.`}
              </p>

              <div className="divide-y divide-gold/15">
                <Stepper
                  label={`${AGE_CATEGORIES.adult.label} (${AGE_CATEGORIES.adult.range})`}
                  sublabel={shortPrice(settings.priceTable.adultMealCents)}
                  value={room.adults}
                  onIncrement={() => updateRoom(room.localId, { adults: room.adults + 1 })}
                  onDecrement={() => updateRoom(room.localId, { adults: room.adults - 1 })}
                  incrementBlocked={canIncrement(room, "adults")}
                  hideReason
                  decrementBlocked={canDecrement(room, "adults")}
                />
                <Stepper
                  label={`${AGE_CATEGORIES.child.label} (${AGE_CATEGORIES.child.range})`}
                  sublabel={shortPrice(settings.priceTable.childMealCents)}
                  value={room.children}
                  onIncrement={() =>
                    updateRoom(room.localId, { children: room.children + 1 })
                  }
                  onDecrement={() =>
                    updateRoom(room.localId, { children: room.children - 1 })
                  }
                  incrementBlocked={canIncrement(room, "children")}
                  hideReason
                  decrementBlocked={canDecrement(room, "children")}
                />
                <Stepper
                  label={`${AGE_CATEGORIES.under2.label} (${AGE_CATEGORIES.under2.range})`}
                  sublabel="Free"
                  value={room.under2}
                  onIncrement={() => updateRoom(room.localId, { under2: room.under2 + 1 })}
                  onDecrement={() => updateRoom(room.localId, { under2: room.under2 - 1 })}
                  incrementBlocked={canIncrement(room, "under2")}
                  hideReason
                  decrementBlocked={canDecrement(room, "under2")}
                />
              </div>

              <div className="flex flex-wrap gap-x-4 border-b sm:gap-x-8 border-gold/15 pb-1">
                <Stepper
                  small
                  label="Crib"
                  sublabel={shortPrice(settings.priceTable.cribCents)}
                  value={room.cribs}
                  onIncrement={() => updateRoom(room.localId, { cribs: room.cribs + 1 })}
                  onDecrement={() => updateRoom(room.localId, { cribs: room.cribs - 1 })}
                  incrementBlocked={canIncrementAddon(room, "cribs")}
                  decrementBlocked={room.cribs > 0 ? { ok: true } : { ok: false, reason: "Already at zero." }}
                />
                <Stepper
                  small
                  label="Cot"
                  sublabel={shortPrice(settings.priceTable.cotCents)}
                  value={room.cots}
                  onIncrement={() => updateRoom(room.localId, { cots: room.cots + 1 })}
                  onDecrement={() => updateRoom(room.localId, { cots: room.cots - 1 })}
                  incrementBlocked={canIncrementAddon(room, "cots")}
                  decrementBlocked={room.cots > 0 ? { ok: true } : { ok: false, reason: "Already at zero." }}
                />
              </div>

              <p className="pt-3 text-sm text-gold-dark">
                Up to {ROOM_LIMITS.maxGuestsPerRoom} people per room, plus any
                babies under 2.{" "}
                <button
                  type="button"
                  onClick={addRoom}
                  className="min-h-11 font-medium underline underline-offset-4 hover:text-navy"
                >
                  Add another room
                </button>{" "}
                for more people.
              </p>

              {roomIssues.length > 0 && (
                <div role="alert" className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
                  {roomIssues.map((i) => (
                    <p key={i.code}>{i.message}</p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addRoom}
        className="label text-xs mt-4 border border-gold text-gold-dark px-6 py-3 rounded-sm hover:bg-gold/10 min-h-11"
      >
        + Add Another Room
      </button>

      <ConnectingRooms rooms={rooms} onChange={onChange} />

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={handleNext}
          className="label text-sm bg-gold text-navy font-semibold px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
