"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EVENT } from "@/lib/config";
import { supabaseBrowser } from "@/lib/supabase/browserClient";

const MIN_LENGTH = 10;

export default function SetPasswordPage() {
  const router = useRouter();
  // The link works once, so a second try after a rejected password must not reuse it.
  const verified = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`);
    if (password !== form.get("again")) return setError("The two passwords don't match.");

    setSaving(true);
    setError(null);
    const { auth } = supabaseBrowser();
    if (!verified.current) {
      const { error } = await auth.verifyOtp({
        token_hash: window.location.hash.slice(1),
        type: "recovery",
      });
      if (error) {
        setError("This link has expired or was already used. Ask the site owner to send a new one.");
        return setSaving(false);
      }
      verified.current = true;
    }
    const { error } = await auth.updateUser({ password });
    if (error) {
      setError(`That password wasn't accepted: ${error.message}`);
      return setSaving(false);
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm border border-gold/30 rounded-sm bg-white/60 p-8">
        <h1 className="font-display text-2xl text-navy text-center mb-1">Choose a Password</h1>
        <p className="text-center text-xs text-navy/70 mb-6">{EVENT.name} admin panel</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="label text-[11px] text-navy/70">New password</span>
            <input name="password" type="password" required autoComplete="new-password" className="input" />
          </label>
          <label className="block">
            <span className="label text-[11px] text-navy/70">Type it again</span>
            <input name="again" type="password" required autoComplete="new-password" className="input" />
          </label>
          <p className="text-xs text-navy/70">At least {MIN_LENGTH} characters.</p>
          <p role="alert" className="text-sm text-red-700 empty:hidden">
            {error}
          </p>
          <button type="submit" disabled={saving} className="btn-gold w-full disabled:opacity-50">
            {saving ? "Saving…" : "Save and sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
