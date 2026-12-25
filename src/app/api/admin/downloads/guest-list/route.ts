import { getAdminUser } from "@/lib/admin/auth";
import { getGuestListRows } from "@/lib/admin/guestExports";
import { rowsToXlsx } from "@/lib/admin/exportHelpers";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return new Response("Not authorized", { status: 401 });

  const rows = await getGuestListRows();
  const buffer = await rowsToXlsx(
    ["First Name", "Last Name", "Category", "Age", "Room Type", "Room #", "Reference", "Booked By"],
    rows,
    "Guest List"
  );

  return new Response(new Blob([buffer as BlobPart]), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="guest-list.xlsx"',
    },
  });
}
