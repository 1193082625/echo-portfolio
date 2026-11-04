/* ECHO — 动效与交互 */
(function () {
  "use strict";

  const DATA = window.SITE_DATA || { works: [], articles: [] };

  /* ---------- 渲染：项目横滑卡（SERVICES 下方） ---------- */
  function renderProjects() {
    const track = document.getElementById("projTrack");
    if (!track) return;

    track.innerHTML = DATA.works
      .map(
        (w) => `
      <a class="proj-card reveal" href="${w.url}" target="_blank" rel="noopener">
        <span class="proj-cover"><img src="${w.cover}" alt="${w.title}" loading="lazy" /><span class="proj-badge" aria-hidden="true">&#8599;</span></span>
        <span class="proj-name">${w.title}</span>
        <span class="proj-sub">${w.en}</span>
        <span class="proj-role">${w.tag}</span>
      </a>`
      )
      .join("") + `
      <div class="proj-card proj-card-soon reveal" aria-hidden="true">
        <span class="proj-cover"><span class="proj-soon-inner hand">next departure<br />loading&hellip; &#10047;</span></span>
        <span class="proj-name">COMING SOON</span>
        <span class="proj-sub">下一个项目在路上</span>
      </div>`;
  }

  /* ---------- 项目横滑：PREVIOUS / NEXT ---------- */
  function initProjNav() {
    const track = document.getElementById("projTrack");
    const prev = document.getElementById("projPrev");
    const next = document.getElementById("projNext");
    if (!track || !prev || !next) return;
    const step = () => Math.min(track.clientWidth * 0.8, 640);
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  }

  /* ---------- 渲染：文章拍立得 ---------- */
  function renderWordPolaroids() {
    const box = document.getElementById("wordPolaroids");
    if (!box) return;
    box.innerHTML = DATA.articles
      .map(
        (a, i) => `
      <a class="wpol reveal" href="${a.url}" style="--r:${[-6, 3, -2][i % 3]}deg">
        <span class="wpol-img"><img src="${a.cover}" alt="" loading="lazy" /></span>
        <span class="wpol-caption">${a.title}</span>
        <span class="wpol-meta">${a.date.replace(/-/g, " · ")} · ${a.read}</span>
      </a>`
      )
      .join("");
  }

  /* ---------- 联系表单：mailto ---------- */
  function initTalkForm() {
    const form = document.getElementById("talkForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const subject = `Hi Echo，来自 ${fd.get("name") || "访客"} 的合作请求`;
      const body = `${fd.get("text") || ""}\n\n—\nName: ${fd.get("name")}\nEmail: ${fd.get("email")}`;
      window.location.href = `mailto:hello@echocanoe.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- 滚动渐现（需在渲染前定义，供渲染函数调用） ---------- */
  let io = null;
  const revealEls = () => document.querySelectorAll(".reveal:not(.visible)");

  function observeReveals() {
    if (!io) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const sibs = Array.from(entry.target.parentElement.querySelectorAll(":scope > .reveal"));
              const idx = sibs.indexOf(entry.target);
              entry.target.style.transitionDelay = `${Math.max(idx, 0) * 90}ms`;
              entry.target.classList.add("visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
    }
    revealEls().forEach((el) => io.observe(el));
  }

  /* ---------- 渲染 ---------- */
  renderProjects();
  renderWordPolaroids();
  initProjNav();
  initTalkForm();

  /* ---------- 导航滚动态 ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  observeReveals();

  /* ---------- Hero 拼贴：鼠标视差 ---------- */
  const collage = document.getElementById("heroCollage");
  if (collage && window.matchMedia("(pointer: fine)").matches) {
    const layers = collage.querySelectorAll("[data-depth]");
    let targetX = 0, targetY = 0, curX = 0, curY = 0, rafId = null;

    const render = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      layers.forEach((el) => {
        const d = parseFloat(el.dataset.depth) || 10;
        el.style.translate = `${(-curX * d).toFixed(2)}px ${(-curY * d).toFixed(2)}px`;
      });
      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = e.clientY / window.innerHeight - 0.5;
      if (rafId === null) rafId = requestAnimationFrame(render);
    });
  }

  /* ---------- 首屏入场时序 ---------- */
  window.addEventListener("load", () => {
    document.querySelectorAll(".hero .reveal").forEach((el, i) => {
      el.style.transitionDelay = `${250 + i * 140}ms`;
      el.classList.add("visible");
    });
  });
})();
