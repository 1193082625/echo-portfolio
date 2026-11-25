/* 关于我：左侧旧物拼贴 — 证件、邮票、明信片、登机牌、邮戳、行李牌 */

/* 山景邮票 */
function SeaViewStamp() {
  return (
    <div className="bstamp bstamp-3" aria-hidden="true">
      <svg viewBox="0 0 60 40">
        <path d="M5,34 L22,10 L32,24 L41,13 L55,34 Z" fill="none" stroke="#3d362c" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="47" cy="9" r="4" fill="#b06a80" />
      </svg>
      <span>SEA VIEW</span>
    </div>
  );
}

/* 第二枚邮戳 */
function AboutPostmark2() {
  return (
    <div className="bpostmark bpostmark-2" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          <path id="cpAbout2" d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0" />
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <text fontSize="8.5" letterSpacing="2" fill="currentColor">
          <textPath href="#cpAbout2">ECHO POST ✳ WITH LOVE ✳ </textPath>
        </text>
        <text x="50" y="54" textAnchor="middle" fontSize="9" fill="currentColor">✳</text>
      </svg>
    </div>
  );
}

/* 明信片 */
function Postcard() {
  return (
    <figure className="postcard">
      <span className="tape tape-top pc-tape" aria-hidden="true" />
      <span className="postcard-img"><img src="/assets/img/sea-sunset.jpg" alt="落日与渔船" /></span>
      <span className="postcard-side">
        <svg className="pc-postmark" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" strokeWidth="1" />
          <text x="50" y="55" textAnchor="middle" fontSize="11" letterSpacing="1.5" fill="currentColor">2026</text>
        </svg>
        <span className="pc-stamp" aria-hidden="true"><span>SEA</span><i>✳</i><span>COAST</span></span>
        <span className="hand pc-note">sunset, ships &amp;<br />wind turbines ✳</span>
      </span>
    </figure>
  );
}

/* 邮戳 */
function AboutPostmark() {
  return (
    <div className="bpostmark" aria-hidden="true">
      <svg viewBox="0 0 160 160">
        <defs>
          <path id="cpAbout" d="M 80,80 m -56,0 a 56,56 0 1,1 112,0 a 56,56 0 1,1 -112,0" />
        </defs>
        <circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <text fontSize="12" letterSpacing="3" fill="currentColor">
          <textPath href="#cpAbout">ECHO CANOE ✳ KEEP WRITING ✳ KEEP SHIPPING ✳</textPath>
        </text>
        <text x="80" y="86" textAnchor="middle" fontSize="14" letterSpacing="2" fill="currentColor">2026</text>
      </svg>
    </div>
  );
}

export default function AboutCollage() {
  return (
    <div className="board-collage">
      {/* 背景衬纸 */}
      <div className="board-underlay board-underlay-a" aria-hidden="true" />
      <div className="board-underlay board-underlay-b" aria-hidden="true" />
      <div className="kraft-scrap" aria-hidden="true" />
      <span className="coffee-stain" aria-hidden="true" />

      {/* 创作者证件 */}
      <div className="license">
        <span className="tape tape-top" aria-hidden="true" />
        <span className="tape tape-mini license-tape2" aria-hidden="true" />
        <div className="license-head">
          <span className="license-title">Creator License</span>
          <span className="license-no">ID NO. ECHO-2026</span>
        </div>
        <div className="license-body">
          <img src="/assets/img/me-2.jpg" alt="Echo 的证件照" />
          <div className="license-fields">
            <p><em>Name</em><span>ECHO</span></p>
            <p><em>Sign</em><span>✳ CODE &amp; WORDS</span></p>
            <p><em>Occupation</em><span>FRONT-END DEV &amp;<br />CONTENT CREATOR</span></p>
          </div>
        </div>
        <p className="license-note">The holder of this card is a graduate of the school of shipping things ✳</p>
        <p className="license-sign hand">Echo</p>
      </div>

      {/* 邮票 x2 */}
      <div className="bstamp bstamp-1" aria-hidden="true"><span>ECHO</span><i>✳</i><span>26</span></div>
      <div className="bstamp bstamp-2" aria-hidden="true"><span>KEEP</span><i>✳</i><span>GO</span></div>
      <SeaViewStamp />

      {/* 条纹收据 */}
      <div className="receipt" aria-hidden="false">
        <span className="rc-hand hand">Thank You!</span>
        <span className="rc-no">950855</span>
        <span className="rc-sub">for scrolling this far</span>
      </div>

      <AboutPostmark2 />

      {/* 彩色村子拍立得 */}
      <figure className="board-photo board-photo-village">
        <span className="mount mount-tl" aria-hidden="true" />
        <span className="mount mount-tr" aria-hidden="true" />
        <span className="mount mount-bl" aria-hidden="true" />
        <span className="mount mount-br" aria-hidden="true" />
        <img src="/assets/img/color-village.jpg" alt="彩色的小渔村" />
        <figcaption className="hand">the colorful village ✳</figcaption>
      </figure>

      {/* 手写标注 */}
      <div className="doodle board-fav" aria-hidden="true">
        <span className="hand">my fav shot!</span>
        <svg viewBox="0 0 60 40" className="doodle-arrow-svg">
          <path d="M6,6 C22,4 42,12 52,30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M42,26 L53,31 L50,19" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <Postcard />

      {/* 白鹭小快照 */}
      <figure className="board-photo board-photo-bird">
        <span className="tape tape-top" aria-hidden="true" />
        <img src="/assets/img/mudflat-bird.jpg" alt="滩涂上的白鹭" />
      </figure>

      {/* 登机牌 */}
      <div className="bpass" aria-hidden="true">
        <span className="bpass-main">
          <span className="bpass-kicker">BOARDING PASS</span>
          <span className="bpass-name">ECHO · CANOE</span>
          <span className="bpass-route">TODAY → SHIPPED</span>
          <span className="bpass-foot">FLIGHT EW-01 · SEAT 01A</span>
        </span>
        <span className="bpass-stub"><span className="barcode" /></span>
      </div>

      <AboutPostmark />

      {/* 行李牌 */}
      <div className="btag" aria-hidden="true">
        <span className="btag-hole" />
        <span className="btag-name">ECHO CANOE</span>
        <span className="btag-no">NO. 001</span>
      </div>

      {/* 散落的和纸胶带 */}
      <span className="tape tape-stripe board-tape-a" aria-hidden="true" />
      <span className="tape tape-dot board-tape-b" aria-hidden="true" />
      <span className="tape tape-mini board-tape-c" aria-hidden="true" />
    </div>
  );
}
