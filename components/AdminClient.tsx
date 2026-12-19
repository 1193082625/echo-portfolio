"use client";

/* 留言后台 — 逻辑逐条对应原 admin.html 内联脚本：
   口令登录（sessionStorage）/ 三状态 tab / 上墙·回信·取下·忽略·删除 / toast */
import { useEffect, useRef, useState } from "react";
import ArticleManager from "@/components/ArticleManager";

const KEY = "echo-admin-token";

type Status = "pending" | "published" | "rejected";
interface AdminMessage {
  id: number;
  name: string;
  email: string;
  text: string;
  reply: string;
  status: Status;
  createdAtRaw: string;
  createdAt: string;
  ago: string;
}

const STATUS_TXT: Record<Status, string> = {
  pending: "待审",
  published: "已上墙",
  rejected: "已忽略",
};

function ago(iso: string): string {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  if (m < 1440) return `${Math.floor(m / 60)} 小时前`;
  const d = new Date(iso);
  return `${d.getFullYear()}·${String(d.getMonth() + 1).padStart(2, "0")}·${String(d.getDate()).padStart(2, "0")}`;
}

export default function AdminClient() {
  const [token, setToken] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [pwd, setPwd] = useState("");
  const [gateErr, setGateErr] = useState("");
  const [all, setAll] = useState<AdminMessage[]>([]);
  const [curTab, setCurTab] = useState<Status>("pending");
  const [area, setArea] = useState<"articles" | "messages">("articles");
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [toastMsg, setToastMsg] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [messageBusy, setMessageBusy] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function toast(msg: string) {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2200);
  }

  async function api(path: string, opts: RequestInit = {}, authToken = token) {
    const res = await fetch(path, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
        ...(opts.headers || {}),
      },
    });
    const j = await res.json().catch(() => ({}));
    if (res.status === 401) {
      logout();
      throw new Error("口令不对或已过期");
    }
    if (!res.ok || j.ok === false) throw new Error(j.error || "请求失败");
    return j;
  }

  async function load(authToken = token) {
    try {
      const j = await api("/api/admin/messages", {}, authToken);
      setAll(j.list || []);
    } catch (e) {
      const msg = (e as Error).message;
      if (!msg.includes("口令")) toast(msg);
    }
  }

  function logout() {
    sessionStorage.removeItem(KEY);
    setToken("");
    setLoggedIn(false);
  }

  async function tryLogin() {
    const v = pwd.trim();
    if (!v || loginBusy) return;
    setLoginBusy(true);
    try {
      await api("/api/admin/messages", {}, v);
      sessionStorage.setItem(KEY, v);
      setToken(v);
      setLoggedIn(true);
      setGateErr("");
      load(v);
    } catch {
      setGateErr("口令不对，再试试");
    } finally {
      setLoginBusy(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const saved = sessionStorage.getItem(KEY) || "";

      if (saved) {
        try {
          await api("/api/admin/messages", {}, saved);
          if (!cancelled) {
            setToken(saved);
            setLoggedIn(true);
            load(saved);
          }
        } catch {
          // 口令无效时，在验证结束后正常展示登录页。
        }
      }

      if (!cancelled) setAuthChecked(true);
    }

    void restoreSession();

    return () => {
      cancelled = true;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id: number, action: string, reply?: string) {
    if (messageBusy) return;
    setMessageBusy(true);
    try {
      await api(`/api/admin/messages/${id}`, {
        method: "POST",
        body: JSON.stringify({ action, reply }),
      });
      if (action === "publish") toast("已上墙" + (reply ? "，回信也贴好了" : ""));
      else if (action === "reply") toast("回信已更新");
      else if (action === "unpublish") {
        toast("已从墙上取下，回到「待审」，可修改后重新上墙");
        setCurTab("pending");
      } else if (action === "reject") toast("已忽略，可在「已忽略」里恢复上墙");
      else if (action === "delete") toast("已删除");
      load();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setMessageBusy(false);
    }
  }

  function onActionClick(e: React.MouseEvent<HTMLDivElement>) {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.act!;

    if (action === "publish") {
      act(id, "publish", (replyDrafts[id] || "").trim());
    } else if (action === "editReply") {
      const cur = all.find((m) => m.id === id)?.reply || "";
      const v = window.prompt("写回信（会展示在留言旁边）：", cur);
      if (v == null) return;
      act(id, "reply", v.trim());
    } else if (action === "unpublish") {
      act(id, "unpublish");
    } else if (action === "reject") {
      act(id, "reject");
    } else if (action === "delete") {
      if (!window.confirm("确定删除这条留言？删了就找不回来了。")) return;
      act(id, "delete");
    }
  }

  const counts: Record<Status, number> = {
    pending: all.filter((m) => m.status === "pending").length,
    published: all.filter((m) => m.status === "published").length,
    rejected: all.filter((m) => m.status === "rejected").length,
  };
  const list = all.filter((m) => m.status === curTab);

  return (
    <>
      {authChecked && !loggedIn ? (
        <div className="gate" id="gate">
          <div className="gate-card">
            <h1>留言后台</h1>
            <p>ECHO · 只给站主自己看</p>
            <input
              type="password"
              placeholder="管理口令"
              autoComplete="current-password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") tryLogin(); }}
            />
            <button type="button" onClick={tryLogin} disabled={loginBusy}>{loginBusy ? "验证中…" : "进 去"}</button>
            <div className="gate-err">{gateErr}</div>
          </div>
        </div>
      ) : null}

      <div className={`app${loggedIn ? " on" : ""}`} id="app">
        <div className="topbar">
          <h1>网站后台 <em>✳</em></h1>
          <div className="top-act">
            <button type="button" onClick={() => { if (area === "messages") load(); toast("已刷新"); }}>刷新</button>
            <button type="button" onClick={logout}>退出</button>
          </div>
        </div>
        <div className="admin-areas" role="tablist">
          <button type="button" className={area === "articles" ? "on" : ""} onClick={() => setArea("articles")}>文章管理</button>
          <button type="button" className={area === "messages" ? "on" : ""} onClick={() => { setArea("messages"); load(); }}>留言管理</button>
        </div>

        {area === "articles" ? <ArticleManager token={token} toast={toast} /> : <>
        <p className="sub">待审的留言上墙后才会出现在站点留言墙上；回信会跟在留言旁边展示。</p>

        <div className="tabs" id="tabs">
          {(["pending", "published", "rejected"] as Status[]).map((st) => (
            <button
              key={st}
              className={`tab${curTab === st ? " on" : ""}`}
              data-st={st}
              type="button"
              onClick={() => setCurTab(st)}
            >
              {STATUS_TXT[st]}<span className="n">{counts[st]}</span>
            </button>
          ))}
        </div>

        <div id="list" onClick={onActionClick}>
          {list.length === 0 ? (
            <p className="empty">这里暂时没有留言</p>
          ) : (
            list.map((m) => (
              <article className="note" data-status={m.status} key={m.id}>
                <div className="note-head">
                  <span className="note-status">{STATUS_TXT[m.status]}</span>
                  <span className="note-name">{m.name}</span>
                  <span className="note-mail">{m.email || "没留邮箱"}</span>
                  <span className="note-time">{ago(m.createdAtRaw || m.createdAt)}</span>
                </div>
                <p className="note-text">{m.text}</p>
                {m.reply && <div className="reply-out">{m.reply}</div>}

                {m.status === "pending" && (
                  <>
                    <div className="reply-box">
                      <textarea
                        placeholder="写一段回信（可选），会跟留言一起贴到墙上"
                        value={replyDrafts[m.id] || ""}
                        onChange={(e) => setReplyDrafts((d) => ({ ...d, [m.id]: e.target.value }))}
                      />
                    </div>
                    <div className="note-act">
                      <button type="button" className="primary" data-act="publish" data-id={m.id} disabled={messageBusy}>上墙</button>
                      <button type="button" data-act="reject" data-id={m.id} disabled={messageBusy}>忽略</button>
                      <button type="button" className="danger" data-act="delete" data-id={m.id} disabled={messageBusy}>删除</button>
                    </div>
                  </>
                )}
                {m.status === "published" && (
                  <div className="note-act">
                    <button type="button" data-act="editReply" data-id={m.id} disabled={messageBusy}>{m.reply ? "改回信" : "补一封回信"}</button>
                    <button type="button" data-act="unpublish" data-id={m.id} disabled={messageBusy}>从墙上取下</button>
                    <button type="button" className="danger" data-act="delete" data-id={m.id} disabled={messageBusy}>删除</button>
                  </div>
                )}
                {m.status === "rejected" && (
                  <div className="note-act">
                    <button type="button" data-act="publish" data-id={m.id} disabled={messageBusy}>改为上墙</button>
                    <button type="button" className="danger" data-act="delete" data-id={m.id} disabled={messageBusy}>删除</button>
                  </div>
                )}
              </article>
            ))
          )}
        </div></>}
      </div>

      <div className={`toast${toastMsg ? " on" : ""}`} id="toast">{toastMsg}</div>
    </>
  );
}
