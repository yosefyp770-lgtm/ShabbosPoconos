import { getAdminUser } from "@/lib/admin/auth";
import { getRoomingListRows } from "@/lib/admin/guestExports";
import { rowsToXlsx } from "@/lib/admin/exportHelpers";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return new Response("Not authorized", { status: 401 });

  const rows = await getRoomingListRows();
  const buffer = await rowsToXlsx(
    ["Room #", "Room Type", "Lead Guest", "Reference", "Adults", "Children", "Under 2", "Cribs", "Cots", "Connecting Room"],
    rows,
    "Rooming List"
  );

  return new Response(new Blob([buffer as BlobPart]), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="rooming-list.xlsx"',
    },
  });
}
