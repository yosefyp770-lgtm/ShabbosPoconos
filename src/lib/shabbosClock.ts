import { toZonedTime } from "date-fns-tz";
import { CLOSE_ON_SHABBOS } from "@/lib/config";

const NY_TZ = "America/New_York";

/**
 * Yom Tov date ranges (New York local dates, inclusive), YYYY-MM-DD.
 * Empty until the organizers confirm which Yom Tovim fall within the
 * booking window — add ranges here as needed. This is a deliberate
 * simplification: a production system would use a halachic-zmanim API
 * for candle lighting / havdalah times rather than fixed clock hours.
 */
const YOM_TOV_RANGES: { start: string; end: string }[] = [];

function isWithinDateRange(date: Date, startIso: string, endIso: string): boolean {
  const d = date.toISOString().slice(0, 10);
  return d >= startIso && d <= endIso;
}

/**
 * Approximate check for "currently Shabbos or Yom Tov" in New York time.
 * Shabbos is approximated as Friday 4:00pm through Saturday 9:00pm local
 * time — a conservative window that covers year-round candle lighting and
 * havdalah times. Replace with a zmanim API for precision if desired.
 */
export function isCurrentlyShabbosOrYomTov(now: Date = new Date()): boolean {
  if (!CLOSE_ON_SHABBOS) return false;

  const ny = toZonedTime(now, NY_TZ);
  const day = ny.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
  const hour = ny.getHours();

  const isShabbos = (day === 5 && hour >= 16) || (day === 6 && hour < 21);

  if (isShabbos) return true;

  return YOM_TOV_RANGES.some((range) => isWithinDateRange(ny, range.start, range.end));
}
