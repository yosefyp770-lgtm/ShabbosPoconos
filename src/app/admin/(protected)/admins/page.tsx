import { redirect } from "next/navigation";
import ActionButton from "@/components/admin/ActionButton";
import AddAdminForm from "@/components/admin/AddAdminForm";
import { getAdminUser } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminUserRow } from "@/lib/supabase/types";
import { addAdmin, removeAdmin, sendPasswordLink } from "./actions";

export default async function AdminsPage() {
  const me = await getAdminUser();
  if (me?.role !== "owner") redirect("/admin");

  const db = supabaseAdmin();
  const { data } = await db
    .from("admin_users")
    .select("*")
    .eq("is_active", true)
    .order("created_at")
    .returns<AdminUserRow[]>();
  const admins = await Promise.all(
    (data ?? []).map(async (admin) => {
      const { data: login } = await db.auth.admin.getUserById(admin.id);
      return { ...admin, email: login.user?.email ?? "", lastSignIn: login.user?.last_sign_in_at };
    })
  );
  const link = "label text-[11px] underline underline-offset-4";

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-display text-2xl text-navy">Admin Logins</h1>
      <AddAdminForm action={addAdmin} />
      <ul className="border border-gold/30 rounded-sm bg-white/50 divide-y divide-gold/20">
        {admins.map((admin) => (
          <li
            key={admin.id}
            className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-4 text-sm"
          >
            <div>
              <p className="text-base text-navy">
                {admin.display_name}
                {admin.role === "owner" && <span className="text-navy/60"> (owner)</span>}
              </p>
              <p className="break-all text-navy/70">{admin.email}</p>
              <p className="text-navy/70">
                {admin.lastSignIn
                  ? `Last signed in ${new Date(admin.lastSignIn).toLocaleString("en-US", {
                      timeZone: "America/New_York",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}`
                  : "Hasn't signed in yet"}
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-5">
              <ActionButton
                action={sendPasswordLink}
                fields={{ adminId: admin.id }}
                label="Send password link"
                pendingLabel="Sending…"
                doneMessage="Sent."
                className={`${link} text-gold-dark`}
              />
              {admin.role !== "owner" && (
                <ActionButton
                  action={removeAdmin}
                  fields={{ adminId: admin.id }}
                  label="Remove"
                  pendingLabel="Removing…"
                  doneMessage="Removed."
                  confirmMessage={`Remove ${admin.display_name}'s login? They'll be locked out right away. You can add them again later.`}
                  className={`${link} text-red-700`}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
