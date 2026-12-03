import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getArticle, listArticleSlugs } from "@/lib/articles";
import { SITE_NAME } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return listArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getArticle(slug);
  if (!doc) return {};
  return {
    title: doc.meta.title,
    description: doc.meta.excerpt,
    alternates: {
      canonical: `/articles/${slug}`,
    },
    openGraph: {
      type: "article",
      url: `/articles/${slug}`,
      siteName: SITE_NAME,
      title: doc.meta.title,
      description: doc.meta.excerpt,
      publishedTime: doc.meta.date,
      images: [{ url: doc.meta.cover, alt: doc.meta.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.meta.title,
      description: doc.meta.excerpt,
      images: [doc.meta.cover],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getArticle(slug);
  if (!doc) notFound();

  const { meta, source } = doc;
  const dateText = meta.date.replace(/-/g, " · ");
  const metaText = `${dateText}  /  ${meta.read.toUpperCase()} READ  /  ECHO`;

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="article">
        <a className="article-back" href="/articles">← BACK TO WORDS / 回到文章</a>
        <span className="article-tag">{meta.tag}</span>
        <h1 className="article-title">{meta.title}</h1>
        <p className="article-meta">{metaText}</p>

        {meta.cover && (
          <figure className="article-cover">
            <img src={meta.cover} alt={meta.title} />
          </figure>
        )}

        <div className="article-body">
          <MDXRemote source={source} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
        </div>

        <nav className="article-nav">
          {meta.prev ? (
            <a href={meta.prev}>← PREV: {meta.prevTitle || "上一篇"}</a>
          ) : (
            <a href="/articles">← ALL WORDS</a>
          )}
          {meta.next ? (
            <a href={meta.next}>NEXT: {meta.nextTitle || "下一篇"} →</a>
          ) : (
            <a href="/articles">ALL WORDS →</a>
          )}
        </nav>
      </main>
    </>
  );
}
