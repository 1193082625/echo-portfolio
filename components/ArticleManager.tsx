"use client";

import {
  Children,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { getMarkdownCodeLines, normalizeArticleMarkdown } from "@/lib/article-markdown";
import { hasNonBreakingSpace } from "@/lib/code-normalization";
import { useRouter, useSearchParams } from "next/navigation";
import ReactMarkdown, {type Components} from "react-markdown";
import { articleRehypePlugins, articleRemarkPlugins, prepareArticleMath } from "@/lib/article-math";

import PressButton from "@/components/article/PressButton";
import { ARTICLE_DEMOS, type ArticleDemoName } from "@/components/article/article-demos";
import ArticleCodeBlock from "./article/ArticleCodeBlock";

import { AnimationQuizProvider } from "./article/AnimationQuizContext";
import ArticleThemeShell from "./article/ArticleThemeShell";

type Status = "draft" | "published" | "offline" | "deleted";
interface ArticleListItem {
  id: number; slug: string; title: string; tag: string; date: string; read: string;
  excerpt: string; status: Status; updatedAt: string;
}
interface Article extends ArticleListItem {
  cover: string;
  content: string;
}
type Draft = Omit<Article, "id" | "status" | "updatedAt">;

function articleListItemFromArticle(article: Article): ArticleListItem {
  const { id, slug, title, tag, date, read, excerpt, status, updatedAt } = article;
  return { id, slug, title, tag, date, read, excerpt, status, updatedAt };
}

function draftFromArticle(article: Article): Draft {
  return {
    slug: article.slug,
    title: article.title,
    tag: article.tag,
    date: article.date,
    read: article.read,
    cover: article.cover,
    excerpt: article.excerpt,
    content: article.content,
  };
}

const STATUS_TEXT: Record<Status, string> = { draft: "草稿", published: "已发布", offline: "已下架", deleted: "回收站" };
const emptyDraft = (): Draft => ({ slug: "", title: "", tag: "", date: new Date().toISOString().slice(0, 10), read: "", cover: "", excerpt: "", content: "" });
const NEW_DRAFT_STORAGE_KEY = "echo-admin-new-article-draft";

const pressButtonLinePattern =
  /^<PressButton(?:\s+label=(?:"([^"]*)"|'([^']*)'))?\s*\/>$/gm;

const previewButtonPattern = /^\[\[PRESS_BUTTON:([^\]]*)\]\]$/;

const articleDemoLinePattern = new RegExp(
  `^<(${Object.keys(ARTICLE_DEMOS).join("|")})\\s*\\/>$`,
  "gm"
);

const previewArticleDemoPattern = /^\[\[ARTICLE_DEMO:([A-Z][A-Za-z0-9]*)\]\]$/;

function toPreviewMarkdown(content: string) {
  const normalized = content.replace(/\r\n?/g, "\n");

  const codeLines = getMarkdownCodeLines(normalized);

  return normalized
      .split("\n")
      .map((line, index) => {
          // 代码区域不处理文章组件标签
          if (codeLines.has(index)) {
              return line;
          }

          return line
              .replace(
                  pressButtonLinePattern,
                  (
                      _matched,
                      doubleQuotedLabel,
                      singleQuotedLabel
                  ) => {
                      const label =
                          doubleQuotedLabel ??
                          singleQuotedLabel ??
                          "点击试试";

                      return `[[PRESS_BUTTON:${encodeURIComponent(label)}]]`;
                  }
              )
              .replace(
                  articleDemoLinePattern,
                  (_matched, name: ArticleDemoName) =>
                      `[[ARTICLE_DEMO:${name}]]`
              );
      })
      .join("\n");
}

function PreviewParagraph({
  children,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  const text = Children.toArray(children)
    .map((child) => (typeof child === "string" ? child : ""))
    .join("")
    .trim();

  const articleDemoMatch = text.match(previewArticleDemoPattern);
  if (articleDemoMatch) {
    const Demo = ARTICLE_DEMOS[articleDemoMatch[1] as ArticleDemoName];
    if (Demo) return <Demo />;
  }

  const match = text.match(previewButtonPattern);

  if (match) {
    let label = "点击试试";

    try {
      label = decodeURIComponent(match[1]);
    } catch {
      // 预览标记异常时使用默认文案。
    }

    return <PressButton label={label} />;
  }

  return <p {...props}>{children}</p>;
}

const PREVIEW_COMPONENTS: Components = {
  p: PreviewParagraph,
  pre: ArticleCodeBlock,
}

function ArticlePreviewContent({
  content,
}: {
  content: string;
}) {
  return (
    <AnimationQuizProvider>
      <ReactMarkdown
          remarkPlugins={articleRemarkPlugins}
          rehypePlugins={articleRehypePlugins}
          components={PREVIEW_COMPONENTS}
      >
          {prepareArticleMath(toPreviewMarkdown(content))}
      </ReactMarkdown>
    </AnimationQuizProvider>
  );
}

interface ArticleManagerProps {
  token: string;
  toast: (message: string) => void;
  onUnauthorized: () => void;
}

export default function ArticleManager({ token, toast, onUnauthorized }: ArticleManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const articleParam = searchParams.get("article");
  const isDetailView = searchParams.get("view") === "detail";
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentArticle, setCurrentArticle] = useState<ArticleListItem | null>(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editorError, setEditorError] = useState("");
  const coverInputRef = useRef<HTMLInputElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);
  const uploadInProgress = useRef(false);
  const pendingImageInsertion = useRef<{
    input: HTMLTextAreaElement;
    value: string;
    caret: number;
    scrollTop: number;
    scrollLeft: number;
  } | null>(null);

  useLayoutEffect(() => {
    const insertion = pendingImageInsertion.current;
    if (!insertion) return;

    pendingImageInsertion.current = null;
    const { input, value, caret, scrollTop, scrollLeft } = insertion;
    if (input !== contentInputRef.current || input.value !== value) return;

    input.focus({ preventScroll: true });
    input.setSelectionRange(caret, caret);
    input.scrollTop = scrollTop;
    input.scrollLeft = scrollLeft;
  }, [draft]);
  const loadedArticleIdRef = useRef<number | null>(null);

  async function api(path: string, init: RequestInit = {}) {
    const res = await fetch(path, { cache: "no-store", ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    init.signal?.throwIfAborted();
    if (res.status === 401) {
      onUnauthorized();
      throw new Error("登录状态已过期，请重新输入管理口令");
    }
    if (!res.ok || data.ok === false) throw new Error(data.error || "请求失败");
    return data;
  }

  async function load(signal?: AbortSignal) {
    try {
      const data = await api("/api/admin/articles", { signal });
      setArticles(data.list || []);
    } catch (error) {
      if (!signal?.aborted) toast((error as Error).message);
    }
  }
  useEffect(() => {
    if (!token || articleParam) return;
    const controller = new AbortController();
    // 等 Strict Mode 的首次清理完成，仅让仍挂载的页面发请求。
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal);
    });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, articleParam]);

  useEffect(() => {
    if (articleParam && articleParam !== "new") return;
    loadedArticleIdRef.current = null;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setCurrentArticle(null);
      setEditingId(null);
      setArticleLoading(false);
      if (!articleParam) {
        setDraft(null);
        return;
      }
      try {
        const stored = sessionStorage.getItem(NEW_DRAFT_STORAGE_KEY);
        setDraft(stored ? JSON.parse(stored) as Draft : emptyDraft());
      } catch {
        setDraft(emptyDraft());
      }
    });
    return () => { cancelled = true; };
  }, [articleParam]);

  useEffect(() => {
    if (!token || !articleParam || articleParam === "new") return;
    const articleId = Number(articleParam);
    if (!Number.isInteger(articleId) || articleId <= 0) {
      router.replace("/admin", { scroll: false });
      return;
    }

    if (loadedArticleIdRef.current === articleId) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function loadArticle() {
      setArticleLoading(true);
      try {
        const data = await api(`/api/admin/articles/${articleId}?_=${Date.now()}`, { signal });
        const article = data.article as Article | undefined;
        if (!article) throw new Error("没有这篇文章");
        if (signal.aborted) return;

        const summary = articleListItemFromArticle(article);
        loadedArticleIdRef.current = article.id;
        setArticles((current) => {
          const exists = current.some((item) => item.id === article.id);
          return exists
            ? current.map((item) => item.id === article.id ? summary : item)
            : [summary, ...current];
        });
        setCurrentArticle(summary);
        setEditingId(article.id);
        setDraft(draftFromArticle(article));
      } catch (error) {
        if (!signal.aborted && (error as Error).message !== "登录状态已过期，请重新输入管理口令") {
          router.replace("/admin", { scroll: false });
        }
      } finally {
        if (!signal.aborted) setArticleLoading(false);
      }
    }

    queueMicrotask(() => {
      if (!signal.aborted) void loadArticle();
    });
    return () => controller.abort();
    // api 依赖 token，且其他依赖在该 token 生命周期内保持稳定。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleParam, token, router]);

  useEffect(() => {
    if (articleParam !== "new" || !draft || editingId !== null) return;
    sessionStorage.setItem(NEW_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  }, [articleParam, draft, editingId]);

  const visible = useMemo(() => filter === "all" ? articles : articles.filter((article) => article.status === filter), [articles, filter]);
  function change<K extends keyof Draft>(key: K, value: Draft[K]) {
    setEditorError("");
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function validateDraft(value: Draft): string | null {
    if (!value.title.trim()) return "请填写文章标题后再保存。";
    if (!value.slug.trim()) return "请填写文章链接后再保存。";
    if (!value.date.trim()) return "请填写发布日期后再保存。";
    if (!value.content.trim()) return "请填写正文后再保存。";
    return null;
  }
  function edit(article: ArticleListItem) {
    router.push(`/admin?article=${article.id}`, { scroll: false });
  }
  function view(article: ArticleListItem) {
    setDraft(null);
    setCurrentArticle(null);
    setEditingId(null);
    router.push(`/admin?article=${article.id}&view=detail`, { scroll: false });
  }
  function createArticle() {
    sessionStorage.removeItem(NEW_DRAFT_STORAGE_KEY);
    router.push("/admin?article=new", { scroll: false });
  }
  function closeEditor() {
    if (busy) return;
    if (articleParam === "new") sessionStorage.removeItem(NEW_DRAFT_STORAGE_KEY);
    router.push("/admin", { scroll: false });
  }

  async function upload(file: File): Promise<string | null> {
    if (uploadInProgress.current) return null;
    uploadInProgress.current = true;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error(data.error || "上传失败");
      toast("图片已上传到 OSS");
      return data.url as string;
    } catch (error) { toast((error as Error).message); return null; }
    finally {
      uploadInProgress.current = false;
      setUploading(false);
    }
  }

  async function uploadCover(file: File | undefined) {
    if (!file) return;
    const url = await upload(file);
    if (url) change("cover", url);
  }

  async function insertImage(file: File | undefined) {
    const input = contentInputRef.current;
    if (!file || !input) return;

    const originalContent = input.value;
    const originalStart = input.selectionStart;
    const originalEnd = input.selectionEnd;
    const url = await upload(file);
    if (!url || input !== contentInputRef.current) return;

    // If the author kept typing during upload, insert at the latest caret using the current text.
    const content = input.value;
    const start = content === originalContent ? originalStart : input.selectionStart;
    const end = content === originalContent ? originalEnd : input.selectionEnd;
    const alt = file.name.replace(/\.[^/.]+$/, "").replace(/[\[\]]/g, "") || "图片";
    const markdown = `\n![${alt}](${url})\n`;
    const value = `${content.slice(0, start)}${markdown}${content.slice(end)}`;

    pendingImageInsertion.current = {
      input,
      value,
      caret: start + markdown.length,
      scrollTop: input.scrollTop,
      scrollLeft: input.scrollLeft,
    };
    change("content", value);
  }

  async function save() {
    if (!draft || busy || uploading) return;
    const validationError = validateDraft(draft);
    if (validationError) {
      setEditorError(validationError);
      return;
    }
    // 检测代码块中的特殊空格
    const lines = draft.content.split(/\r\n?|\n/);
    const codeLines = getMarkdownCodeLines(draft.content);

    const hasCodeSpaces = lines.some(
      (line, index) =>
        codeLines.has(index) && hasNonBreakingSpace(line)
    );

    // 由作者决定是否清理
    const cleanCodeSpaces = hasCodeSpaces && window.confirm(
      "检测到代码块中存在特殊空格，可能影响代码运行。\n\n" +
      "点击「确定」替换为普通空格并保存。\n" +
      "点击「取消」保留原始代码并保存。"
    );

    const normalizedDraft = {
      ...draft,
      content: normalizeArticleMarkdown(draft.content, cleanCodeSpaces),
    };
    setDraft(normalizedDraft);
    setBusy(true);
    try {
      const data = await api(editingId ? `/api/admin/articles/${editingId}` : "/api/admin/articles", { method: editingId ? "PUT" : "POST", body: JSON.stringify(normalizedDraft) });
      const savedArticle = data.article as Article | undefined;
      if (!savedArticle) throw new Error("保存成功但没有收到最新文章数据，请刷新后确认。");
      const savedSummary = articleListItemFromArticle(savedArticle);
      setArticles((current) => {
        const existingIndex = current.findIndex((article) => article.id === savedArticle.id);
        if (existingIndex === -1) return [savedSummary, ...current];
        return current.map((article) => article.id === savedArticle.id ? savedSummary : article);
      });
      setCurrentArticle(savedSummary);
      setDraft(draftFromArticle(savedArticle));
      toast(editingId ? "文章已保存" : "草稿已创建");
      if (!editingId) {
        sessionStorage.removeItem(NEW_DRAFT_STORAGE_KEY);
        router.replace(`/admin?article=${savedArticle.id}`, { scroll: false });
      }
    } catch (error) {
      setEditorError((error as Error).message);
    }
    finally { setBusy(false); }
  }

  async function action(id: number, operation: "publish" | "offline" | "restore" | "delete") {
    if (busy || uploading) return;
    if (operation === "delete" && !window.confirm("将文章移入回收站，确定吗？")) return;
    setBusy(true);
    try {
      await api(`/api/admin/articles/${id}`, { method: "POST", body: JSON.stringify({ action: operation }) });
      toast({ publish: "文章已发布", offline: "文章已下架", restore: "文章已恢复为草稿", delete: "文章已移入回收站" }[operation]);
      if (!articleParam) await load();
      if (operation === "delete" && editingId === id) router.replace("/admin", { scroll: false });
    } catch (error) { toast((error as Error).message); }
    finally { setBusy(false); }
  }

  if (articleParam && articleParam !== "new" && articleLoading && !draft) return (
    <section className="article-manager"><p className="empty">正在加载文章…</p></section>
  );

  if (draft && isDetailView && currentArticle) return (
    <section className="article-manager">
      <div className="article-toolbar">
        <button type="button" onClick={() => router.push("/admin", { scroll: false })}>← 返回文章列表</button>
        <div>
          <button type="button" className="primary" onClick={() => edit(currentArticle)}>编辑文章</button>
          {currentArticle.status === "published" ? (
            <a className="article-detail-public" href={`/articles/${currentArticle.slug}`} target="_blank" rel="noreferrer">查看公开页 ↗</a>
          ) : null}
        </div>
      </div>

      <ArticleThemeShell className="article-detail">
        <header className="article-detail-header">
          <span className={`article-status ${currentArticle.status}`}>{STATUS_TEXT[currentArticle.status]}</span>
          <h2>{draft.title}</h2>
          <p className="article-detail-meta">
            /articles/{draft.slug} · {draft.date} · {draft.read || "未填写阅读时长"} · 最后保存 {new Date(currentArticle.updatedAt).toLocaleString("zh-CN")}
          </p>
          {draft.tag ? <p className="article-detail-tag">{draft.tag}</p> : null}
          {draft.excerpt ? <p className="article-detail-excerpt">{draft.excerpt}</p> : null}
        </header>

        {draft.cover ? <img className="article-detail-cover" src={draft.cover} alt={draft.title} /> : null}

        <div className="article-body article-detail-body">
            <ArticlePreviewContent key={currentArticle.id} content={draft.content} />
        </div>
      </ArticleThemeShell>
    </section>
  );

  if (draft) return (
    <section className="article-manager">
      <div className="article-toolbar">
        <button type="button" onClick={closeEditor} disabled={busy || uploading}>← 返回文章列表</button>
        <div><button type="button" onClick={save} className="primary" disabled={busy || uploading}>{busy ? "保存中…" : "保存草稿"}</button>{editingId && <button type="button" onClick={() => action(editingId, "publish")} className="primary" disabled={busy || uploading}>发布</button>}</div>
      </div>
      <div className="article-editor">
        <div className="editor-fields">
          {editorError ? <p className="editor-error" role="alert">{editorError}</p> : null}
          <label>标题<input value={draft.title} onChange={(e) => change("title", e.target.value)} placeholder="文章标题" /></label>
          <div className="editor-grid"><label>文章链接<input value={draft.slug} onChange={(e) => change("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="my-new-article" /><small>访问地址：/articles/{draft.slug || "my-new-article"}；发布后尽量不要修改。</small></label><label>文章分类<input value={draft.tag} onChange={(e) => change("tag", e.target.value)} placeholder="例如：开发手记" /><small>显示在文章标题上方和文章列表中。</small></label></div>
          <div className="editor-grid"><label>发布日期<input type="date" value={draft.date} onChange={(e) => change("date", e.target.value)} /></label><label>阅读时长<input value={draft.read} onChange={(e) => change("read", e.target.value)} placeholder="5 min" /></label></div>
          <label>封面图片<input value={draft.cover} onChange={(e) => change("cover", e.target.value)} placeholder="粘贴图片 URL，或使用右侧上传" /><small>图片会上传到 OSS；也可以继续使用已有 URL。</small><span className="upload-actions"><button type="button" onClick={() => coverInputRef.current?.click()} disabled={uploading}>{uploading ? "上传中…" : "上传封面到 OSS"}</button><input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => { uploadCover(e.target.files?.[0]); e.currentTarget.value = ""; }} hidden /></span></label>
          <label>摘要<textarea value={draft.excerpt} onChange={(e) => change("excerpt", e.target.value)} placeholder="用于列表与 SEO 的简短摘要" /></label>
          <label>正文（Markdown）<textarea ref={contentInputRef} className="article-content-input" value={draft.content} onChange={(e) => change("content", e.target.value)} placeholder="从这里开始写…" /><span className="upload-actions"><button type="button" onClick={() => inlineImageInputRef.current?.click()} disabled={uploading}>{uploading ? "上传中…" : "上传并插入图片"}</button><input ref={inlineImageInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => { insertImage(e.target.files?.[0]); e.currentTarget.value = ""; }} hidden /></span></label>
        </div>
        <ArticleThemeShell as="aside" className="article-preview">
          <p className="preview-label">实时内容预览</p>
          <span>{draft.tag || "未分类"}</span><h2>{draft.title || "文章标题"}</h2><p>{draft.date} / {draft.read || "阅读时长"}</p>
          {draft.cover && <img className="preview-cover" src={draft.cover} alt="封面预览" />}
          <p className="preview-excerpt">{draft.excerpt || "文章摘要会显示在这里。"}</p>
          <div className="article-body preview-body">
              <ArticlePreviewContent
                  key={editingId ?? "new"}
                  content={draft.content || "正文预览会显示在这里。"}
              />
          </div>
        </ArticleThemeShell>
      </div>
    </section>
  );

  return (
    <section className="article-manager">
      <div className="article-toolbar"><div className="tabs">{(["all", "draft", "published", "offline", "deleted"] as const).map((status) => <button key={status} type="button" className={`tab${filter === status ? " on" : ""}`} onClick={() => setFilter(status)}>{status === "all" ? "全部" : STATUS_TEXT[status]}<span className="n">{status === "all" ? articles.length : articles.filter((item) => item.status === status).length}</span></button>)}</div><button type="button" className="primary" onClick={createArticle}>新建文章</button></div>
      {visible.length === 0 ? <p className="empty">这里暂时没有文章</p> : <div className="article-list">{visible.map((article) => <article className="article-row" key={article.id}><button type="button" className="article-summary" onClick={() => view(article)}><span className={`article-status ${article.status}`}>{STATUS_TEXT[article.status]}</span><h2>{article.title}</h2><p className="article-row-meta">{article.tag || "未分类"} · {article.date} · 最后编辑 {new Date(article.updatedAt).toLocaleDateString("zh-CN")}</p>{article.excerpt ? <p className="article-row-excerpt">{article.excerpt}</p> : null}</button><div className="note-act">{article.status === "deleted" ? <button type="button" className="primary" onClick={() => action(article.id, "restore")} disabled={busy}>恢复为草稿</button> : <><button type="button" onClick={() => edit(article)}>编辑</button>{article.status !== "published" && <button type="button" className="article-publish" onClick={() => action(article.id, "publish")} disabled={busy}>发布</button>}{article.status === "published" && <button type="button" onClick={() => action(article.id, "offline")} disabled={busy}>下架</button>}{article.status === "offline" && <button type="button" onClick={() => action(article.id, "restore")} disabled={busy}>转为草稿</button>}<button type="button" className="danger" onClick={() => action(article.id, "delete")} disabled={busy}>删除</button></>}</div></article>)}</div>}
    </section>
  );
}
