import { supabaseAdmin } from "@/lib/supabase/admin";
import type { WaitlistRow } from "@/lib/supabase/types";

export default async function AdminWaitlistPage() {
  const db = supabaseAdmin();
  const { data } = await db
    .from("waitlist")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<WaitlistRow[]>();

  return (
    <div>
      <h1 className="font-display text-2xl text-navy mb-6">Waitlist</h1>
      <div className="overflow-x-auto border border-gold/30 rounded-sm bg-white/50">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left label text-[11px] text-navy/50 border-b border-gold/20">
              <th className="p-3">Date</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Party Size</th>
              <th className="p-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((w) => (
              <tr key={w.id} className="border-b border-gold/10">
                <td className="p-3">{new Date(w.created_at).toLocaleDateString()}</td>
                <td className="p-3">{w.full_name}</td>
                <td className="p-3">{w.email}</td>
                <td className="p-3">{w.phone}</td>
                <td className="p-3">{w.party_size ?? ""}</td>
                <td className="p-3">{w.notes}</td>
              </tr>
            ))}
            {(data ?? []).length === 0 && (
              <tr>
                <td className="p-3 text-navy/50" colSpan={6}>
                  No one has joined the waitlist yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
