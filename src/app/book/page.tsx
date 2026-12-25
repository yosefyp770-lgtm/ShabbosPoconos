import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/priceTable";
import BookingWizard from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Book Your Room",
};

// Prices and availability are admin-editable and must always be current.
export const dynamic = "force-dynamic";

export default async function BookPage() {
  const settings = await getSiteSettings();
  return <BookingWizard settings={settings} />;
}
