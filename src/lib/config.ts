/**
 * Event facts and feature flags.
 *
 * Event facts here are fixed truths from the flyer — never guessed.
 * Prices, room types, and inventory live in the database (see supabase/migrations)
 * so they can be edited from the admin panel without a code change.
 */

export const EVENT = {
  name: "Shabbos in the Poconos",
  tagline: "An Uplifting Shabbos Experience",
  dateRangeGregorian: "Friday–Sunday, January 29–31, 2027",
  dateRangeHebrew: "21–23 Shevat 5787",
  parsha: "Parshas Yisro",
  venueName: "Bushkill Inn",
  venueRegion: "Poconos",
  venueAddress: "159 Pocmont Loop, Bushkill, PA 18324",
  venueMapUrl: "https://maps.google.com/?q=Bushkill+Inn+Bushkill+PA",
  featuring: "Eitan Katz",
  highlights: [
    { title: "Gourmet Culinary Experience", icon: "plate" },
    { title: "Inspiring Lectures", icon: "book" },
    { title: "Motzei Shabbos Musical", icon: "music" },
    { title: "Elegant Ballrooms", icon: "chandelier" },
    { title: "Indoor Pool", icon: "pool" },
    { title: "24 Hour Tea Room", icon: "teacup" },
    { title: "Babysitting & Day Camp", icon: "blocks" },
  ],
  email: "shabbospoconos@gmail.com",
  /** For texts and WhatsApp messages, not calls. */
  phone: "929-888-5757",
  textHref: "sms:+19298885757",
  whatsappHref: "https://wa.me/19298885757",
  emailHref: "mailto:shabbospoconos@gmail.com",
} as const;

/** Shown wherever guests see prices. */
export const PRICE_NOTE = "Prices include taxes and hotel fees.";

export const FOOD = {
  hostedBy: "The Bushkill Inn",
  /** The inn's certification, confirmed by the organizer. */
  hostedByHashgocho: "Rabbi Shlomo Halevi Appel, Av Beis Din of Hadras Kodesh Svaliva",
  preparedBy: "Boosur Meat & Deli",
  /** Boosur's own certification. */
  preparedByHashgocho: "BADATZ Minchas Chinuch Tartikov",
} as const;

/** The admin 50% refund button stops working after this day (New York time). */
export const LAST_REFUND_DAY = "2027-01-21";

/** More than 7 days before Friday, January 29 means January 21 is the last day. */
export const CANCELLATION_POLICY = {
  refund:
    "Cancel more than 7 days before the event starts and we'll refund 50% of what you paid.",
  lastDay: "The last day to cancel for a refund is Thursday, January 21, 2027.",
  after: "After that, bookings are non-refundable.",
} as const;

/** Ages are measured as of this date (see Section 3 of the brief). */
export const AGE_REFERENCE_DATE = "2027-01-29";

export const AGE_CATEGORIES = {
  adult: { label: "Adults", range: "12+", minAge: 12, maxAge: null },
  child: { label: "Children", range: "2–11", minAge: 2, maxAge: 11 },
  under2: { label: "Under 2", range: "0–1", minAge: 0, maxAge: 1 },
} as const;

export type AgeCategory = keyof typeof AGE_CATEGORIES;

/** Per-room guest limits, enforced server-side too. Under-2s are not limited. */
export const ROOM_LIMITS = {
  /** Adults and children together, in any mix. */
  maxGuestsPerRoom: 6,
} as const;

/** A new room starts empty, so guests add themselves. */
export const DEFAULT_GUESTS = {
  adults: 0,
  children: 0,
  under2: 0,
} as const;

/** Default add-on maximums per room (Section 3). Editable in admin later. */
export const ADDON_LIMITS = {
  maxCribsPerRoom: 1,
  maxCotsPerRoom: 1,
} as const;

/** Payment mode: "full" charges the whole total now; "deposit" charges a deposit now with a balance link later. */
export type PaymentMode = "full" | "deposit";
export const PAYMENT_MODE: PaymentMode =
  (process.env.NEXT_PUBLIC_PAYMENT_MODE as PaymentMode) || "full";

/** Deposit amount in whole dollars per room, used only when PAYMENT_MODE === "deposit". */
export const DEPOSIT_AMOUNT_USD = Number(
  process.env.NEXT_PUBLIC_DEPOSIT_AMOUNT_USD || 200
);

/** Tax/fees: "none" | "percent" | "flat" — shown as its own line when not "none". */
export type TaxMode = "none" | "percent" | "flat";
export const TAX_AND_FEES: { mode: TaxMode; value: number; label: string } = {
  mode: (process.env.NEXT_PUBLIC_TAX_MODE as TaxMode) || "none",
  value: Number(process.env.NEXT_PUBLIC_TAX_VALUE || 0),
  label: process.env.NEXT_PUBLIC_TAX_LABEL || "Taxes & Fees",
};

/** Master switch for accepting new bookings. When off, the site shows a waitlist form. */
export const BOOKINGS_OPEN =
  (process.env.NEXT_PUBLIC_BOOKINGS_OPEN ?? "true") === "true";

/** When on, pauses new bookings/payments during Shabbos & Yom Tov (America/New_York). */
export const CLOSE_ON_SHABBOS =
  (process.env.NEXT_PUBLIC_CLOSE_ON_SHABBOS ?? "false") === "true";

/**
 * How long someone has to finish paying, in minutes. Stripe rejects checkout
 * sessions that expire in under 30 minutes, so 32 is the floor.
 */
export const HOLD_DURATION_MINUTES = Math.max(
  32,
  Number(process.env.NEXT_PUBLIC_HOLD_DURATION_MINUTES) || 32
);

/** Currency for Stripe (whole-cents amounts are always used internally). */
export const CURRENCY = "usd";
