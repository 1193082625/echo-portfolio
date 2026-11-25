/* SERVICES — 两张服务卡片 */
export default function Services() {
  return (
    <section className="section-services" id="services">
      <div className="services-head reveal">
        <figure className="svc-pol svc-pol-left" aria-hidden="true">
          <img src="/assets/img/color-village.jpg" alt="" />
        </figure>
        <h2 className="services-title">SERVICES</h2>
        <figure className="svc-pol svc-pol-right" aria-hidden="true">
          <img src="/assets/img/me-3.jpg" alt="" />
        </figure>
      </div>

      <article className="svc-card reveal">
        <div className="svc-info">
          <div className="svc-title-row">
            <div>
              <span className="svc-kicker">前端开发</span>
              <h3 className="svc-name">
                Front-end Development<br />
                &amp; Product Building
              </h3>
            </div>
            <span className="svc-no">(01)</span>
          </div>
          <p className="svc-desc">我从需求出发做前端：官网、活动页、小程序和管理工具都做过。从设计还原、交互细节到性能优化，把想法做成真正能跑、能用的产品，而不只是好看。</p>
          <div className="svc-pills">
            <span>响应式开发</span><span>小程序 &amp; H5</span><span>性能优化</span><span>交互细节</span><span>从 0 到 1</span>
          </div>
        </div>
        <figure className="svc-photo">
          <img src="/assets/img/me-4.jpg" alt="Echo 在彩色院子里" loading="lazy" />
        </figure>
      </article>

      <article className="svc-card reveal">
        <div className="svc-info">
          <div className="svc-title-row">
            <div>
              <span className="svc-kicker">内容创作</span>
              <h3 className="svc-name">
                Content Creation<br />
                &amp; Writing
              </h3>
            </div>
            <span className="svc-no">(02)</span>
          </div>
          <p className="svc-desc">把做东西的过程写成有人味的文字：产品手记、开发踩坑、生活观察。长文发公众号，碎片发小红书，都在这个网站的页脚能找到入口。</p>
          <div className="svc-pills">
            <span>产品手记</span><span>开发教程</span><span>小红书图文</span><span>公众号长文</span><span>文案策划</span>
          </div>
        </div>
        <figure className="svc-photo">
          <img src="/assets/img/me-3.jpg" alt="Echo 在海边" loading="lazy" />
        </figure>
      </article>
    </section>
  );
}
