/** Hand-written types matching supabase/migrations/0001_init.sql. */

export type RoomStatus = "available" | "on_hold" | "booked" | "blocked";
export type BookingStatus =
  | "pending_payment"
  | "paid"
  | "partially_paid"
  | "cancelled"
  | "flagged";
export type BookingSource = "website" | "manual";
export type GuestAgeCategory = "adult" | "child" | "under2";
export type PaymentMethod = "card" | "cash" | "check" | "zelle" | "other";
export type PaymentStatus = "paid" | "refunded" | "partially_refunded";
export type TaxMode = "none" | "percent" | "flat";
export type PaymentMode = "full" | "deposit";

export interface RoomTypeRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  room_price_cents: number;
  max_guests: number;
  max_adults: number;
  min_adults: number;
  max_cribs: number;
  max_cots: number;
  photos: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PricingSettingsRow {
  id: true;
  adult_meal_cents: number;
  child_meal_cents: number;
  under2_cents: number;
  crib_cents: number;
  cot_cents: number;
  tax_mode: TaxMode;
  tax_value: number;
  tax_label: string;
  payment_mode: PaymentMode;
  deposit_amount_cents: number;
  bookings_open: boolean;
  close_on_shabbos: boolean;
  real_rooms_confirmed: boolean;
  updated_at: string;
}

export interface RoomRow {
  id: string;
  room_type_id: string;
  room_number: string | null;
  status: RoomStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoomHoldRow {
  id: string;
  room_id: string;
  session_token: string;
  stripe_checkout_session_id: string | null;
  expires_at: string;
  created_at: string;
}

export interface BookingRow {
  id: string;
  reference: string;
  status: BookingStatus;
  source: BookingSource;
  lead_first_name: string;
  lead_last_name: string;
  lead_email: string | null;
  lead_phone: string;
  lead_address: string | null;
  allergies_notes: string | null;
  seating_requests: string | null;
  accessibility_notes: string | null;
  guest_notes: string | null;
  private_notes: string | null;
  agreed_to_terms_at: string | null;
  subtotal_cents: number;
  tax_cents: number;
  discount_cents: number;
  discount_reason: string | null;
  total_cents: number;
  tax_mode: string | null;
  tax_value: number | null;
  tax_label: string | null;
  stripe_checkout_session_id: string | null;
  stripe_customer_id: string | null;
  flagged_reason: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface BookingRoomRow {
  id: string;
  booking_id: string;
  room_id: string | null;
  room_type_id: string;
  room_type_name_snapshot: string;
  room_price_cents_snapshot: number;
  adult_meal_cents_snapshot: number;
  child_meal_cents_snapshot: number;
  under2_cents_snapshot: number;
  crib_cents_snapshot: number;
  cot_cents_snapshot: number;
  adults: number;
  children: number;
  under2: number;
  cribs: number;
  cots: number;
  connecting: boolean;
  subtotal_cents: number;
  created_at: string;
  updated_at: string;
}

export interface GuestRow {
  id: string;
  booking_room_id: string;
  first_name: string | null;
  last_name: string | null;
  age_category: GuestAgeCategory;
  age: number | null;
  created_at: string;
}

export interface PaymentRow {
  id: string;
  booking_id: string;
  amount_cents: number;
  refunded_cents: number;
  method: PaymentMethod;
  status: PaymentStatus;
  stripe_payment_intent_id: string | null;
  stripe_refund_id: string | null;
  note: string | null;
  recorded_by: string | null;
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  display_name: string;
  role: "organizer" | "owner";
  is_active: boolean;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface WaitlistRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  party_size: number | null;
  notes: string | null;
  created_at: string;
}

export interface PaymentFlagRow {
  id: string;
  stripe_checkout_session_id: string | null;
  reason: string;
  raw_event: Record<string, unknown> | null;
  resolved: boolean;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}
