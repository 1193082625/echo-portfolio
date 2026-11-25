"use client";

/* 留言墙 — 逻辑等价原 main.js initBoard + renderBoardNotes：
   拉 /api/messages/public；失败时用 pinnedMessages 兜底；文本按纯文本渲染防注入。 */
import { useEffect, useState } from "react";
import { pinnedMessages } from "@/lib/data";

interface BoardItem {
  name: string;
  text: string;
  ago: string;
  reply: string;
}

const TILTS = [-2.4, 1.8, -1.2, 2.6, -2, 1.4];

export default function Board() {
  const [list, setList] = useState<BoardItem[]>([]);
  const [tip, setTip] = useState("");

  useEffect(() => {
    let alive = true;

    const load = () => {
      fetch("/api/messages/public")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j: { list?: BoardItem[] }) => {
          if (!alive) return;
          const got = (j.list || []).slice(0, 12);
          setList(got.length ? got : pinnedMessages);
        })
        .catch(() => {
          if (alive) {
            setList(pinnedMessages);
            setTip("服务器暂时连不上，先看几张精选纸条～");
          }
        });
    };

    load();
    // 后台审核后切回前台时拉一次最新（等价原 visibilitychange / focus 逻辑）
    const refresh = () => {
      if (!document.hidden) {
        fetch("/api/messages/public")
          .then((r) => (r.ok ? r.json() : null))
          .then((j: { list?: BoardItem[] } | null) => {
            if (alive && j && j.list && j.list.length) {
              setList(j.list.slice(0, 12));
              setTip("");
            }
          })
          .catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <section className="section-board" id="board">
      <div className="board-head">
        <p className="board-kicker reveal">LETTERS · 留言墙</p>
        <h2 className="board-title reveal">贴在墙上的<em>回信</em></h2>
        <p className="board-desc reveal">每一条留言我都会认真读完。挑一些贴在这里，我的回信就压在旁边 — 也许下一张就是你的。</p>
      </div>
      <div className="board-notes" id="boardNotes" aria-live="polite">
        {tip && <p className="board-tip">{tip}</p>}
        {list.length === 0 ? (
          <p className="board-empty">墙上还没有纸条，来做第一个给我写信的人吧 ✳</p>
        ) : (
          list.map((m, i) => (
            <article
              key={`${m.name}-${i}`}
              className="bnote reveal"
              style={{ "--r": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
            >
              <span className="bnote-tape" aria-hidden="true" />
              <header className="bnote-head">
                <span className="bnote-name">{m.name.replace(/[<>&"]/g, "")}</span>
                <span className="bnote-ago">{m.ago || ""}</span>
              </header>
              <p className="bnote-text">{m.text}</p>
              {m.reply && (
                <div className="bnote-reply">
                  <em>ECHO ✳ 回信</em>
                  <p>{m.reply}</p>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
