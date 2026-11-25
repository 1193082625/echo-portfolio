/* 顶部导航 — 结构逐字对应原 index.html 的 <header class="nav"> */
export default function SiteChrome() {
  return (
    <header className="nav">
      <a className="nav-brand" href="#top">
        <span className="nav-avatar">
          <img src="/assets/img/me-2.jpg" alt="Echo" />
        </span>
        <span className="nav-name">
          ECHO<br />
          <em>front-end &amp; words</em>
        </span>
      </a>
      <nav className="nav-links" aria-label="主导航">
        <a href="#about">ABOUT ME</a>
        <a href="#services">SERVICES</a>
        <a href="#work">MY WORK</a>
      </nav>
      <a className="nav-cta" href="#contact">
        CONTACT ME <span className="arrow">→</span>
      </a>
    </header>
  );
}
