import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl text-navy mb-3">Admin Not Available</h1>
        <p className="text-navy/70 text-sm">
          Connect Supabase (see README) to enable the admin panel.
        </p>
      </div>
    );
  }

  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-cream">
      <AdminNav displayName={admin.display_name} isOwner={admin.role === "owner"} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">{children}</div>
    </div>
  );
}
