import { NextRequest, NextResponse } from "next/server";
import { createArticle, listAdminArticles, toArticleListItem } from "@/lib/articles";
import { isAdmin } from "@/lib/messages";

function unauthorized() { return NextResponse.json({ ok: false, error: "口令不对" }, { status: 401 }); }
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAdmin(req.headers.get("authorization"))) return unauthorized();
  return NextResponse.json(
    { ok: true, list: listAdminArticles().map(toArticleListItem) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req.headers.get("authorization"))) return unauthorized();
  const body = await req.json().catch(() => null);
  const result = createArticle(body || {});
  return NextResponse.json(result, { status: result.ok ? 201 : 400 });
}
