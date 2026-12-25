"use client";

import { useState } from "react";

export default function WaitlistForm() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", partySize: "", notes: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="mx-auto max-w-xl px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-navy mb-3">You&apos;re on the list</h1>
        <p className="text-navy/70">
          We&apos;ll reach out as soon as a spot opens up. Thank you for your
          patience!
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-16">
      <h1 className="font-display text-2xl sm:text-3xl text-navy mb-2">
        Booking Is Currently Closed
      </h1>
      <p className="text-navy/60 text-sm mb-8">
        Join the waitlist and we&apos;ll let you know the moment a room opens up.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          placeholder="Full name"
          className="input"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
        />
        <input
          required
          type="email"
          placeholder="Email"
          className="input"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          type="tel"
          placeholder="Phone"
          className="input"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          type="number"
          placeholder="Party size (optional)"
          className="input"
          value={form.partySize}
          onChange={(e) => setForm({ ...form, partySize: e.target.value })}
        />
        <textarea
          placeholder="Notes (optional)"
          className="input min-h-20"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        {status === "error" && (
          <p className="text-sm text-red-700">
            Something went wrong. Please try again, or email us directly.
          </p>
        )}
        <button
          type="submit"
          disabled={status === "submitting"}
          className="label text-sm bg-gold text-navy font-semibold px-10 py-4 rounded-sm hover:bg-gold-soft transition-colors min-h-11 w-full disabled:opacity-50"
        >
          {status === "submitting" ? "Submitting…" : "Join the Waitlist"}
        </button>
      </form>
    </div>
  );
}
