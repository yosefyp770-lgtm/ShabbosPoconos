"use client";

import { useActionState } from "react";

interface State {
  ok: boolean;
  message: string;
}

export default function AddAdminForm({
  action,
}: {
  action: (state: State | null, formData: FormData) => Promise<State>;
}) {
  const [state, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className="border border-gold/30 rounded-sm bg-white/50 p-5">
      <h2 className="font-display text-lg text-navy">Add a login</h2>
      <p className="mt-1 mb-4 text-sm text-navy/70">
        They&apos;ll get an email with a link to choose their own password. They can do everything
        in the admin panel, including refunds, except manage logins.
      </p>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="label text-[11px] text-navy/60">Name</span>
          <input name="name" required maxLength={80} autoComplete="off" className="input" />
        </label>
        <label className="block">
          <span className="label text-[11px] text-navy/60">Email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="off" className="input" />
        </label>
        <button type="submit" disabled={pending} className="btn-gold disabled:opacity-50">
          {pending ? "Adding…" : "Add login"}
        </button>
      </div>
      <p
        role="status"
        className={`mt-3 text-sm empty:hidden ${state?.ok ? "text-green-800" : "text-red-700"}`}
      >
        {state?.message}
      </p>
    </form>
  );
}
