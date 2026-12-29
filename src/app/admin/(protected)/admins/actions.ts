"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminUser, logAdminAction } from "@/lib/admin/auth";
import { createPasswordLink, emailPasswordLink } from "@/lib/admin/passwordLink";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { AdminUserRow } from "@/lib/supabase/types";

export interface AddAdminState {
  ok: boolean;
  message: string;
}

const newAdmin = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
});

async function requireOwner() {
  const admin = await getAdminUser();
  if (admin?.role !== "owner") throw new Error("Not authorized");
  return admin;
}

async function findAdmin(id: string): Promise<AdminUserRow | null> {
  const { data } = await supabaseAdmin().from("admin_users").select("*").eq("id", id).maybeSingle();
  return data as AdminUserRow | null;
}

export async function addAdmin(_: AddAdminState | null, formData: FormData): Promise<AddAdminState> {
  const owner = await requireOwner();
  const parsed = newAdmin.safeParse({ name: formData.get("name"), email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: "Enter a name and a valid email address." };
  const { name, email } = parsed.data;
  const db = supabaseAdmin();

  const { error: createError } = await db.auth.admin.createUser({ email, email_confirm: true });
  // Someone who was removed before still has a login underneath.
  if (createError && createError.code !== "email_exists") {
    console.error("Could not create admin login", createError.message);
    return { ok: false, message: "The login couldn't be created. Please try again." };
  }

  try {
    const link = await createPasswordLink(email);
    if ((await findAdmin(link.userId))?.is_active) {
      return { ok: false, message: `${email} already has a login.` };
    }
    const { error } = await db
      .from("admin_users")
      .upsert({ id: link.userId, display_name: name, role: "organizer", is_active: true });
    if (error) throw new Error(error.message);
    await logAdminAction(owner.id, "add_admin", "admin_user", link.userId, { email });
    revalidatePath("/admin/admins");

    try {
      await emailPasswordLink(email, name, link.url);
    } catch (e) {
      console.error("Admin password email failed", e);
      return {
        ok: false,
        message: "The login was added, but the email didn't go out. Press “Send password link” next to the name.",
      };
    }
  } catch (e) {
    console.error("Could not add admin", e);
    return { ok: false, message: "The login couldn't be added. Please try again." };
  }
  return { ok: true, message: `Done. ${email} was sent a link to choose a password.` };
}

export async function sendPasswordLink(formData: FormData) {
  const owner = await requireOwner();
  const id = String(formData.get("adminId"));
  const target = await findAdmin(id);
  if (!target?.is_active) throw new Error("Admin not found");

  const { data, error } = await supabaseAdmin().auth.admin.getUserById(id);
  if (error || !data.user.email) throw new Error("Admin has no email");
  const link = await createPasswordLink(data.user.email);
  await emailPasswordLink(data.user.email, target.display_name, link.url);
  await logAdminAction(owner.id, "send_password_link", "admin_user", id);
}

export async function removeAdmin(formData: FormData) {
  const owner = await requireOwner();
  const id = String(formData.get("adminId"));
  const target = await findAdmin(id);
  if (!target || target.role === "owner") throw new Error("This login can't be removed");

  const { error } = await supabaseAdmin()
    .from("admin_users")
    .update({ is_active: false })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logAdminAction(owner.id, "remove_admin", "admin_user", id);
  revalidatePath("/admin/admins");
}
