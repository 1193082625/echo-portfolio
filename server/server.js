/* ============================================================
   Echo Site — 留言服务（零依赖，单文件）
   ------------------------------------------------------------
   同时做两件事：
   1. 托管站点静态文件（server/ 的上级目录）
   2. 提供留言 API：
        POST /api/messages            访客留言（进入待审）
        GET  /api/messages/public     已上墙的留言 + Echo 回信
        GET  /api/admin/messages      全部留言（需口令）
        POST /api/admin/messages/:id  审核 / 回信 / 删除（需口令）

   启动：  node server/server.js          （默认 8787 端口）
   口令：  首次启动自动生成，打印在控制台，
           同时写入 server/data/admin-token.txt
   ============================================================ */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 8787;
const ROOT = path.resolve(__dirname, "..");          // 站点根（index.html 所在目录）
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "messages.json");
const TOKEN_FILE = path.join(DATA_DIR, "admin-token.txt");

/* ---------- 管理口令：环境变量优先，否则首次启动生成 ---------- */
function ensureAdminToken() {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(TOKEN_FILE)) return fs.readFileSync(TOKEN_FILE, "utf8").trim();
  const token = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(TOKEN_FILE, token);
  console.log("\n  ✳ 管理口令已生成（打开后台 admin.html 时填这个）：\n\n    " + token + "\n");
  return token;
}
const ADMIN_TOKEN = ensureAdminToken();

/* ---------- 存储：JSON 文件 + 原子写 ---------- */
let db = { nextId: 1, messages: [] };

function loadDb() {
  try {
    db = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (e) {
    /* 首次运行没有文件，用空库 */
  }
}
function saveDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DATA_FILE); // 先写临时文件再改名，避免写一半损坏数据
}
loadDb();

/* ---------- 简单限速：同一 IP 10 分钟内最多 3 条，防止脚本刷屏 ---------- */
const rateMap = new Map(); // ip -> [timestamp, ...]
function rateLimited(ip) {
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
function clean(s, max) {
  return String(s == null ? "" : s).trim().slice(0, max);
}
function timeAgo(iso) {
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

/* 对外输出的留言：脱掉邮箱和 IP，只留该公开的字段 */
function publicView(m) {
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

/* ---------- HTTP 基础 ---------- */
function send(res, code, data, headers) {
  const body = data === null ? "" : JSON.stringify(data);
  res.writeHead(code, Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  }, headers || {}));
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 32 * 1024) { reject(new Error("too large")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { resolve(null); }
    });
    req.on("error", reject);
  });
}
function isAdmin(req) {
  const h = req.headers["authorization"] || "";
  return h === "Bearer " + ADMIN_TOKEN;
}

/* ---------- API 路由 ---------- */
async function handleApi(req, res, url) {
  const p = url.pathname;
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
             req.socket.remoteAddress || "?";

  /* 访客留言 */
  if (p === "/api/messages" && req.method === "POST") {
    const body = await readBody(req);
    if (!body) return send(res, 400, { ok: false, error: "请求格式有误" });

    // 蜜罐字段：正常访客看不到，机器人会填 —— 直接假装成功
    if (clean(body.website, 200)) return send(res, 200, { ok: true });
    if (rateLimited(ip)) return send(res, 429, { ok: false, error: "留言太频繁啦，稍后再试试" });

    const name = clean(body.name, 40) || "一位访客";
    const email = clean(body.email, 120);
    const text = clean(body.text, 1000);
    if (!text) return send(res, 400, { ok: false, error: "留言内容不能为空" });

    const msg = {
      id: db.nextId++,
      name, email, text,
      ip,
      status: "pending",           // pending → published / rejected
      reply: "",
      createdAt: new Date().toISOString(),
      handledAt: null,
    };
    db.messages.push(msg);
    saveDb();
    return send(res, 200, { ok: true, id: msg.id });
  }

  /* 公开留言墙 */
  if (p === "/api/messages/public" && req.method === "GET") {
    const list = db.messages
      .filter((m) => m.status === "published")
      .sort((a, b) => new Date(b.handledAt || b.createdAt) - new Date(a.handledAt || a.createdAt))
      .slice(0, 30)
      .map(publicView);
    return send(res, 200, { ok: true, list });
  }

  /* ---------- 以下需要口令 ---------- */

  if (p === "/api/admin/messages" && req.method === "GET") {
    if (!isAdmin(req)) return send(res, 401, { ok: false, error: "口令不对" });
    const list = db.messages
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((m) => Object.assign(publicView(m), {
        email: m.email, status: m.status,
        createdAtRaw: m.createdAt, handledAt: m.handledAt,
      }));
    return send(res, 200, { ok: true, list });
  }

  let m;
  if ((m = p.match(/^\/api\/admin\/messages\/(\d+)$/)) && req.method === "POST") {
    if (!isAdmin(req)) return send(res, 401, { ok: false, error: "口令不对" });
    const body = await readBody(req);
    if (!body) return send(res, 400, { ok: false, error: "请求格式有误" });

    const msg = db.messages.find((x) => x.id === Number(m[1]));
    if (!msg) return send(res, 404, { ok: false, error: "没有这条留言" });

    const action = body.action;
    if (action === "publish") {
      msg.status = "published";
      if (body.reply != null) msg.reply = clean(body.reply, 500);
      msg.handledAt = new Date().toISOString();
    } else if (action === "reply") {
      msg.reply = clean(body.reply, 500);
      msg.repliedAt = new Date().toISOString();
    } else if (action === "unpublish") {
      // 从墙上取下 = 回到待审，方便改回信后重新上墙
      msg.status = "pending";
      msg.handledAt = new Date().toISOString();
    } else if (action === "reject") {
      msg.status = "rejected";
      msg.handledAt = new Date().toISOString();
    } else if (action === "delete") {
      db.messages = db.messages.filter((x) => x.id !== msg.id);
    } else {
      return send(res, 400, { ok: false, error: "未知操作：" + action });
    }
    saveDb();
    return send(res, 200, { ok: true });
  }

  send(res, 404, { ok: false, error: "接口不存在" });
}

/* ---------- 静态文件 ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8",
};

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === "/") p = "/index.html";
  // server/ 目录（后端源码、数据文件、口令）绝不对外提供
  if (p === "/server" || p.startsWith("/server/")) return send(res, 403, { ok: false, error: "forbidden" });
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) return send(res, 403, { ok: false, error: "forbidden" });
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, { ok: false, error: "not found" });
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "public, max-age=300",
    });
    res.end(buf);
  });
}

/* ---------- 起服务 ---------- */
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "OPTIONS") return send(res, 204, null);
  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch(() => send(res, 500, { ok: false, error: "服务器开小差了" }));
    return;
  }
  serveStatic(req, res, url);
});

server.listen(PORT, () => {
  console.log(`  ✳ Echo 留言服务已启动  http://localhost:${PORT}`);
  console.log(`    站点根目录：${ROOT}`);
  console.log(`    数据文件：  ${DATA_FILE}`);
});
