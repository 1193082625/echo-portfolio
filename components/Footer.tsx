/* 页脚 — 二维码小卡 + 版权信息。弹窗交互由 Interactions 接管 */
export default function Footer() {
  return (
    <>
      <footer className="footer-new">
        <div className="footer-pills">
          <button
            className="pill pill-qr qr-trigger"
            type="button"
            data-qr="/assets/img/qr-xhs.jpg"
            data-name="小红书"
            data-meta="小红书号 918459537 · 照临"
          >
            小红书
            <span className="qr-pop" aria-hidden="true">
              <img src="/assets/img/qr-xhs.jpg" alt="" />
              <em>小红书号 918459537</em>
            </span>
          </button>
          <button
            className="pill pill-qr qr-trigger"
            type="button"
            data-qr="/assets/img/qr-wechat.jpg"
            data-name="公众号"
            data-meta="微信扫码关注"
          >
            公众号
            <span className="qr-pop" aria-hidden="true">
              <img src="/assets/img/qr-wechat.jpg" alt="" />
              <em>微信扫码关注</em>
            </span>
          </button>
        </div>
        <div className="footer-meta">
          <span>code &amp; words, made by Echo ✳</span>
          <span>All rights reserved — &copy; 2026 ECHO</span>
        </div>
      </footer>

      <button className="to-top" id="toTop" type="button" aria-label="返回页面顶部">
        <span aria-hidden="true">↑</span>TOP
      </button>

      <div className="qr-modal" id="qrModal" hidden>
        <div className="qr-card" role="dialog" aria-modal="true" aria-label="二维码">
          <span className="qr-tape" aria-hidden="true" />
          <button className="qr-close" type="button" aria-label="关闭">×</button>
          <img className="qr-img" src="" alt="二维码" />
          <strong className="qr-name" />
          <span className="qr-meta" />
        </div>
      </div>
    </>
  );
}
