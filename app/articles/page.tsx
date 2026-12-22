import Link from "next/link";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";
import Words from "@/components/Words";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Words | ECHO",
  description: "Echo 的产品手记、开发笔记与随笔。",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    type: "website",
    url: "/articles",
    siteName: SITE_NAME,
    title: "Words | ECHO",
    description: "Echo 的产品手记、开发笔记与随笔。",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "ECHO 的文章列表" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Words | ECHO",
    description: "Echo 的产品手记、开发笔记与随笔。",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ArticlesPage() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="articles-index">
        <Link className="article-back" href="/">← BACK TO HOME / 回到首页</Link>
        <Words animate={false} />
      </main>
    </>
  );
}
