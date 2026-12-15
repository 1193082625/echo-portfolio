import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/messages";
import { ossConfigured, uploadArticleAsset } from "@/lib/oss";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!isAdmin(req.headers.get("authorization"))) return NextResponse.json({ ok: false, error: "口令不对" }, { status: 401 });
  if (!ossConfigured()) return NextResponse.json({ ok: false, error: "OSS 尚未配置，请先设置服务器环境变量" }, { status: 503 });
  const data = await req.formData().catch(() => null);
  const file = data?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "请选择图片文件" }, { status: 400 });
  try {
    const asset = await uploadArticleAsset(file);
    return NextResponse.json({ ok: true, ...asset }, { status: 201 });
  } catch (error) {
    const ossError = error as { code?: unknown; status?: unknown; requestId?: unknown; message?: unknown };
    const detail = [ossError.code, ossError.status ? `HTTP ${ossError.status}` : null, ossError.requestId ? `RequestId ${ossError.requestId}` : null]
      .filter(Boolean)
      .join(" · ");
    const message = typeof ossError.message === "string" ? ossError.message : "上传失败";
    console.error("OSS asset upload failed", { code: ossError.code, status: ossError.status, requestId: ossError.requestId });
    return NextResponse.json({ ok: false, error: detail ? `${message}（${detail}）` : message }, { status: 400 });
  }
}
