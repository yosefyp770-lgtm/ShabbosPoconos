"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatCents } from "@/lib/booking/pricing";
import type { BookingSpreadsheetRow } from "@/lib/admin/bookingsSpreadsheet";

const ALL_COLUMNS: { key: keyof BookingSpreadsheetRow; label: string }[] = [
  { key: "reference", label: "Reference" },
  { key: "dateBooked", label: "Date Booked" },
  { key: "source", label: "Source" },
  { key: "status", label: "Status" },
  { key: "leadName", label: "Lead Guest" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "address", label: "Address" },
  { key: "roomType", label: "Room Type" },
  { key: "roomNumber", label: "Room #" },
  { key: "adults", label: "Adults" },
  { key: "children", label: "Children" },
  { key: "under2", label: "Under 2" },
  { key: "guestNames", label: "Guest Names" },
  { key: "childAges", label: "Child Ages" },
  { key: "cribs", label: "Cribs" },
  { key: "cots", label: "Cots" },
  { key: "connecting", label: "Connecting Room" },
  { key: "allergies", label: "Allergies/Dietary" },
  { key: "seatingRequests", label: "Seating Requests" },
  { key: "accessibility", label: "Accessibility" },
  { key: "guestNotes", label: "Guest Notes" },
  { key: "privateNotes", label: "Private Notes" },
  { key: "bookingTotalCents", label: "Booking Total" },
  { key: "paidCents", label: "Paid" },
  { key: "balanceDueCents", label: "Balance Due" },
  { key: "paymentMethods", label: "Payment Method" },
];

const DEFAULT_VISIBLE = new Set<keyof BookingSpreadsheetRow>([
  "reference",
  "status",
  "leadName",
  "phone",
  "roomType",
  "roomNumber",
  "adults",
  "children",
  "under2",
  "connecting",
  "bookingTotalCents",
  "paidCents",
  "balanceDueCents",
]);

const MONEY_COLUMNS = new Set(["bookingTotalCents", "paidCents", "balanceDueCents"]);

export default function BookingsTable({ rows }: { rows: BookingSpreadsheetRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [visible, setVisible] = useState(DEFAULT_VISIBLE);
  const [sortKey, setSortKey] = useState<keyof BookingSpreadsheetRow>("dateBooked");
  const [sortDesc, setSortDesc] = useState(true);
  const [exporting, setExporting] = useState(false);

  const filtered = useMemo(() => {
    let result = rows;
    if (statusFilter !== "all") {
      result = result.filter((r) => r.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.reference.toLowerCase().includes(q) ||
          r.leadName.toLowerCase().includes(q) ||
          r.phone.includes(q) ||
          r.email.toLowerCase().includes(q)
      );
    }
    return [...result].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDesc ? -cmp : cmp;
    });
  }, [rows, search, statusFilter, sortKey, sortDesc]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (acc, r) => {
          if (r.isFirstRoomOfBooking) {
            acc.total += r.bookingTotalCents;
            acc.paid += r.paidCents;
            acc.balance += r.balanceDueCents;
          }
          acc.adults += r.adults;
          acc.children += r.children;
          acc.under2 += r.under2;
          return acc;
        },
        { total: 0, paid: 0, balance: 0, adults: 0, children: 0, under2: 0 }
      ),
    [filtered]
  );

  function toggleColumn(key: keyof BookingSpreadsheetRow) {
    setVisible((v) => {
      const next = new Set(v);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function handleExport(format: "xlsx" | "csv", scope: "filtered" | "all") {
    setExporting(true);
    const ids = scope === "filtered" ? filtered.map((r) => r.bookingRoomId) : "all";
    const res = await fetch(`/api/admin/bookings/export?format=${format}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingRoomIds: ids }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  }

  const columns = ALL_COLUMNS.filter((c) => visible.has(c.key));

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <input
          placeholder="Search name, reference, phone, email…"
          className="input max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending_payment">Pending Payment</option>
          <option value="paid">Paid</option>
          <option value="partially_paid">Partially Paid</option>
          <option value="flagged">Flagged</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <details className="relative">
          <summary className="label text-xs border border-gold px-3 py-2 rounded-sm cursor-pointer list-none">
            Columns
          </summary>
          <div className="absolute z-20 bg-white border border-gold/30 rounded-sm p-3 mt-1 max-h-72 overflow-y-auto w-56 shadow-lg">
            {ALL_COLUMNS.map((c) => (
              <label key={c.key} className="flex items-center gap-2 text-sm py-0.5">
                <input
                  type="checkbox"
                  checked={visible.has(c.key)}
                  onChange={() => toggleColumn(c.key)}
                />
                {c.label}
              </label>
            ))}
          </div>
        </details>

        <div className="flex gap-2 ml-auto">
          <button
            disabled={exporting}
            onClick={() => handleExport("xlsx", "filtered")}
            className="label text-xs border border-gold px-3 py-2 rounded-sm hover:bg-gold/10"
          >
            Export Filtered (.xlsx)
          </button>
          <button
            disabled={exporting}
            onClick={() => handleExport("csv", "all")}
            className="label text-xs border border-gold px-3 py-2 rounded-sm hover:bg-gold/10"
          >
            Export All (.csv)
          </button>
        </div>
      </div>

      <div className="overflow-auto border border-gold/30 rounded-sm bg-white/50 max-h-[70vh]">
        <table className="text-sm min-w-max">
          <thead className="sticky top-0 bg-cream z-10">
            <tr className="text-left label text-[11px] text-navy/50 border-b border-gold/20">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`p-3 cursor-pointer whitespace-nowrap ${
                    c.key === "leadName" ? "sticky left-0 bg-cream" : ""
                  }`}
                  onClick={() => {
                    if (sortKey === c.key) setSortDesc((d) => !d);
                    else {
                      setSortKey(c.key);
                      setSortDesc(false);
                    }
                  }}
                >
                  {c.label} {sortKey === c.key ? (sortDesc ? "↓" : "↑") : ""}
                </th>
              ))}
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.bookingRoomId} className="border-b border-gold/10">
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`p-3 whitespace-nowrap ${
                      c.key === "leadName" ? "sticky left-0 bg-white" : ""
                    }`}
                  >
                    {MONEY_COLUMNS.has(c.key)
                      ? formatCents(Number(row[c.key]))
                      : String(row[c.key] ?? "")}
                  </td>
                ))}
                <td className="p-3">
                  <Link
                    href={`/admin/bookings/${row.bookingId}`}
                    className="label text-[11px] text-gold-dark underline underline-offset-4"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="sticky bottom-0 bg-cream border-t border-gold/30 font-semibold">
            <tr>
              {columns.map((c) => {
                let value = "";
                if (c.key === "bookingTotalCents") value = formatCents(totals.total);
                else if (c.key === "paidCents") value = formatCents(totals.paid);
                else if (c.key === "balanceDueCents") value = formatCents(totals.balance);
                else if (c.key === "adults") value = String(totals.adults);
                else if (c.key === "children") value = String(totals.children);
                else if (c.key === "under2") value = String(totals.under2);
                else if (c.key === "leadName") value = `${filtered.length} rows`;
                return (
                  <td key={c.key} className="p-3 whitespace-nowrap">
                    {value}
                  </td>
                );
              })}
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
