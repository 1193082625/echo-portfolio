import type { Metadata } from "next";
import Words from "@/components/Words";

export const metadata: Metadata = {
  title: "Words | ECHO",
  description: "Echo 的产品手记、开发笔记与随笔。",
};

export default function ArticlesPage() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="articles-index">
        <a className="article-back" href="/">← BACK TO HOME / 回到首页</a>
        <Words animate={false} />
      </main>
    </>
  );
}
