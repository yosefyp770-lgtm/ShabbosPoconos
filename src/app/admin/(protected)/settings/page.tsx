import { getSiteSettings } from "@/lib/data/priceTable";
import { updateRoomTypePrice, updateSettings } from "./actions";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl text-navy mb-6">Settings</h1>

      <section className="border border-gold/30 rounded-sm bg-white/50 p-5 mb-6">
        <h2 className="font-display text-lg text-navy mb-4">Room Prices</h2>
        {settings.roomTypeDetails.map((rt) => (
          <form
            key={rt.roomTypeId}
            action={updateRoomTypePrice}
            className="flex items-center gap-3 mb-2"
          >
            <input type="hidden" name="roomTypeId" value={rt.roomTypeId} />
            <span className="flex-1">{rt.name}</span>
            <span className="text-navy/50">$</span>
            <input
              name="price"
              type="number"
              step="0.01"
              defaultValue={(rt.roomPriceCents / 100).toFixed(2)}
              className="input w-28"
            />
            <button className="label text-xs border border-gold px-3 py-2 rounded-sm">Save</button>
          </form>
        ))}
      </section>

      <form action={updateSettings} className="border border-gold/30 rounded-sm bg-white/50 p-5 space-y-4">
        <h2 className="font-display text-lg text-navy mb-2">Meals, Add-ons &amp; Fees</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="label text-[11px] text-navy/60">Adult meal ($)</span>
            <input
              name="adultMeal"
              type="number"
              step="0.01"
              defaultValue={(settings.priceTable.adultMealCents / 100).toFixed(2)}
              className="input"
            />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Child meal ($)</span>
            <input
              name="childMeal"
              type="number"
              step="0.01"
              defaultValue={(settings.priceTable.childMealCents / 100).toFixed(2)}
              className="input"
            />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Crib ($)</span>
            <input
              name="crib"
              type="number"
              step="0.01"
              defaultValue={(settings.priceTable.cribCents / 100).toFixed(2)}
              className="input"
            />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Cot ($)</span>
            <input
              name="cot"
              type="number"
              step="0.01"
              defaultValue={(settings.priceTable.cotCents / 100).toFixed(2)}
              className="input"
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="label text-[11px] text-navy/60">Processing fee (website bookings)</span>
            <select name="taxMode" defaultValue={settings.tax.mode} className="input">
              <option value="none">None</option>
              <option value="percent">Percent</option>
              <option value="flat">Flat</option>
            </select>
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Amount (% or $)</span>
            <input name="taxValue" type="number" step="0.01" defaultValue={settings.tax.value} className="input" />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Label</span>
            <input name="taxLabel" defaultValue={settings.tax.label} className="input" />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="label text-[11px] text-navy/60">Payment mode</span>
            <select name="paymentMode" defaultValue={settings.paymentMode} className="input">
              <option value="full">Full payment</option>
              <option value="deposit">Deposit + balance later</option>
            </select>
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/60">Deposit amount per room ($)</span>
            <input
              name="depositAmount"
              type="number"
              step="0.01"
              defaultValue={(settings.depositAmountCents / 100).toFixed(2)}
              className="input"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="bookingsOpen" defaultChecked={settings.bookingsOpen} />
          Bookings open (unchecked shows the waitlist form instead)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="closeOnShabbos" defaultChecked={settings.closeOnShabbos} />
          Pause new bookings/payments during Shabbos &amp; Yom Tov (New York time)
        </label>

        <button className="label text-sm bg-gold text-navy font-semibold px-8 py-3 rounded-sm">
          Save Settings
        </button>
      </form>
    </div>
  );
}
