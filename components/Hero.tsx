/* 首屏 Hero — 结构逐字对应原 index.html 的 <section class="hero">
   所有 data-depth 层由 Interactions 的视差逻辑接管。 */
import HeroCollage from "@/components/HeroCollage";

export default function Hero() {
  return (
    <section className="hero">
      <HeroCollage />

      <p className="hero-kicker reveal">Front-end Dev &amp; Content Creation</p>
      <h1 className="hero-title reveal">ECHO</h1>
      <p className="hero-sub reveal">前端开发 &amp; 内容创作 — 做产品，也写字。</p>
      <a className="hero-cta reveal" href="#works">
        <span className="cta-en">VIEW THE GOODS</span>
        <span className="cta-cn">看看作品</span>
      </a>

      <div className="hero-scroll" aria-hidden="true">
        <span />
        scroll
      </div>
    </section>
  );
}
