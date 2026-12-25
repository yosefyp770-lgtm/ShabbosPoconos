"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser, logAdminAction } from "@/lib/admin/auth";

export async function updateSettings(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const db = supabaseAdmin();
  await db
    .from("pricing_settings")
    .update({
      adult_meal_cents: Math.round(Number(formData.get("adultMeal")) * 100),
      child_meal_cents: Math.round(Number(formData.get("childMeal")) * 100),
      crib_cents: Math.round(Number(formData.get("crib")) * 100),
      cot_cents: Math.round(Number(formData.get("cot")) * 100),
      tax_mode: String(formData.get("taxMode")),
      tax_value: Number(formData.get("taxValue")) || 0,
      tax_label: String(formData.get("taxLabel") || "Taxes & Fees"),
      payment_mode: String(formData.get("paymentMode")),
      deposit_amount_cents: Math.round(Number(formData.get("depositAmount")) * 100),
      bookings_open: formData.get("bookingsOpen") === "on",
      close_on_shabbos: formData.get("closeOnShabbos") === "on",
    })
    .eq("id", true);

  await logAdminAction(admin.id, "update_settings", "pricing_settings", null);
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/book");
}

export async function updateRoomTypePrice(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Not authorized");

  const roomTypeId = String(formData.get("roomTypeId"));
  const priceDollars = Number(formData.get("price"));

  const db = supabaseAdmin();
  await db
    .from("room_types")
    .update({ room_price_cents: Math.round(priceDollars * 100) })
    .eq("id", roomTypeId);

  await logAdminAction(admin.id, "update_room_type_price", "room_type", roomTypeId, {
    priceDollars,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/book");
}
