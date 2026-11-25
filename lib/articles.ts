import "server-only";

/* 文章索引 — 从 content/articles/*.mdx 读取 frontmatter。
   下一步接入后台管理时，这里就是替换为数据库查询的接缝。 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content", "articles");

export interface ArticleFrontmatter {
  title: string;
  tag: string;
  date: string;
  read: string;
  cover: string;
  excerpt: string;
  prev?: string;
  prevTitle?: string;
  next?: string;
  nextTitle?: string;
}

export interface ArticleDoc {
  slug: string;
  meta: ArticleFrontmatter;
  source: string;
}

export function getArticle(slug: string): ArticleDoc | null {
  // 防目录穿越：只允许 slugs 白名单形式
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(CONTENT_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  return { slug, meta: data as ArticleFrontmatter, source: content };
}

export function listArticleSlugs(): string[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}
