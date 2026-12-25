import { getSiteSettings } from "@/lib/data/priceTable";
import ManualBookingForm from "./ManualBookingForm";

export default async function NewBookingPage() {
  const settings = await getSiteSettings();
  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">New Booking</h1>
      <ManualBookingForm settings={settings} />
    </div>
  );
}
