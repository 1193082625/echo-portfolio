/* 首屏拼贴层：撕纸、胶片、宝丽得、邮票、登机牌、剪报、贴纸、涂鸦、邮戳。
   SVG 属性已按 JSX 规则 camelCase 化，几何参数与原 HTML 完全一致。 */

/* 邮票齿孔遮罩：原 mask id="stampPerf" */
function Stamp() {
  return (
    <div className="stamp" data-depth="26" aria-hidden="true">
      <svg viewBox="0 0 80 96" role="img">
        <defs>
          <mask id="stampPerf">
            <rect width="80" height="96" fill="#fff" />
            <g fill="#000">
              {[5, 15, 25, 35, 45, 55, 65, 75].map((cx) => (
                <circle key={`t${cx}`} cx={cx} cy="0" r="3.2" />
              ))}
              {[5, 15, 25, 35, 45, 55, 65, 75].map((cx) => (
                <circle key={`b${cx}`} cx={cx} cy="96" r="3.2" />
              ))}
              {[5, 15, 25, 35, 45, 55, 65, 75, 85].map((cy) => (
                <circle key={`l${cy}`} cx="0" cy={cy} r="3.2" />
              ))}
              {[5, 15, 25, 35, 45, 55, 65, 75, 85].map((cy) => (
                <circle key={`r${cy}`} cx="80" cy={cy} r="3.2" />
              ))}
            </g>
          </mask>
        </defs>
        <g mask="url(#stampPerf)">
          <rect width="80" height="96" fill="#f2ead8" />
          <rect x="7" y="8" width="66" height="80" fill="none" stroke="#a89a7c" strokeWidth="0.8" strokeDasharray="3 2.5" />
          <text x="40" y="36" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" letterSpacing="1.5" fill="#3d362c">ECHO</text>
          <text x="40" y="53" textAnchor="middle" fontSize="11" fill="#b06a80">✳</text>
          <text x="40" y="70" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" letterSpacing="2.5" fill="#3d362c">20 26</text>
        </g>
      </svg>
    </div>
  );
}

/* 圆形邮戳 */
function Postmark() {
  return (
    <div className="postmark" data-depth="26" aria-hidden="true">
      <svg viewBox="0 0 160 160">
        <defs>
          <path id="circlePath" d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0" />
        </defs>
        <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="80" cy="80" r="44" fill="none" stroke="currentColor" strokeWidth="1" />
        <text fontSize="12.5" letterSpacing="3.5" fill="currentColor">
          <textPath href="#circlePath">DEPARTURE ✳ ECHO CANOE ✳ KEEP SHIPPING ✳</textPath>
        </text>
        <text x="80" y="88" textAnchor="middle" fontSize="15" letterSpacing="2" fill="currentColor">2026</text>
      </svg>
    </div>
  );
}

export default function HeroCollage() {
  return (
    <div className="hero-collage" id="heroCollage">
      {/* 背层撕纸 */}
      <div className="paper paper-cream" data-depth="14" aria-hidden="true" />
      <div className="paper paper-pink" data-depth="22" aria-hidden="true" />

      {/* 胶片边 */}
      <div className="filmstrip" data-depth="30" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => <span key={i} />)}
      </div>

      {/* 宝丽来照片 */}
      <figure className="polaroid" data-depth="8">
        <span className="pin" aria-hidden="true" />
        <span className="tape tape-top" aria-hidden="true" />
        <img src="/assets/img/me-1.jpg" alt="Echo 的照片" />
        <figcaption>hi, it&apos;s me &nbsp;✳&nbsp; &apos;26</figcaption>
        <span className="tape tape-bottom" aria-hidden="true" />
        <svg className="paperclip" viewBox="0 0 40 90" aria-hidden="true">
          <path d="M13 18 v52 a9 9 0 0 0 18 0 V24 a6 6 0 0 0 -12 0 v48" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" />
        </svg>
      </figure>

      {/* 夹在后面的第二张拍立得 */}
      <figure className="polaroid polaroid-mini" data-depth="18">
        <span className="tape tape-top" aria-hidden="true" />
        <img src="/assets/img/me-3.jpg" alt="海边的照片" />
        <figcaption>sea day</figcaption>
      </figure>

      <Stamp />

      {/* 登机牌票根 */}
      <div className="ticket" data-depth="16" aria-hidden="true">
        <span className="ticket-main">
          <span className="ticket-kicker">BOARDING PASS</span>
          <span className="ticket-name">ECHO · CANOE</span>
          <span className="ticket-route">ECHO → ANYWHERE</span>
          <span className="ticket-foot">SEAT 01A &nbsp;·&nbsp; GATE 04 &nbsp;·&nbsp; 2026</span>
        </span>
        <span className="ticket-stub">
          <span className="ticket-code">✳</span>
          <span className="barcode" />
        </span>
      </div>

      {/* 撕纸剪报 */}
      <div className="clipping" data-depth="22" aria-hidden="true">
        <span>FRONT-END DEV &nbsp;✳</span>
        <span>CONTENT CREATOR</span>
      </div>

      {/* 圆形贴纸 */}
      <div className="sticker" data-depth="32" aria-hidden="true">
        <span className="hand">open<br />for work ✳</span>
      </div>

      {/* 爱心涂鸦 */}
      <div className="doodle doodle-hearts" data-depth="28" aria-hidden="true">
        <svg viewBox="0 0 70 60">
          <path d="M18,28 C8,18 12,6 22,8 C28,9 30,15 30,17 C30,15 32,9 38,8 C48,6 52,18 42,28 L30,40 Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M52,44 C46,38 48,31 54,32 C57,32 58,36 58,37 C58,36 59,32 63,32 C69,31 70,38 64,44 L58,50 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </div>

      {/* 手写标注 + 手绘箭头 */}
      <div className="doodle doodle-me" data-depth="20" aria-hidden="true">
        <svg viewBox="0 0 120 90" className="doodle-arrow-svg">
          <path d="M8,12 C40,4 78,14 96,38 C104,49 106,60 102,72" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M92,64 L102,74 L110,62" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="hand">this is me!</span>
      </div>

      {/* 星星贴纸 */}
      <div className="doodle doodle-star1" data-depth="34" aria-hidden="true">
        <svg viewBox="0 0 40 40"><path d="M20,2 C22,14 26,18 38,20 C26,22 22,26 20,38 C18,26 14,22 2,20 C14,18 18,14 20,2 Z" fill="currentColor" /></svg>
      </div>
      <div className="doodle doodle-star2" data-depth="40" aria-hidden="true">
        <svg viewBox="0 0 40 40"><path d="M20,2 C22,14 26,18 38,20 C26,22 22,26 20,38 C18,26 14,22 2,20 C14,18 18,14 20,2 Z" fill="currentColor" /></svg>
      </div>

      {/* 便利贴 */}
      <div className="doodle doodle-note" data-depth="24" aria-hidden="true">
        <span className="hand">code by day,<br />write by night ✳</span>
      </div>

      {/* 花纹胶带 */}
      <span className="tape tape-stripe tape-left" data-depth="30" aria-hidden="true" />
      <span className="tape tape-dot tape-right" data-depth="26" aria-hidden="true" />

      <Postmark />
    </div>
  );
}
