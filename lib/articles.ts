import "server-only";
import { submitIndexNow } from "@/lib/indexnow";

/* 文章持久化层。
   正常写作不再依赖重新构建：文章与留言一样保存在 server/data 中。
   首次读取时会从旧 content/articles/*.mdx 自动迁移，原 MDX 文件保留作备份。 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DATA_DIR = process.env.ECHO_SITE_DATA_DIR
  ? path.resolve(process.env.ECHO_SITE_DATA_DIR)
  : path.join(process.cwd(), "server", "data");
const DATA_FILE = path.join(DATA_DIR, "articles.json");
const LEGACY_DIR = path.join(process.cwd(), "content", "articles");

export type ArticleStatus = "draft" | "published" | "offline" | "deleted";

export interface Article {
  id: number;
  slug: string;
  title: string;
  tag: string;
  date: string;
  read: string;
  cover: string;
  excerpt: string;
  content: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  deletedAt: string | null;
}

/** 后台列表专用字段；正文只通过单篇文章接口读取。 */
export type ArticleListItem = Pick<
  Article,
  "id" | "slug" | "title" | "tag" | "date" | "read" | "excerpt" | "status" | "updatedAt"
>;

export function toArticleListItem(article: Article): ArticleListItem {
  const { id, slug, title, tag, date, read, excerpt, status, updatedAt } = article;
  return { id, slug, title, tag, date, read, excerpt, status, updatedAt };
}

interface ArticleDb { nextId: number; articles: Article[]; }
const EMPTY_DB: ArticleDb = { nextId: 1, articles: [] };
let db: ArticleDb | null = null;

function clean(value: unknown, max: number): string { return String(value ?? "").trim().slice(0, max); }
function validDate(value: string): boolean { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()); }
function normalizeSlug(value: unknown): string { return clean(value, 80).toLowerCase(); }
function validSlug(slug: string): boolean { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug); }

function saveDb(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tempFile, DATA_FILE);
}

function legacyCover(slug: string): string {
  const covers: Record<string, string> = {
    "fache-diary": "/assets/img/work-fache.png",
    specimen: "/assets/img/work-sbti.webp",
    "writing-notes": "/assets/img/sea-sunset.jpg",
  };
  return covers[slug] || "";
}

function migrateLegacyArticles(): ArticleDb {
  if (!fs.existsSync(LEGACY_DIR)) return { ...EMPTY_DB };
  const now = new Date().toISOString();
  const articles = fs.readdirSync(LEGACY_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .sort()
    .map((file, index): Article | null => {
      const slug = file.replace(/\.mdx$/, "");
      if (!validSlug(slug)) return null;
      const { data, content } = matter(fs.readFileSync(path.join(LEGACY_DIR, file), "utf8"));
      const date = clean(data.date, 10);
      if (!clean(data.title, 120) || !validDate(date)) return null;
      return {
        id: index + 1, slug, title: clean(data.title, 120), tag: clean(data.tag, 40), date,
        read: clean(data.read, 20), cover: clean(data.cover, 500) || legacyCover(slug),
        excerpt: clean(data.excerpt, 300), content: content.trim(), status: "published",
        createdAt: now, updatedAt: now, publishedAt: now, deletedAt: null,
      };
    })
    .filter((article): article is Article => article !== null);
  return { nextId: articles.length + 1, articles };
}

function loadDb(): ArticleDb {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as ArticleDb;
    if (Array.isArray(parsed.articles) && Number.isInteger(parsed.nextId)) { db = parsed; return db; }
  } catch { /* 首次运行：迁移随代码部署的历史 MDX 文章。 */ }
  db = migrateLegacyArticles();
  saveDb();
  return db;
}

function sorted(articles: Article[]): Article[] {
  return articles.slice().sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
}

export function listPublicArticles(): Article[] { return sorted(loadDb().articles.filter((article) => article.status === "published")); }
export function listAdminArticles(): Article[] { return sorted(loadDb().articles); }
export function getPublishedArticle(slug: string): Article | null {
  if (!validSlug(slug)) return null;
  return loadDb().articles.find((article) => article.slug === slug && article.status === "published") || null;
}
export function getAdminArticle(id: number): Article | null {
  return loadDb().articles.find((article) => article.id === id && article.status !== "deleted") || null;
}
function getStoredArticle(id: number): Article | null {
  return loadDb().articles.find((article) => article.id === id) || null;
}

export interface ArticleInput { slug?: unknown; title?: unknown; tag?: unknown; date?: unknown; read?: unknown; cover?: unknown; excerpt?: unknown; content?: unknown; }
type ArticleFields = Omit<Article, "id" | "status" | "createdAt" | "updatedAt" | "publishedAt" | "deletedAt">;

function validateInput(input: ArticleInput, excludingId?: number): { value?: ArticleFields; error?: string } {
  const slug = normalizeSlug(input.slug);
  const title = clean(input.title, 120);
  const tag = clean(input.tag, 40);
  const date = clean(input.date, 10);
  const read = clean(input.read, 20);
  const cover = clean(input.cover, 500);
  const excerpt = clean(input.excerpt, 300);
  const content = String(input.content ?? "").trim().slice(0, 50000);
  if (!validSlug(slug)) return { error: "Slug 只能使用小写字母、数字和连字符" };
  if (!title) return { error: "请填写文章标题" };
  if (!validDate(date)) return { error: "发布日期格式应为 YYYY-MM-DD" };
  if (!content) return { error: "请填写文章正文" };
  const duplicate = loadDb().articles.find((article) => article.slug === slug && article.id !== excludingId && article.status !== "deleted");
  if (duplicate) return { error: "这个 slug 已被其他文章使用" };
  return { value: { slug, title, tag, date, read, cover, excerpt, content } };
}

export function createArticle(input: ArticleInput): { ok: boolean; article?: Article; error?: string } {
  const checked = validateInput(input);
  if (!checked.value) return { ok: false, error: checked.error };
  const store = loadDb();
  const now = new Date().toISOString();
  const article: Article = { id: store.nextId++, ...checked.value, status: "draft", createdAt: now, updatedAt: now, publishedAt: null, deletedAt: null };
  store.articles.push(article); saveDb(); return { ok: true, article };
}

export function updateArticle(id: number, input: ArticleInput): { ok: boolean; article?: Article; error?: string } {
  const checked = validateInput(input, id);
  if (!checked.value) return { ok: false, error: checked.error };

  // validateInput reloads the JSON database while checking for a duplicate slug.
  // Resolve the article after validation so updates mutate the current db object
  // that saveDb serializes, instead of a detached object from the previous load.
  const article = getAdminArticle(id);
  if (!article) return { ok: false, error: "没有这篇文章" };

  const shouldNotifyIndexNow = article.status === "published";

  Object.assign(article, checked.value, {
    updatedAt: new Date().toISOString(),
  });

  saveDb();

  if (shouldNotifyIndexNow) {
    void submitIndexNow(`/articles/${article.slug}`);
  }

  return { ok: true, article };
}

export function handleArticle(id: number, action: unknown): { ok: boolean; article?: Article; error?: string } {
  const article = getStoredArticle(id);
  if (!article) return { ok: false, error: "没有这篇文章" };
  const now = new Date().toISOString();
  const wasPublished = article.status === "published";
  if (article.status === "deleted" && action !== "restore") return { ok: false, error: "请先从回收站恢复文章" };
  if (action === "publish") { article.status = "published"; article.publishedAt ||= now; }
  else if (action === "offline") article.status = "offline";
  else if (action === "restore") { article.status = "draft"; article.deletedAt = null; }
  else if (action === "delete") { article.status = "deleted"; article.deletedAt = now; }
  else return { ok: false, error: "未知操作" };
  article.updatedAt = now;
  saveDb();

  if (wasPublished || action === "publish") {
    void submitIndexNow(`/articles/${article.slug}`);
  }

  return { ok: true, article };
}

export function publicArticleNeighbors(article: Article): { prev: Article | null; next: Article | null } {
  const items = listPublicArticles();
  const index = items.findIndex((item) => item.id === article.id);
  return { prev: index < items.length - 1 ? items[index + 1] : null, next: index > 0 ? items[index - 1] : null };
}
