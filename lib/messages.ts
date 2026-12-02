import "server-only";

/* ============================================================
   留言数据层 — 从原 server/server.js 迁移
   数据文件与口令文件路径保持不变，线上数据零迁移：
     server/data/messages.json
     server/data/admin-token.txt
   逻辑（限流 / 蜜罐 / 脱敏 / 原子写 / 审核动作）逐条等价移植。
   ============================================================ */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const configuredDataDir = process.env.ECHO_SITE_DATA_DIR;

const DATA_DIR = configuredDataDir
  ? path.resolve(configuredDataDir)
  : path.join(process.cwd(), "server", "data");

const DATA_FILE = path.join(DATA_DIR, "messages.json");
const TOKEN_FILE = path.join(DATA_DIR, "admin-token.txt");

export interface Message {
  id: number;
  name: string;
  email: string;
  text: string;
  ip: string;
  status: "pending" | "published" | "rejected";
  reply: string;
  createdAt: string;
  handledAt: string | null;
  repliedAt?: string | null;
}

interface Db {
  nextId: number;
  messages: Message[];
}

/* ---------- 管理口令：环境变量优先，否则首次启动生成 ---------- */
export function ensureAdminToken(): string {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(TOKEN_FILE)) return fs.readFileSync(TOKEN_FILE, "utf8").trim();
  const token = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(TOKEN_FILE, token);
  console.log("\n  ✳ 管理口令已生成（打开后台 /admin 时填这个）：\n\n    " + token + "\n");
  return token;
}

export function isAdmin(authHeader: string | null): boolean {
  if (!authHeader) return false;
  return authHeader === "Bearer " + ensureAdminToken();
}

/* ---------- 存储：JSON 文件 + 原子写 ---------- */
let db: Db = { nextId: 1, messages: [] };

function loadDb(): void {
  try {
    db = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as Db;
    if (!Array.isArray(db.messages)) db = { nextId: 1, messages: [] };
  } catch {
    /* 首次运行没有文件，用空库 */
  }
}
loadDb();

function saveDb(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

/* ---------- 简单限速：同一 IP 10 分钟内最多 3 条 ---------- */
const rateMap = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (rateMap.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (list.length >= 3) {
    rateMap.set(ip, list);
    return true;
  }
  list.push(now);
  rateMap.set(ip, list);
  return false;
}

/* ---------- 工具 ---------- */
function clean(s: unknown, max: number): string {
  return String(s == null ? "" : s).trim().slice(0, max);
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} 天前`;
  const dt = new Date(iso);
  return `${dt.getFullYear()}·${String(dt.getMonth() + 1).padStart(2, "0")}·${String(dt.getDate()).padStart(2, "0")}`;
}

export interface PublicMessage {
  id: number;
  name: string;
  text: string;
  createdAt: string;
  ago: string;
  reply: string;
  repliedAt: string | null;
}

function publicView(m: Message): PublicMessage {
  return {
    id: m.id,
    name: m.name,
    text: m.text,
    createdAt: m.createdAt,
    ago: timeAgo(m.createdAt),
    reply: m.reply || "",
    repliedAt: m.repliedAt || null,
  };
}

/* ---------- 访客留言 ---------- */
export function submitMessage(
  body: Record<string, unknown> | null,
  ip: string
): { ok: boolean; id?: number; error?: string } {
  if (!body) return { ok: false, error: "请求格式有误" };

  // 蜜罐字段：正常访客看不到，机器人会填 —— 直接假装成功
  if (clean(body.website, 200)) return { ok: true };
  if (rateLimited(ip)) return { ok: false, error: "留言太频繁啦，稍后再试试" };

  const name = clean(body.name, 40) || "一位访客";
  const email = clean(body.email, 120);
  const text = clean(body.text, 1000);
  if (!text) return { ok: false, error: "留言内容不能为空" };

  const msg: Message = {
    id: db.nextId++,
    name,
    email,
    text,
    ip,
    status: "pending",
    reply: "",
    createdAt: new Date().toISOString(),
    handledAt: null,
  };
  db.messages.push(msg);
  saveDb();
  return { ok: true, id: msg.id };
}

/* ---------- 公开留言墙 ---------- */
export function listPublic(): PublicMessage[] {
  return db.messages
    .filter((m) => m.status === "published")
    .sort((a, b) => new Date(b.handledAt || b.createdAt).getTime() - new Date(a.handledAt || a.createdAt).getTime())
    .slice(0, 30)
    .map(publicView);
}

/* ---------- 后台：全部留言 ---------- */
export interface AdminMessage extends PublicMessage {
  email: string;
  status: Message["status"];
  createdAtRaw: string;
  handledAt: string | null;
}

export function listAdmin(): AdminMessage[] {
  return db.messages
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((m) =>
      Object.assign(publicView(m), {
        email: m.email,
        status: m.status,
        createdAtRaw: m.createdAt,
        handledAt: m.handledAt,
      })
    );
}

/* ---------- 后台：审核动作 ---------- */
export function handleMessage(
  id: number,
  body: Record<string, unknown> | null
): { ok: boolean; error?: string } {
  if (!body) return { ok: false, error: "请求格式有误" };
  const msg = db.messages.find((x) => x.id === id);
  if (!msg) return { ok: false, error: "没有这条留言" };

  const action = body.action;
  if (action === "publish") {
    msg.status = "published";
    if (body.reply != null) msg.reply = clean(body.reply, 500);
    msg.handledAt = new Date().toISOString();
  } else if (action === "reply") {
    msg.reply = clean(body.reply, 500);
    msg.repliedAt = new Date().toISOString();
  } else if (action === "unpublish") {
    msg.status = "pending";
    msg.handledAt = new Date().toISOString();
  } else if (action === "reject") {
    msg.status = "rejected";
    msg.handledAt = new Date().toISOString();
  } else if (action === "delete") {
    db.messages = db.messages.filter((x) => x.id !== id);
  } else {
    return { ok: false, error: "未知操作：" + String(action) };
  }
  saveDb();
  return { ok: true };
}

export function clientIp(forwardedFor: string | null, remote: string | null): string {
  return (forwardedFor || "").split(",")[0].trim() || remote || "?";
}
