import { supabaseAdmin } from "@/lib/supabase/admin";
import { ROOM_LIMITS } from "@/lib/config";
import { formatCents } from "@/lib/booking/pricing";
import type { RoomRow, RoomTypeRow } from "@/lib/supabase/types";
import {
  addRooms,
  addRoomType,
  confirmRealRoomsLoaded,
  deleteRoom,
  toggleRoomTypeActive,
  updateRoom,
} from "./actions";

const STATUS_LABEL: Record<string, string> = {
  available: "Available",
  on_hold: "On Hold",
  booked: "Booked",
  blocked: "Blocked",
};

export default async function AdminRoomsPage() {
  const db = supabaseAdmin();
  const { data: roomTypes } = await db
    .from("room_types")
    .select("*")
    .order("sort_order")
    .returns<RoomTypeRow[]>();
  const { data: rooms } = await db
    .from("rooms")
    .select("*")
    .order("created_at")
    .returns<RoomRow[]>();

  const { data: pricing } = await db
    .from("pricing_settings")
    .select("real_rooms_confirmed")
    .maybeSingle()
    .returns<{ real_rooms_confirmed: boolean }[]>();
  const realRoomsConfirmed = (pricing as unknown as { real_rooms_confirmed: boolean } | null)
    ?.real_rooms_confirmed;

  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">Rooms</h1>

      {!realRoomsConfirmed && (
        <div className="mb-6 border border-gold bg-gold/10 rounded-sm px-4 py-3 text-sm text-gold-dark flex items-center justify-between gap-4">
          <span>
            Test inventory is loaded. Once the real room count below is
            correct, confirm it so this warning disappears.
          </span>
          <form action={confirmRealRoomsLoaded}>
            <button className="label text-xs underline underline-offset-4 whitespace-nowrap">
              Confirm rooms are correct
            </button>
          </form>
        </div>
      )}

      <section className="mb-10">
        <h2 className="font-display text-lg text-navy mb-3">Room Types</h2>
        <div className="space-y-3 mb-4">
          {(roomTypes ?? []).map((rt) => (
            <div
              key={rt.id}
              className="border border-gold/30 rounded-sm bg-white/50 p-4 flex flex-wrap items-center gap-4 justify-between"
            >
              <div>
                <p className="font-medium text-navy">{rt.name}</p>
                <p className="text-xs text-navy/60">
                  {formatCents(rt.room_price_cents)} &middot; max {rt.max_guests} people,
                  or {ROOM_LIMITS.maxChildrenWithoutAdult} children with no adults (babies under 2 not
                  counted)
                </p>
              </div>
              <div className="flex items-center gap-3">
                <form action={addRooms} className="flex items-center gap-2">
                  <input type="hidden" name="roomTypeId" value={rt.id} />
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    defaultValue={1}
                    className="input w-20"
                  />
                  <button className="label text-xs border border-gold px-3 py-2 rounded-sm hover:bg-gold/10">
                    Add Rooms
                  </button>
                </form>
                <form action={toggleRoomTypeActive}>
                  <input type="hidden" name="roomTypeId" value={rt.id} />
                  <input type="hidden" name="isActive" value={(!rt.is_active).toString()} />
                  <button
                    className={`label text-xs px-3 py-2 rounded-sm ${
                      rt.is_active
                        ? "bg-navy text-cream"
                        : "border border-gold text-gold-dark"
                    }`}
                  >
                    {rt.is_active ? "Live" : "Hidden"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>

        <details className="border border-gold/30 rounded-sm bg-white/30 p-4">
          <summary className="label text-xs text-gold-dark cursor-pointer">
            + Add a new room type
          </summary>
          <form action={addRoomType} className="grid sm:grid-cols-4 gap-3 mt-4">
            <input name="name" placeholder="Name" required className="input" />
            <input
              name="price"
              type="number"
              step="0.01"
              placeholder="Price (per room, weekend)"
              required
              className="input"
            />
            <input name="description" placeholder="Description" className="input sm:col-span-2" />
            <button className="label text-xs bg-gold text-navy px-4 py-2 rounded-sm sm:col-span-4 justify-self-start">
              Add Room Type
            </button>
          </form>
        </details>
      </section>

      <section>
        <h2 className="font-display text-lg text-navy mb-3">
          Inventory ({(rooms ?? []).length} rooms)
        </h2>
        <div className="overflow-x-auto border border-gold/30 rounded-sm bg-white/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left label text-[11px] text-navy/50 border-b border-gold/20">
                <th className="p-3">Type</th>
                <th className="p-3">Room #</th>
                <th className="p-3">Status</th>
                <th className="p-3">Notes</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {(rooms ?? []).map((room) => {
                const type = (roomTypes ?? []).find((rt) => rt.id === room.room_type_id);
                return (
                  <tr key={room.id} className="border-b border-gold/10">
                    <td className="p-3">{type?.name ?? "—"}</td>
                    <td className="p-3">
                      <input
                        form={`room-${room.id}`}
                        name="roomNumber"
                        defaultValue={room.room_number ?? ""}
                        className="input w-24"
                        placeholder="TBD"
                      />
                    </td>
                    <td className="p-3">
                      <select
                        form={`room-${room.id}`}
                        name="status"
                        defaultValue={room.status}
                        className="input w-32"
                      >
                        {Object.entries(STATUS_LABEL).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        form={`room-${room.id}`}
                        name="notes"
                        defaultValue={room.notes ?? ""}
                        className="input w-40"
                      />
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <button
                        form={`room-${room.id}`}
                        className="label text-[11px] text-gold-dark underline underline-offset-4 mr-3"
                      >
                        Save
                      </button>
                      {room.status !== "booked" && (
                        <button
                          form={`room-delete-${room.id}`}
                          className="label text-[11px] text-red-700 underline underline-offset-4"
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {(rooms ?? []).map((room) => (
          <div key={`forms-${room.id}`} className="hidden">
            <form id={`room-${room.id}`} action={updateRoom}>
              <input type="hidden" name="roomId" value={room.id} />
            </form>
            {room.status !== "booked" && (
              <form id={`room-delete-${room.id}`} action={deleteRoom}>
                <input type="hidden" name="roomId" value={room.id} />
              </form>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
