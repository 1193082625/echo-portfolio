import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { articleRehypePlugins, articleRemarkPlugins, prepareArticleMath } from "@/lib/article-math";
import JsonLd from "@/components/JsonLd";
import ArticleReadTracker from "@/components/ArticleReadTracker";
import { getPublishedArticle, publicArticleNeighbors } from "@/lib/articles";
import { AUTHOR_NAME, SITE_NAME, absoluteUrl } from "@/lib/site";
import TrackedArticleLink from "@/components/TrackedArticleLink";

import PressButton from "@/components/article/PressButton";
import { ARTICLE_DEMOS } from "@/components/article/article-demos";
import ArticleCodeBlock from "@/components/article/ArticleCodeBlock";
import { AnimationQuizProvider } from "@/components/article/AnimationQuizContext";
import ArticleThemeShell from "@/components/article/ArticleThemeShell";

interface PageProps { params: Promise<{ slug: string }>; }
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/articles/${slug}` },
    openGraph: {
      type: "article", url: `/articles/${slug}`, siteName: SITE_NAME,
      title: article.title, description: article.excerpt, publishedTime: article.date,
      images: article.cover ? [{ url: article.cover, alt: article.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image", title: article.title, description: article.excerpt,
      images: article.cover ? [article.cover] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getPublishedArticle(slug);
  if (!article) notFound();
  const dateText = article.date.replace(/-/g, " · ");
  const metaText = `${dateText}  /  ${article.read.toUpperCase()} READ  /  ECHO`;
  const { prev, next } = publicArticleNeighbors(article);
  const articleUrl = absoluteUrl(`/articles/${article.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    author: { "@type": "Person", name: AUTHOR_NAME, url: absoluteUrl("/") },
    publisher: { "@type": "Person", name: AUTHOR_NAME, url: absoluteUrl("/") },
    inLanguage: "zh-CN",
    ...(article.tag ? { articleSection: article.tag } : {}),
    ...(article.cover ? { image: [absoluteUrl(article.cover)] } : {}),
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <ArticleReadTracker slug={article.slug} />
      <div className="grain" aria-hidden="true" />
      <ArticleThemeShell as="main" className="article">
        <Link className="article-back" href="/articles">← BACK TO WORDS / 回到文章</Link>
        <span className="article-tag">{article.tag}</span>
        <h1 className="article-title">{article.title}</h1>
        <p className="article-meta">{metaText}</p>
        {article.cover && <figure className="article-cover"><img src={article.cover} alt={article.title} /></figure>}
        <div className="article-body">
          {/* React 会通过 Key 判断组件的身份 */}
          <AnimationQuizProvider key={article.slug}>
            <MDXRemote
              source={prepareArticleMath(article.content)}
              components={{ PressButton, ...ARTICLE_DEMOS, pre: ArticleCodeBlock }}
              options={{ mdxOptions: { remarkPlugins: articleRemarkPlugins, rehypePlugins: articleRehypePlugins } }}
            />
          </AnimationQuizProvider>
        </div>
        <nav className="article-nav">
          {prev ? (
            <TrackedArticleLink
              href={`/articles/${prev.slug}`}
              sourceSlug={article.slug}
              targetSlug={prev.slug}
              direction="previous"
            >
              ← PREV: {prev.title}
            </TrackedArticleLink>
          ) : (
            <Link href="/articles">← ALL WORDS</Link>
          )}

          {next ? (
            <TrackedArticleLink
              href={`/articles/${next.slug}`}
              sourceSlug={article.slug}
              targetSlug={next.slug}
              direction="next"
            >
              NEXT: {next.title} →
            </TrackedArticleLink>
          ) : (
            <Link href="/articles">ALL WORDS →</Link>
          )}
        </nav>
      </ArticleThemeShell>
    </>
  );
}
