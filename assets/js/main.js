/* ECHO — 动效与交互 */
(function () {
  "use strict";

  const DATA = window.SITE_DATA || { works: [], articles: [] };

  /* ---------- 渲染：信封里的项目卡 ----------
     图片保持原始宽高比：卡片只锁高度，宽度由 height:auto 决定。
     鼠标悬停时由 CSS 做「抽出 + 放大」效果。 */
  function renderProjects() {
    const box = document.getElementById("envProjects");
    if (!box) return;

    const tilts = [-4, 3.5, -2, 4.5, -3];
    box.insertAdjacentHTML(
      "beforeend",
      DATA.works
        .map(
          (w, i) => `
      <a class="env-card" href="${w.url}" target="_blank" rel="noopener" style="--r:${tilts[i % tilts.length]}deg" aria-label="${w.title} · ${w.en}">
        <img src="${w.cover}" alt="${w.title}" loading="lazy" />
        <span class="env-card-tab">
          <span class="env-card-name">${w.title}</span>
          <span class="env-card-tag">${w.tag}</span>
          <span class="env-card-open" aria-hidden="true">&#8599;</span>
        </span>
      </a>`
        )
        .join("")
    );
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

  /* ---------- 联系表单：先投到服务器留言箱（待审），服务器不在时回退邮件 ---------- */
  const CONTACT_EMAIL = "echowangyue@aliyun.com";

  function initTalkForm() {
    const form = document.getElementById("talkForm");
    if (!form) return;
    const sendBtn = form.querySelector(".talk-send");
    const done = document.getElementById("talkDone");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);

      const failOverToMail = () => {
        // 服务器不可达（本地预览 / 服务重启中）：把内容拼成邮件交给访客的邮件客户端
        const subject = `Hi Echo，来自 ${fd.get("name") || "访客"} 的合作请求`;
        const body = `${fd.get("text") || ""}\n\n—\nName: ${fd.get("name")}\nEmail: ${fd.get("email")}`;
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      };

      sendBtn.disabled = true;
      sendBtn.textContent = "发送中…";
      try {
        const res = await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fd.get("name"),
            email: fd.get("email"),
            text: fd.get("text"),
            website: fd.get("website"), // 蜜罐，正常人为空
          }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || !j.ok) throw new Error(j.error || "发送失败");

        form.reset();
        sendBtn.textContent = "已收到 ✓";
        if (done) done.hidden = false;
        setTimeout(() => {
          sendBtn.disabled = false;
          sendBtn.textContent = "发送";
        }, 4000);
      } catch (err) {
        sendBtn.disabled = false;
        sendBtn.textContent = "发送";
        if (fd.get("text")) failOverToMail(); // 网络不通才退回邮件；用户自己没填好走浏览器原生校验
      }
    });
  }

  /* ---------- 留言墙：拉「已上墙」的留言 + 我的回信 ----------
     服务器不可达时降级为 data.js 里的 pinnedMessages（精选兜底）。 */
  function renderBoardNotes(list, fallbackTip) {
    const box = document.getElementById("boardNotes");
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<p class="board-empty">墙上还没有纸条，来做第一个给我写信的人吧 &#10047;</p>';
      return;
    }
    const tilts = [-2.4, 1.8, -1.2, 2.6, -2, 1.4];
    box.innerHTML =
      (fallbackTip ? '<p class="board-tip">' + fallbackTip + "</p>" : "") +
      list
        .map((m, i) => {
          const r = tilts[i % tilts.length];
          return `
      <article class="bnote reveal" style="--r:${r}deg">
        <span class="bnote-tape" aria-hidden="true"></span>
        <header class="bnote-head">
          <span class="bnote-name">${String(m.name).replace(/[<>&"]/g, "")}</span>
          <span class="bnote-ago">${m.ago || ""}</span>
        </header>
        <p class="bnote-text"></p>
        ${m.reply ? '<div class="bnote-reply"><em>ECHO &#10047; 回信</em><p></p></div>' : ""}
      </article>`;
        })
        .join("");

    // 文本走 textContent，避免任何富字符破坏结构
    box.querySelectorAll(".bnote").forEach((el, i) => {
      el.querySelector(".bnote-text").textContent = list[i].text;
      const rp = el.querySelector(".bnote-reply p");
      if (rp) rp.textContent = list[i].reply;
    });
    observeReveals();
  }

  function initBoard() {
    const box = document.getElementById("boardNotes");
    if (!box) return;
    const pinned = (DATA.pinnedMessages || []).slice(0, 3);

    const load = () =>
      fetch("/api/messages/public")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j) => {
          const list = (j.list || []).slice(0, 12);
          renderBoardNotes(list.length ? list : pinned);
        })
        .catch(() => {
          renderBoardNotes(pinned);
        });

    load();
    // 后台审核/取下后切回前台时，立即看到最新留言墙（仅隐藏→可见的瞬间拉一次，不轮询）
    const refresh = () => {
      if (!document.hidden) fetch("/api/messages/public").then((r) => r.ok ? r.json() : null).then((j) => {
        if (!j) return;
        const list = (j.list || []).slice(0, 12);
        if (list.length) renderBoardNotes(list);
      }).catch(() => {});
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
    window.addEventListener("focus", refresh);
  }

  /* ---------- 页脚二维码：移动端点按弹窗，桌面端悬停小卡 + 点击弹窗 ---------- */
  function initQrModal() {
    const modal = document.getElementById("qrModal");
    if (!modal) return;
    const img = modal.querySelector(".qr-img");
    const name = modal.querySelector(".qr-name");
    const meta = modal.querySelector(".qr-meta");

    const open = (btn) => {
      img.src = btn.dataset.qr;
      img.alt = `${btn.dataset.name}二维码`;
      name.textContent = btn.dataset.name;
      meta.textContent = btn.dataset.meta;
      modal.hidden = false;
      document.body.classList.add("qr-open");
    };
    const close = () => {
      modal.hidden = true;
      document.body.classList.remove("qr-open");
    };

    document.querySelectorAll(".pill-qr").forEach((btn) => {
      btn.addEventListener("click", () => open(btn));
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    modal.querySelector(".qr-close").addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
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

  /* ---------- 返回顶部 ----------
     原生 #top 跳转有两个坑：① 目标元素若挂在 fixed 导航上，浏览器算出的目标位置等于当前滚动位置，点了不动；
     ② URL 里已经是 #top 时 hash 没变化，再点一次也不会滚动。这里统一接管，保证每次点击都真的回到顶部。 */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function scrollToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    try {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (err) {
      /* file:// 等环境不支持时不处理，滚动已完成 */
    }
  }

  function initBackToTop() {
    document.querySelectorAll('a[href="#top"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        // 保留「新标签页打开」等原生行为
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollToTop();
      });
    });
  }

  /* ---------- 跑马灯 ----------
     只有一份文本时，两份拼起来可能还比屏幕窄，滚到一半右侧就空了（看起来像「从中间往左滑」）。
     这里按容器宽度把文本复制够一组（保证比屏幕宽），再复制第二组接在末尾，
     于是 translateX(-50%) 退掉的正好是一整组，首尾永远无缝、任何时刻都铺满整行。 */
  function initMarquee() {
    const track = document.getElementById("marqueeTrack");
    if (!track) return;
    const base = track.querySelector(".marquee-item");
    if (!base) return;

    const source = base.outerHTML;
    const SPEED = 40; // px / 秒，跟原 26s≈27px/s 相比略快一点，滚动感更清楚

    const build = () => {
      const boxW = track.parentElement.clientWidth;
      if (!boxW) return;

      // 先量单份宽度
      track.innerHTML = source;
      const unitW = track.firstElementChild.getBoundingClientRect().width || 1;

      // 一组至少要比容器宽，滚动时才不会露出空白
      const perGroup = Math.ceil(boxW / unitW) + 1;
      const group = source.repeat(perGroup);

      track.innerHTML = group + group; // 两组：滚完一组，第二组正好接上
      track.style.animationDuration = `${(unitW * perGroup / SPEED).toFixed(2)}s`;
    };

    build();
    let timer = null;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(build, 200);
    });
  }

  /* ---------- 小花鼠标拖尾：路过之处绽放小花，随后渐隐 ---------- */
  function initFlowerTrail() {
    // 只在有真实鼠标指针的设备上生效；尊重系统"减少动态"设置
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const MAX = 36;          // 场上同时存在的小花上限，超出先摘最早的一朵
    const GAP_MS = 36;       // 两次撒花的最小间隔
    const GAP_PX = 26;       // 两次撒花的最小移动距离（保证"路过"才有花，悬停不刷屏）
    let lastX = -1, lastY = -1, lastT = 0;

    document.addEventListener("pointermove", (e) => {
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (now - lastT < GAP_MS && dist < GAP_PX) return;
      lastX = e.clientX; lastY = e.clientY; lastT = now;
      spawn(e.clientX, e.clientY);
    }, { passive: true });

    function spawn(x, y) {
      const live = document.querySelectorAll(".ftrail");
      if (live.length >= MAX) live[0].remove();

      const f = document.createElement("span");
      f.className = "ftrail";
      const size = 11 + Math.random() * 15; // 11~26px，大小错落
      f.style.width = f.style.height = size.toFixed(1) + "px";
      f.style.left = x + "px";
      f.style.top = y + "px";
      f.style.setProperty("--rot", (Math.random() * 140 - 70).toFixed(0) + "deg");
      document.body.appendChild(f);
      f.addEventListener("animationend", () => f.remove());
    }
  }

  /* ---------- 渲染 ---------- */
  renderProjects();
  renderWordPolaroids();
  initMarquee();
  initTalkForm();
  initBoard();
  initQrModal();
  initBackToTop();
  initFlowerTrail();

  /* ---------- 滚动状态：导航底色 + 固定「返回顶部」按钮显隐 ---------- */
  const nav = document.querySelector(".nav");
  const toTopBtn = document.getElementById("toTop");
  const footerEl = document.querySelector(".footer-new");

  function syncScrollUI() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 40);

    if (toTopBtn) {
      // 滚过首屏就浮出，滚到底部也保持在场
      const show = y > window.innerHeight * 0.9;
      toTopBtn.classList.toggle("is-on", show);
      toTopBtn.tabIndex = show ? 0 : -1;
      toTopBtn.setAttribute("aria-hidden", show ? "false" : "true");
    }
  }

  if (toTopBtn) toTopBtn.addEventListener("click", scrollToTop);
  window.addEventListener("scroll", syncScrollUI, { passive: true });
  window.addEventListener("resize", syncScrollUI);
  syncScrollUI();

  observeReveals();

  /* ---------- Hero 拼贴：鼠标视差 ---------- */
  const collage = document.getElementById("heroCollage");
  // 只在精细指针设备上启用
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
