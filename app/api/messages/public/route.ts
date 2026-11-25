import { NextResponse } from "next/server";
import { listPublic } from "@/lib/messages";

export const runtime = "nodejs";

/* GET /api/messages/public — 已上墙留言 + Echo 回信 */
export function GET() {
  return NextResponse.json(
    { ok: true, list: listPublic() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
