import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const WaitlistSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(7).max(40),
  partySize: z.union([z.string(), z.number()]).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export async function POST(req: Request) {
  const { ok } = rateLimit(`waitlist:${clientIp(req)}`, { limit: 5, windowMs: 60_000 });
  if (!ok) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = WaitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    // No database connected yet — accept the submission so the UI still works in local dev.
    return NextResponse.json({ ok: true });
  }

  const db = supabaseAdmin();
  const { fullName, email, phone, partySize, notes } = parsed.data;
  const { error } = await db.from("waitlist").insert({
    full_name: fullName,
    email,
    phone,
    party_size: partySize ? Number(partySize) : null,
    notes: notes || null,
  });

  if (error) {
    return NextResponse.json({ error: "Could not save your request. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
