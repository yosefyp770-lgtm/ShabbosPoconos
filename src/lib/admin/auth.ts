import "server-only";
import { supabaseServerAuth } from "@/lib/supabase/serverAuth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminUserRow } from "@/lib/supabase/types";

/** Returns the logged-in admin's profile, or null if not an admin. */
export async function getAdminUser(): Promise<AdminUserRow | null> {
  const auth = await supabaseServerAuth();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) return null;

  const db = supabaseAdmin();
  const { data } = await db
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle()
    .returns<AdminUserRow[]>();

  return (data as unknown as AdminUserRow) ?? null;
}

export async function logAdminAction(
  adminUserId: string | null,
  action: string,
  entityType: string,
  entityId?: string | null,
  details?: Record<string, unknown>
) {
  const db = supabaseAdmin();
  await db.from("audit_log").insert({
    admin_user_id: adminUserId,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    details: details ?? null,
  });
}
