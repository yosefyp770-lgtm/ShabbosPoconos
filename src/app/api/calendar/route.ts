import { EVENT } from "@/lib/config";

function escapeIcs(text: string): string {
  return text.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
}

export async function GET() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Shabbos in the Poconos//Booking//EN",
    "BEGIN:VEVENT",
    "UID:shabbos-in-the-poconos-2027@shabbospoconos",
    "DTSTAMP:20260101T000000Z",
    "DTSTART;VALUE=DATE:20270129",
    "DTEND;VALUE=DATE:20270201",
    `SUMMARY:${escapeIcs(EVENT.name)}`,
    `DESCRIPTION:${escapeIcs(EVENT.tagline + ". Featuring " + EVENT.featuring + ".")}`,
    `LOCATION:${escapeIcs(EVENT.venueAddress)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="shabbos-in-the-poconos.ics"',
    },
  });
}
