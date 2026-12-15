import "server-only";

import crypto from "node:crypto";
import OSS from "ali-oss";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_FILE_SIZE = 12 * 1024 * 1024;

function config() {
  // 使用站点专用前缀，避免开发机或服务器中其他项目的 OSS_* 变量意外覆盖文章媒体配置。
  const region = process.env.ECHO_SITE_OSS_REGION;
  const bucket = process.env.ECHO_SITE_OSS_BUCKET;
  const accessKeyId = process.env.ECHO_SITE_OSS_ACCESS_KEY_ID;
  const accessKeySecret = process.env.ECHO_SITE_OSS_ACCESS_KEY_SECRET;
  if (!region || !bucket || !accessKeyId || !accessKeySecret) return null;
  return { region, bucket, accessKeyId, accessKeySecret };
}

export function ossConfigured(): boolean { return config() !== null; }

function publicUrl(bucket: string, region: string, key: string): string {
  const base = process.env.ECHO_SITE_OSS_PUBLIC_BASE_URL?.trim().replace(/\/+$/, "");
  if (base) return `${base}/${key}`;
  return `https://${bucket}.${region}.aliyuncs.com/${key}`;
}

export async function uploadArticleAsset(file: File): Promise<{ url: string; key: string }> {
  const options = config();
  if (!options) throw new Error("OSS 尚未配置，请在服务器环境变量中设置 ECHO_SITE_OSS_BUCKET、ECHO_SITE_OSS_REGION、ECHO_SITE_OSS_ACCESS_KEY_ID 和 ECHO_SITE_OSS_ACCESS_KEY_SECRET");
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) throw new Error("仅支持 JPG、PNG、WebP 和 GIF 图片");
  if (!file.size) throw new Error("请选择要上传的图片");
  if (file.size > MAX_FILE_SIZE) throw new Error("图片不能超过 12MB");

  const now = new Date();
  const key = `articles/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extension}`;
  const client = new OSS({ ...options, secure: true });
  await client.put(key, Buffer.from(await file.arrayBuffer()), { headers: { "Content-Type": file.type } });
  return { key, url: publicUrl(options.bucket, options.region, key) };
}
