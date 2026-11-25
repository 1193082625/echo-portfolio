"use client";

/* 联系表单 — 逻辑等价原 main.js initTalkForm：
   提交到 /api/messages（待审），服务器不可达时回退邮件客户端。 */
import { useState } from "react";

const CONTACT_EMAIL = "echowangyue@aliyun.com";

export default function TalkForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const failOverToMail = () => {
      const subject = `Hi Echo，来自 ${fd.get("name") || "访客"} 的合作请求`;
      const body = `${fd.get("text") || ""}\n\n—\nName: ${fd.get("name")}\nEmail: ${fd.get("email")}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    setStatus("sending");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          text: fd.get("text"),
          website: fd.get("website"),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) throw new Error(j.error || "发送失败");

      form.reset();
      setStatus("done");
      const done = document.getElementById("talkDone");
      if (done) done.hidden = false;
      setTimeout(() => setStatus("idle"), 4000);
    } catch {
      if (fd.get("text")) failOverToMail();
      else setStatus("idle");
    }
  }

  const btnText = status === "sending" ? "发送中…" : status === "done" ? "已收到 ✓" : "发送";

  return (
    <form className="talk-form reveal" id="talkForm" onSubmit={handleSubmit}>
      {/* 蜜罐：正常人看不到，机器人会填 */}
      <input type="text" name="website" className="talk-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <input type="text" name="name" placeholder="Name" autoComplete="name" required />
      <input type="email" name="email" placeholder="Email" autoComplete="email" required />
      <textarea name="text" rows={2} placeholder="Text" required />
      <button type="submit" className="talk-send" disabled={status === "sending"}>
        {btnText}
      </button>
    </form>
  );
}
