import "server-only";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { SEED_PRICE_TABLE } from "@/lib/booking/defaults";
import type { PriceTable, RoomTypePrice, TaxConfig } from "@/lib/booking/types";
import type { PricingSettingsRow, RoomTypeRow } from "@/lib/supabase/types";

export interface RoomTypeDetails extends RoomTypePrice {
  slug: string;
  description: string | null;
  maxGuests: number;
  maxAdults: number;
  minAdults: number;
  maxCribs: number;
  maxCots: number;
  photos: string[];
}

export interface SiteSettings {
  priceTable: PriceTable;
  roomTypeDetails: RoomTypeDetails[];
  tax: TaxConfig;
  paymentMode: "full" | "deposit";
  depositAmountCents: number;
  bookingsOpen: boolean;
  closeOnShabbos: boolean;
  realRoomsConfirmed: boolean;
}

/**
 * Loads current prices, room types, and feature-flag settings.
 * Falls back to the brief's seed values when Supabase isn't configured yet,
 * so the site is usable in local development before a database is connected.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return {
      priceTable: SEED_PRICE_TABLE,
      roomTypeDetails: [
        {
          roomTypeId: "double-queen",
          slug: "double-queen",
          name: "Double Queen Room",
          roomPriceCents: 79_900,
          description:
            "Two queen beds, comfortably sleeping a family for the whole weekend.",
          maxGuests: 8,
          maxAdults: 6,
          minAdults: 1,
          maxCribs: 2,
          maxCots: 2,
          photos: [],
        },
      ],
      tax: { mode: "none", value: 0, label: "Taxes & Fees" },
      paymentMode: "full",
      depositAmountCents: 20_000,
      bookingsOpen: true,
      closeOnShabbos: false,
      realRoomsConfirmed: false,
    };
  }

  const db = supabaseAdmin();
  const [{ data: roomTypes }, { data: pricing }] = await Promise.all([
    db
      .from("room_types")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .returns<RoomTypeRow[]>(),
    db.from("pricing_settings").select("*").returns<PricingSettingsRow[]>().single(),
  ]);

  const roomTypeDetails: RoomTypeDetails[] = (roomTypes ?? []).map((rt) => ({
    roomTypeId: rt.id,
    slug: rt.slug,
    name: rt.name,
    roomPriceCents: rt.room_price_cents,
    description: rt.description,
    maxGuests: rt.max_guests,
    maxAdults: rt.max_adults,
    minAdults: rt.min_adults,
    maxCribs: rt.max_cribs,
    maxCots: rt.max_cots,
    photos: rt.photos ?? [],
  }));

  const priceTable: PriceTable = {
    roomTypes: roomTypeDetails.map(({ roomTypeId, name, roomPriceCents }) => ({
      roomTypeId,
      name,
      roomPriceCents,
    })),
    adultMealCents: pricing?.adult_meal_cents ?? 25_000,
    childMealCents: pricing?.child_meal_cents ?? 17_500,
    under2Cents: pricing?.under2_cents ?? 0,
    cribCents: pricing?.crib_cents ?? 2_500,
    cotCents: pricing?.cot_cents ?? 2_500,
  };

  return {
    priceTable,
    roomTypeDetails,
    tax: {
      mode: (pricing?.tax_mode as TaxConfig["mode"]) ?? "none",
      value: Number(pricing?.tax_value ?? 0),
      label: pricing?.tax_label ?? "Taxes & Fees",
    },
    paymentMode: (pricing?.payment_mode as "full" | "deposit") ?? "full",
    depositAmountCents: pricing?.deposit_amount_cents ?? 20_000,
    bookingsOpen: pricing?.bookings_open ?? true,
    closeOnShabbos: pricing?.close_on_shabbos ?? false,
    realRoomsConfirmed: pricing?.real_rooms_confirmed ?? false,
  };
}

/** Rooms currently available (not held, booked, or blocked), grouped by type. */
export async function getAvailabilityByRoomType(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured()) {
    return { "double-queen": 10 };
  }
  const db = supabaseAdmin();
  const { data } = await db
    .from("rooms")
    .select("room_type_id, status, room_types!inner(slug)")
    .eq("status", "available")
    .returns<{ room_type_id: string; status: string; room_types: { slug: string } }[]>();

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const slug = row.room_types.slug;
    counts[slug] = (counts[slug] ?? 0) + 1;
  }
  return counts;
}
