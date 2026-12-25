import { getAdminUser } from "@/lib/admin/auth";
import { getMealCountRows } from "@/lib/admin/guestExports";
import { rowsToXlsx } from "@/lib/admin/exportHelpers";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return new Response("Not authorized", { status: 401 });

  const rows = await getMealCountRows();
  const buffer = await rowsToXlsx(
    ["Reference", "Lead Guest", "Adults", "Children", "Under 2", "Allergies/Dietary Notes"],
    rows,
    "Meal Count"
  );

  return new Response(new Blob([buffer as BlobPart]), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="meal-count.xlsx"',
    },
  });
}
