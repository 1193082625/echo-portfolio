import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "页面未找到",
  description: "你访问的页面不存在，或已被移动。",
};

/** 根级 404：同时承接未知地址与已下架/不存在的文章。 */
export default function NotFound() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="not-found-page">
        <Link className="not-found-brand" href="/" aria-label="返回 ECHO 首页">
          <span>✳</span> ECHO
        </Link>
        <section className="not-found-card" aria-labelledby="not-found-title">
          <p className="not-found-code">ERROR / 404</p>
          <h1 id="not-found-title">这页找不到了。</h1>
          <p>它可能从未存在，也可能已被移动或下架。</p>
          <div className="not-found-actions">
            <Link className="not-found-primary" href="/">回到首页 <span aria-hidden="true">→</span></Link>
            <Link className="not-found-secondary" href="/articles">浏览文章</Link>
          </div>
        </section>
        <p className="not-found-note">LOST, BUT NOT FAR FROM HOME.</p>
      </main>
    </>
  );
}
