import { NextRequest, NextResponse } from "next/server";
import { handleMessage, isAdmin } from "@/lib/messages";

export const runtime = "nodejs";

/* POST /api/admin/messages/:id — 审核 / 回信 / 删除（需口令） */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin(req.headers.get("authorization"))) {
    return NextResponse.json({ ok: false, error: "口令不对" }, { status: 401 });
  }
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ ok: false, error: "没有这条留言" }, { status: 404 });
  }
  let body: Record<string, unknown> | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  const result = handleMessage(Number(id), body);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
