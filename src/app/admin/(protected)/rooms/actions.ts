"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser, logAdminAction } from "@/lib/admin/auth";

export async function addRooms(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const roomTypeId = String(formData.get("roomTypeId"));
  const quantity = Math.max(1, Math.min(200, Number(formData.get("quantity")) || 1));

  const db = supabaseAdmin();
  const rows = Array.from({ length: quantity }, () => ({
    room_type_id: roomTypeId,
    status: "available" as const,
  }));
  await db.from("rooms").insert(rows);

  await logAdminAction(admin.id, "add_rooms", "room_type", roomTypeId, { quantity });
  revalidatePath("/admin/rooms");
}

export async function updateRoom(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const roomId = String(formData.get("roomId"));
  const roomNumber = String(formData.get("roomNumber") || "").trim();
  const status = String(formData.get("status"));
  const notes = String(formData.get("notes") || "").trim();

  const db = supabaseAdmin();
  await db
    .from("rooms")
    .update({
      room_number: roomNumber || null,
      status,
      notes: notes || null,
    })
    .eq("id", roomId);

  await logAdminAction(admin.id, "update_room", "room", roomId, { status, roomNumber });
  revalidatePath("/admin/rooms");
}

export async function deleteRoom(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const roomId = String(formData.get("roomId"));
  const db = supabaseAdmin();

  const { data: room } = await db
    .from("rooms")
    .select("status")
    .eq("id", roomId)
    .maybeSingle()
    .returns<{ status: string }[]>();

  if ((room as unknown as { status: string } | null)?.status === "booked") {
    throw new Error("Cannot remove a booked room.");
  }

  await db.from("rooms").delete().eq("id", roomId);
  await logAdminAction(admin.id, "delete_room", "room", roomId);
  revalidatePath("/admin/rooms");
}

export async function addRoomType(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priceDollars = Number(formData.get("price")) || 0;
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const db = supabaseAdmin();
  await db.from("room_types").insert({
    name,
    slug: slug || `type-${Date.now()}`,
    description: description || null,
    room_price_cents: Math.round(priceDollars * 100),
    is_active: false,
  });

  await logAdminAction(admin.id, "add_room_type", "room_type", null, { name });
  revalidatePath("/admin/rooms");
}

export async function toggleRoomTypeActive(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const roomTypeId = String(formData.get("roomTypeId"));
  const isActive = formData.get("isActive") === "true";

  const db = supabaseAdmin();
  await db.from("room_types").update({ is_active: isActive }).eq("id", roomTypeId);

  await logAdminAction(admin.id, "toggle_room_type_active", "room_type", roomTypeId, { isActive });
  revalidatePath("/admin/rooms");
}

export async function confirmRealRoomsLoaded() {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const db = supabaseAdmin();
  await db.from("pricing_settings").update({ real_rooms_confirmed: true }).eq("id", true);
  await logAdminAction(admin.id, "confirm_real_rooms", "pricing_settings", null);
  revalidatePath("/admin");
  revalidatePath("/admin/rooms");
}
