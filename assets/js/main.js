/* ECHO — 动效与交互 */
(function () {
  "use strict";

  const DATA = window.SITE_DATA || { works: [], articles: [] };

  /* ---------- 渲染：作品（精选大卡 + 小卡网格） ---------- */
  function renderWorks() {
    const featuredBox = document.getElementById("workFeatured");
    const gridBox = document.getElementById("workGrid");
    if (!featuredBox || !gridBox) return;

    const feats = DATA.works.filter((w) => w.featured);
    const minis = DATA.works.filter((w) => !w.featured);

    featuredBox.innerHTML = feats
      .map(
        (w, i) => `
      <a class="work-card work-scrap reveal ${i % 2 ? "work-card-flip" : ""}" href="${w.url}" target="_blank" rel="noopener">
        <figure class="work-polaroid">
          <span class="pin" aria-hidden="true"></span>
          <span class="tape tape-top" aria-hidden="true"></span>
          <img src="${w.cover}" alt="${w.title} 界面截图" loading="lazy" />
          <figcaption class="hand">${w.caption || w.en}</figcaption>
        </figure>
        <div class="work-meta">
          <span class="work-tag">${w.tag}</span>
          <h3 class="work-name">${w.title} <em>${w.en}</em></h3>
          <p class="work-desc">${w.desc}</p>
          <span class="work-link">${w.urlLabel} <span class="arrow">&rarr;</span></span>
        </div>
      </a>`
      )
      .join("");

    gridBox.innerHTML = minis
      .map(
        (w) => `
      <a class="work-mini reveal" href="${w.url}" target="_blank" rel="noopener">
        <span class="work-mini-cover"><img src="${w.cover}" alt="${w.title}" loading="lazy" /><span class="tape tape-top" aria-hidden="true"></span></span>
        <span class="work-tag">${w.tag}</span>
        <h4 class="work-mini-name">${w.title} <em>${w.en}</em></h4>
        <span class="work-link">${w.urlLabel} <span class="arrow">&rarr;</span></span>
      </a>`
      )
      .join("");

    // 没有网格项目时隐藏 "more goods" 标注
    document.getElementById("workGridWrap").style.display = minis.length ? "" : "none";
  }

  /* ---------- 渲染：文章（年份分组 + 标签筛选） ---------- */
  let activeTag = "ALL";

  function renderChips() {
    const chipsBox = document.getElementById("wordChips");
    const tags = [...new Set(DATA.articles.map((a) => a.tag))];
    chipsBox.innerHTML = ["ALL", ...tags]
      .map(
        (t) =>
          `<button class="chip ${t === activeTag ? "chip-active" : ""}" data-tag="${t}" role="tab" aria-selected="${t === activeTag}">${
            t === "ALL" ? "全部" : t
          }</button>`
      )
      .join("");
  }

  function renderArticles() {
    const listBox = document.getElementById("wordsList");
    const countBox = document.getElementById("wordCount");
    if (!listBox) return;

    const list = [...DATA.articles].sort((a, b) => (a.date < b.date ? 1 : -1));
    const shown = activeTag === "ALL" ? list : list.filter((a) => a.tag === activeTag);

    // 按年份分组
    const groups = {};
    shown.forEach((a) => {
      const y = a.date.slice(0, 4);
      (groups[y] = groups[y] || []).push(a);
    });

    listBox.innerHTML = Object.keys(groups)
      .sort((a, b) => (a < b ? 1 : -1))
      .map(
        (year) => `
      <div class="word-year-wrap">
        <div class="word-year hand">${year} <svg viewBox="0 0 60 12" class="scribble" aria-hidden="true"><path d="M2,8 C14,3 26,10 38,5 C46,2 52,6 58,4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>
        ${groups[year]
          .map(
            (a) => `
        <a class="word-row reveal" href="${a.url}">
          <span class="word-date">${a.date.replace(/-/g, " · ")}</span>
          <div class="word-body">
            <h3 class="word-title">${a.title}</h3>
            <p class="word-excerpt">${a.excerpt}</p>
          </div>
          <span class="word-read">${a.read} · ${a.tag}</span>
        </a>`
          )
          .join("")}
      </div>`
      )
      .join("");

    countBox.textContent = `${shown.length} 篇${activeTag === "ALL" ? "" : " · " + activeTag}`;
    observeReveals();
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
  renderWorks();
  if (document.getElementById("wordChips")) {
    renderChips();
    renderArticles();
    document.getElementById("wordChips").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      activeTag = btn.dataset.tag;
      renderChips();
      renderArticles();
    });
  }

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
