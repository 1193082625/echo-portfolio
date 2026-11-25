/* 文章拍立得 — 由 data.ts articles 驱动，渲染等价原 main.js renderWordPolaroids */
import { articles } from "@/lib/data";

const TILTS = [-6, 3, -2];

export default function Words() {
  return (
    <section className="section-wordsp" id="words">
      <div className="wordsp-grid">
        <div className="wordsp-text reveal">
          <p className="proj-kicker">WORDS · 写点东西</p>
          <p className="proj-desc">站内可读的几篇文章。做产品的过程、设计的思考，还有一些不成体系的碎碎念。</p>
        </div>
        <div className="wordsp-polos">
          <div className="wpol-row" id="wordPolaroids">
            {articles.map((a, i) => (
              <a
                key={a.url}
                className="wpol reveal"
                href={a.url}
                style={{ "--r": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
              >
                <span className="wpol-img"><img src={a.cover} alt="" loading="lazy" /></span>
                <span className="wpol-caption">{a.title}</span>
                <span className="wpol-meta">{a.date.replace(/-/g, " · ")} · {a.read}</span>
              </a>
            ))}
          </div>
          <span className="wpol-flower" aria-hidden="true">
            <svg viewBox="0 0 60 60">
              <g fill="#d98f3e">
                <ellipse cx="30" cy="14" rx="7" ry="12" />
                <ellipse cx="30" cy="46" rx="7" ry="12" />
                <ellipse cx="14" cy="30" rx="12" ry="7" />
                <ellipse cx="46" cy="30" rx="12" ry="7" />
                <ellipse cx="19" cy="19" rx="9" ry="6" transform="rotate(-45 19 19)" />
                <ellipse cx="41" cy="19" rx="9" ry="6" transform="rotate(45 41 19)" />
                <ellipse cx="19" cy="41" rx="9" ry="6" transform="rotate(45 19 41)" />
                <ellipse cx="41" cy="41" rx="9" ry="6" transform="rotate(-45 41 41)" />
              </g>
              <circle cx="30" cy="30" r="7" fill="#8a4a1f" />
            </svg>
          </span>
        </div>
      </div>
      <noscript><p className="noscript-note">文章列表需要启用 JavaScript 查看。</p></noscript>
    </section>
  );
}
