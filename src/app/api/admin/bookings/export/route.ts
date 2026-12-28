import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/auth";
import { getBookingsSpreadsheetRows } from "@/lib/admin/bookingsSpreadsheet";
import { rowsToCsv, rowsToXlsx } from "@/lib/admin/exportHelpers";
import { formatCents } from "@/lib/booking/pricing";

const HEADERS = [
  "Reference",
  "Date Booked",
  "Source",
  "Status",
  "Lead Guest",
  "Phone",
  "Email",
  "Address",
  "Room Type",
  "Room #",
  "Adults",
  "Children",
  "Under 2",
  "Guest Names",
  "Child Ages",
  "Cribs",
  "Cots",
  "Connecting Room",
  "Allergies/Dietary",
  "Seating Requests",
  "Accessibility",
  "Guest Notes",
  "Private Notes",
  "Booking Total",
  "Paid",
  "Balance Due",
  "Payment Method",
];

export async function POST(req: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const body = await req.json().catch(() => ({ bookingRoomIds: "all" }));
  const ids: string[] | "all" = body.bookingRoomIds ?? "all";

  const allRows = await getBookingsSpreadsheetRows();
  const rows = ids === "all" ? allRows : allRows.filter((r) => ids.includes(r.bookingRoomId));

  const data = rows.map((r) => [
    r.reference,
    new Date(r.dateBooked).toLocaleDateString("en-US"),
    r.source,
    r.status,
    r.leadName,
    r.phone,
    r.email,
    r.address,
    r.roomType,
    r.roomNumber,
    r.adults,
    r.children,
    r.under2,
    r.guestNames,
    r.childAges,
    r.cribs,
    r.cots,
    r.connecting,
    r.allergies,
    r.seatingRequests,
    r.accessibility,
    r.guestNotes,
    r.privateNotes,
    r.isFirstRoomOfBooking ? formatCents(r.bookingTotalCents) : "",
    r.isFirstRoomOfBooking ? formatCents(r.paidCents) : "",
    r.isFirstRoomOfBooking ? formatCents(r.balanceDueCents) : "",
    r.paymentMethods,
  ]);

  if (format === "csv") {
    const csv = rowsToCsv(HEADERS, data);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="bookings.csv"',
      },
    });
  }

  const buffer = await rowsToXlsx(HEADERS, data, "Bookings");
  return new Response(new Blob([buffer as BlobPart]), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="bookings.xlsx"',
    },
  });
}
