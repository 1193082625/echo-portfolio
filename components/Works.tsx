/* 信封作品集 — 项目卡由 data.ts 驱动，渲染逻辑与原 main.js renderProjects 等价 */
import { works } from "@/lib/data";

const TILTS = [-4, 3.5, -2, 4.5, -3];

export default function Works() {
  return (
    <section className="section-envelope" id="works">
      <div className="env-head reveal">
        <p className="proj-kicker">SHIPPED WORKS</p>
        <p className="proj-desc">从想法到上线，每个项目都真的在跑。把鼠标放在照片上，可以把它从信封里抽出来看看。</p>
      </div>
      <div className="envelope reveal">
        <svg className="env-back" viewBox="0 3.82 1204 838.18" fill="none" aria-hidden="true" preserveAspectRatio="none">
          <path d="M2.46217 248.367L0 842H1204L1202.11 248.367V222.504L1201.53 217.325C1200.73 210.254 1197.91 203.563 1193.41 198.055C1190.64 194.676 1187.3 191.812 1183.54 189.598L1175.45 184.836C1170.69 182.038 1165.69 179.685 1160.5 177.807L1110.44 159.692L628.919 8.08762C612.142 2.80565 594.207 2.41894 577.219 6.97289L109.566 157.229L37.877 184.395C31.5601 186.789 25.7572 190.364 20.7786 194.93C15.9946 199.317 12.0542 204.543 9.15227 210.349L8.95889 210.736C5.48709 217.683 3.51113 225.28 3.15865 233.038L2.46217 248.367Z" fill="#F2F0EA" />
        </svg>

        {/* 从信封口探出的项目卡 */}
        <span className="env-projects" id="envProjects">
          <span className="env-letter" aria-hidden="true" />
          {works.map((w, i) => (
            <a
              key={w.title}
              className="env-card"
              href={w.url}
              target="_blank"
              rel="noopener"
              style={{ "--r": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
              aria-label={`${w.title} · ${w.en}`}
            >
              <img src={w.cover} alt={w.title} loading="lazy" />
              <span className="env-card-tab">
                <span className="env-card-name">{w.title}</span>
                <span className="env-card-tag">{w.tag}</span>
                <span className="env-card-open" aria-hidden="true">↗</span>
              </span>
            </a>
          ))}
        </span>

        <span className="env-tag hand" aria-hidden="true">shipped lately ✳</span>
        <span className="env-tape" aria-hidden="true">REAL PROJECTS INSIDE</span>
        <span className="env-body" aria-hidden="true"><span className="env-stamp" /></span>
        <span className="env-flap" aria-hidden="true" />
        <span className="env-seal" aria-hidden="true">✳</span>
        <span className="env-front">
          <em className="env-script">In Code:</em>
          <strong className="env-title">PROJECT PORTFOLIO</strong>
        </span>
        <span className="env-addr hand" aria-hidden="true">sealed with ✳ — hover to pull one out</span>
      </div>
      <noscript>
        <p className="noscript-note">作品列表需要启用 JavaScript 查看，或直接访问 departure.echocanoe.com / echocanoe.com/sbti-test</p>
      </noscript>
    </section>
  );
}
