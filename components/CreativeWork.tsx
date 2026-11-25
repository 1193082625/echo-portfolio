/* Creative Work 宣言区块 */
export default function CreativeWork() {
  return (
    <section className="section-cw" id="work">
      <div className="cw-grid">
        <div className="cw-collage reveal" aria-hidden="false">
          <span className="cw-green" aria-hidden="true" />
          <div className="cw-paper">
            <svg className="cw-clip" viewBox="0 0 120 90" aria-hidden="true">
              <rect x="30" y="4" width="60" height="30" rx="8" fill="#2e2c29" />
              <rect x="42" y="0" width="36" height="14" rx="6" fill="#4a4744" />
              <rect x="22" y="26" width="76" height="26" rx="10" fill="#3a3835" />
              <rect x="36" y="48" width="48" height="30" rx="8" fill="#2e2c29" />
            </svg>
            <h3 className="cw-paper-title">Experience</h3>
            <p>我的背景是前端开发和内容创作。从想法到上线、从初稿到发布，我喜欢亲自把事情做成的过程，也乐于和不同领域的人合作。</p>
          </div>
          <figure className="cw-camera" aria-hidden="true">
            <img src="/assets/img/mudflat-bird.jpg" alt="" />
          </figure>
          <span className="cw-star" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20,2 C22,14 26,18 38,20 C26,22 22,26 20,38 C18,26 14,22 2,20 C14,18 18,14 20,2 Z" fill="#8fa8d8" /></svg>
          </span>
        </div>

        <div className="cw-text">
          <h2 className="cw-title reveal">
            <em>Creative Work</em>
            <br />
            <span>THAT DRIVES GROWTH</span>
          </h2>
          <p className="cw-desc reveal">凭借我在前端开发和内容创作方面的实际经验，您将获得注重细节的思维方式、清晰的沟通方式，以及能够契合您品牌特色的创意解决方案。</p>
          <div className="cw-connect reveal">
            <a className="cw-link" href="#contact">LET&apos;S CONNECT</a>
            <svg viewBox="0 0 120 110" className="cw-scribble" aria-hidden="true">
              <path d="M18,10 C60,-6 108,18 100,44 C94,64 62,66 56,52 C50,38 76,30 88,44 C102,60 96,88 70,98" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 5" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
