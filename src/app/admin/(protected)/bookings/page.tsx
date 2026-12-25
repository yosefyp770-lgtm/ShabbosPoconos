import { getBookingsSpreadsheetRows } from "@/lib/admin/bookingsSpreadsheet";
import BookingsTable from "@/components/admin/BookingsTable";

export default async function AdminBookingsPage() {
  const rows = await getBookingsSpreadsheetRows();
  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">Bookings</h1>
      <BookingsTable rows={rows} />
    </div>
  );
}
