import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { fromAddress, isResendConfigured, resendClient } from "@/lib/email/resend";
import { adminPasswordEmail } from "@/lib/email/templates";
import { EVENT } from "@/lib/config";

/** Makes a single-use link for choosing a password. Supabase sends nothing itself. */
export async function createPasswordLink(email: string) {
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({
    type: "recovery",
    email,
  });
  if (error || !data.user) throw new Error(error?.message ?? "No link was created.");
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://shabbospoconos.com";
  // After the # so the token never reaches server logs.
  const url = `${site}/admin/set-password#${data.properties.hashed_token}`;
  return { userId: data.user.id, url };
}

export async function emailPasswordLink(email: string, name: string, url: string) {
  if (!isResendConfigured()) throw new Error("Email is not set up.");
  const message = adminPasswordEmail(name, url);
  const { error } = await resendClient().emails.send({
    from: fromAddress(),
    to: email,
    replyTo: EVENT.email,
    subject: message.subject,
    html: message.html,
  });
  if (error) throw new Error(error.message);
}
