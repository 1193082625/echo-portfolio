import { NextRequest, NextResponse } from "next/server";
import { isAdmin, listAdmin } from "@/lib/messages";

export const runtime = "nodejs";

/* GET /api/admin/messages — 全部留言（需口令） */
export function GET(req: NextRequest) {
  if (!isAdmin(req.headers.get("authorization"))) {
    return NextResponse.json({ ok: false, error: "口令不对" }, { status: 401 });
  }
  return NextResponse.json(
    { ok: true, list: listAdmin() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
