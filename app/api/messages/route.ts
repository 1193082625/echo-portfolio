import { NextRequest, NextResponse } from "next/server";
import { clientIp, submitMessage } from "@/lib/messages";

export const runtime = "nodejs";

/* POST /api/messages — 访客留言（进入待审） */
export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"));
  let body: Record<string, unknown> | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  const result = submitMessage(body, ip);
  return NextResponse.json(
    { ok: result.ok, ...(result.id != null ? { id: result.id } : {}), ...(result.error ? { error: result.error } : {}) },
    { status: result.ok ? 200 : 400, headers: { "Cache-Control": "no-store" } }
  );
}
