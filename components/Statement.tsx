/* WHO I AM 宣言 + MY VALUES — 逐字对应原 statement 区块 */
import StatementPhoto from "@/components/StatementPhoto";

export default function Statement() {
  return (
    <section className="section-statement" id="manifesto">
      <div className="statement-inner">
        <p className="statement-label reveal">WHO I AM</p>

        <div className="statement-wrap">
          <h2 className="statement-text reveal">
            我是一名前端开发 &amp; 内容创作者，把一个个想法做成
            <span className="hl">
              能跑起来的产品
              <svg className="hl-circle" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="100" cy="30" rx="96" ry="26" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="7 6" />
              </svg>
            </span>
            ，也把过程写成有人味的文字。<em>好的作品会自己说话，好的文字能让它走得更远。</em>
          </h2>
          <StatementPhoto />
          <span className="statement-tape" aria-hidden="true" />
        </div>

        <p className="values-label reveal">
          MY VALUES <em className="hand">我做事的几个原则</em>
        </p>
        <div className="values-grid">
          <p className="value-item reveal">
            <strong>想法要落地。</strong>再酷的点子也要能跑起来。从真实需求出发，想清楚再动手，让每一个决定都有理由。
          </p>
          <p className="value-item reveal">
            <strong>作品会说话。</strong>认真写好每一行代码、每一段文案，对细节的打磨本身，就是一种态度。
          </p>
          <p className="value-item reveal">
            <strong>交付比完美重要。</strong>从概念到上线全程跟进，时间线、细节、质量，一样都不含糊。
          </p>
          <p className="value-item reveal">
            <strong>分享大于独享。</strong>最好的作品来自信任与共享的愿景，开放沟通，彼此成就。
          </p>
        </div>
      </div>
    </section>
  );
}
