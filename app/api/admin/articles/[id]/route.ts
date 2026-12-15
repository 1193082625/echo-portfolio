import { NextRequest, NextResponse } from "next/server";
import { getAdminArticle, handleArticle, updateArticle } from "@/lib/articles";
import { isAdmin } from "@/lib/messages";

function unauthorized() { return NextResponse.json({ ok: false, error: "口令不对" }, { status: 401 }); }
function articleId(value: string): number | null { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req.headers.get("authorization"))) return unauthorized();
  const id = articleId((await params).id);
  const article = id ? getAdminArticle(id) : null;
  return article ? NextResponse.json({ ok: true, article }) : NextResponse.json({ ok: false, error: "没有这篇文章" }, { status: 404 });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req.headers.get("authorization"))) return unauthorized();
  const id = articleId((await params).id);
  if (!id) return NextResponse.json({ ok: false, error: "文章编号无效" }, { status: 400 });
  const body = await req.json().catch(() => null);
  const result = updateArticle(id, body || {});
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req.headers.get("authorization"))) return unauthorized();
  const id = articleId((await params).id);
  if (!id) return NextResponse.json({ ok: false, error: "文章编号无效" }, { status: 400 });
  const body = await req.json().catch(() => null) as { action?: unknown } | null;
  const result = handleArticle(id, body?.action);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
