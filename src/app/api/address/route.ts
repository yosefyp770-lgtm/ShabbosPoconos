import { NextResponse } from "next/server";
import { z } from "zod";
import { getFullAddress, searchAddresses } from "@/lib/addressSearch";
import { clientIp, rateLimit } from "@/lib/rateLimit";

const Body = z.union([
  z.object({ q: z.string().trim().min(4).max(200), session: z.string().min(8).max(64) }),
  z.object({ id: z.string().min(1).max(300), session: z.string().min(8).max(64) }),
]);

// POST, so a guest's home address never appears in a URL or access log.
// Any failure returns an empty answer: guests can always type it by hand.
export async function POST(req: Request) {
  const { ok } = rateLimit(`address:${clientIp(req)}`, { limit: 90, windowMs: 60_000 });
  if (!ok) return NextResponse.json({ suggestions: [] }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ suggestions: [] }, { status: 400 });

  try {
    if ("id" in parsed.data) {
      const address = await getFullAddress(parsed.data.id, parsed.data.session);
      return NextResponse.json({ address });
    }
    return NextResponse.json(await searchAddresses(parsed.data.q, parsed.data.session));
  } catch (err) {
    console.error("Address search unavailable:", err instanceof Error ? err.message : err);
    return NextResponse.json({ suggestions: [], address: null });
  }
}
