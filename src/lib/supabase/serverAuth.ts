import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Auth-aware server client (anon key + the visitor's cookies).
 * Used only to check "who is logged in" for the admin panel.
 * Reads/writes of guest data still go through supabaseAdmin() after that
 * check passes, so RLS is never relied on to protect admin data.
 */
export async function supabaseServerAuth() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // called from a Server Component render; middleware refreshes instead
          }
        },
      },
    }
  );
}
