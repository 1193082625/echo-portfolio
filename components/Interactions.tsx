"use client";

/* ============================================================
   全站交互 — 从原 assets/js/main.js 逐条迁移：
   reveal 滚动渐现 / 跑马灯复制 / 鼠标小花拖尾 / 返回顶部 /
   二维码弹窗 / 导航滚动态 / Hero 视差 / 首屏入场时序
   所有 DOM class 与 style 操作与原脚本一致，保证效果不丢。
   ============================================================ */
import { useEffect } from "react";

export default function Interactions() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ---------- 滚动渐现 ---------- */
    let io: IntersectionObserver | null = null;
    const revealEls = () => document.querySelectorAll<HTMLElement>(".reveal:not(.visible)");

    function observeReveals() {
      if (!io) {
        io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const parent = entry.target.parentElement;
                const sibs = parent
                  ? Array.from(parent.querySelectorAll<HTMLElement>(":scope > .reveal"))
                  : [];
                const idx = sibs.indexOf(entry.target as HTMLElement);
                (entry.target as HTMLElement).style.transitionDelay = `${Math.max(idx, 0) * 90}ms`;
                entry.target.classList.add("visible");
                io?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
        );
      }
      revealEls().forEach((el) => io!.observe(el));
    }

    // 动态渲染的留言墙节点也要纳入观察
    const mo = new MutationObserver(() => observeReveals());
    mo.observe(document.body, { childList: true, subtree: true });

    /* ---------- 返回顶部 ---------- */
    function scrollToTop() {
      window.scrollTo({ top: 0, left: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {
        /* file:// 等环境不支持时不处理 */
      }
    }

    document.querySelectorAll<HTMLAnchorElement>('a[href="#top"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        scrollToTop();
      });
    });

    const toTopBtn = document.getElementById("toTop");
    if (toTopBtn) toTopBtn.addEventListener("click", scrollToTop);

    /* ---------- 跑马灯 ---------- */
    const track = document.getElementById("marqueeTrack");
    if (track) {
      const base = track.querySelector<HTMLElement>(".marquee-item");
      if (base) {
        const source = base.outerHTML;
        const SPEED = 40;
        const build = () => {
          const boxW = track.parentElement?.clientWidth || 0;
          if (!boxW) return;
          track.innerHTML = source;
          const unitW = track.firstElementChild?.getBoundingClientRect().width || 1;
          const perGroup = Math.ceil(boxW / unitW) + 1;
          const group = source.repeat(perGroup);
          track.innerHTML = group + group;
          track.style.animationDuration = `${(unitW * perGroup / SPEED).toFixed(2)}s`;
        };
        build();
        let timer: ReturnType<typeof setTimeout> | null = null;
        const onResize = () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(build, 200);
        };
        window.addEventListener("resize", onResize);
        // cleanup 里统一移除
        (track as HTMLElement & { _onResize?: () => void })._onResize = onResize;
      }
    }

    /* ---------- 鼠标小花拖尾 ---------- */
    let flowerCleanup: (() => void) | null = null;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion.matches) {
      const MAX = 36, GAP_MS = 36, GAP_PX = 26;
      let lastX = -1, lastY = -1, lastT = 0;

      const spawn = (x: number, y: number) => {
        const live = document.querySelectorAll(".ftrail");
        if (live.length >= MAX) live[0].remove();
        const f = document.createElement("span");
        f.className = "ftrail";
        const size = 11 + Math.random() * 15;
        f.style.width = f.style.height = size.toFixed(1) + "px";
        f.style.left = x + "px";
        f.style.top = y + "px";
        f.style.setProperty("--rot", (Math.random() * 140 - 70).toFixed(0) + "deg");
        document.body.appendChild(f);
        f.addEventListener("animationend", () => f.remove());
      };
      const onMove = (e: PointerEvent) => {
        const now = performance.now();
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        if (now - lastT < GAP_MS && dist < GAP_PX) return;
        lastX = e.clientX; lastY = e.clientY; lastT = now;
        spawn(e.clientX, e.clientY);
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      flowerCleanup = () => document.removeEventListener("pointermove", onMove);
    }

    /* ---------- 二维码弹窗 ---------- */
    const modal = document.getElementById("qrModal");
    let qrCleanup: (() => void) | null = null;
    if (modal) {
      const img = modal.querySelector<HTMLImageElement>(".qr-img")!;
      const name = modal.querySelector<HTMLElement>(".qr-name")!;
      const meta = modal.querySelector<HTMLElement>(".qr-meta")!;
      const open = (btn: HTMLButtonElement) => {
        img.src = btn.dataset.qr || "";
        img.alt = `${btn.dataset.name || ""}二维码`;
        name.textContent = btn.dataset.name || "";
        meta.textContent = btn.dataset.meta || "";
        modal.hidden = false;
        document.body.classList.add("qr-open");
      };
      const close = () => {
        modal.hidden = true;
        document.body.classList.remove("qr-open");
      };
      const btns = Array.from(document.querySelectorAll<HTMLButtonElement>(".qr-trigger"));
      const clickHandlers = new Map<HTMLButtonElement, () => void>();
      btns.forEach((b) => {
        const onClick = () => open(b);
        clickHandlers.set(b, onClick);
        b.addEventListener("click", onClick);
      });
      const onModalClick = (e: MouseEvent) => { if (e.target === modal) close(); };
      const closeBtn = modal.querySelector<HTMLButtonElement>(".qr-close");
      closeBtn?.addEventListener("click", close);
      const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !modal.hidden) close(); };
      modal.addEventListener("click", onModalClick);
      document.addEventListener("keydown", onKey);
      qrCleanup = () => {
        btns.forEach((b) => {
          const onClick = clickHandlers.get(b);
          if (onClick) b.removeEventListener("click", onClick);
        });
        modal.removeEventListener("click", onModalClick);
        document.removeEventListener("keydown", onKey);
      };
    }

    /* ---------- 滚动状态：导航底色 + 返回顶部显隐 ---------- */
    const nav = document.querySelector(".nav");
    function syncScrollUI() {
      const y = window.scrollY;
      if (nav) nav.classList.toggle("scrolled", y > 40);
      if (toTopBtn) {
        const show = y > window.innerHeight * 0.9;
        toTopBtn.classList.toggle("is-on", show);
        toTopBtn.tabIndex = show ? 0 : -1;
        toTopBtn.setAttribute("aria-hidden", show ? "false" : "true");
      }
    }
    window.addEventListener("scroll", syncScrollUI, { passive: true });
    window.addEventListener("resize", syncScrollUI);
    syncScrollUI();

    observeReveals();

    /* ---------- Hero 拼贴鼠标视差 ---------- */
    let parallaxCleanup: (() => void) | null = null;
    const collage = document.getElementById("heroCollage");
    if (collage && window.matchMedia("(pointer: fine)").matches) {
      const layers = collage.querySelectorAll<HTMLElement>("[data-depth]");
      let targetX = 0, targetY = 0, curX = 0, curY = 0, rafId: number | null = null;

      const render = () => {
        curX += (targetX - curX) * 0.06;
        curY += (targetY - curY) * 0.06;
        layers.forEach((el) => {
          const d = parseFloat(el.dataset.depth || "10") || 10;
          el.style.translate = `${(-curX * d).toFixed(2)}px ${(-curY * d).toFixed(2)}px`;
        });
        if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
          rafId = requestAnimationFrame(render);
        } else {
          rafId = null;
        }
      };
      const onMouse = (e: MouseEvent) => {
        targetX = e.clientX / window.innerWidth - 0.5;
        targetY = e.clientY / window.innerHeight - 0.5;
        if (rafId === null) rafId = requestAnimationFrame(render);
      };
      window.addEventListener("mousemove", onMouse);
      parallaxCleanup = () => {
        window.removeEventListener("mousemove", onMouse);
        if (rafId !== null) cancelAnimationFrame(rafId);
      };
    }

    /* ---------- 首屏入场时序 ---------- */
    const heroReveals = document.querySelectorAll<HTMLElement>(".hero .reveal");
    heroReveals.forEach((el, i) => {
      el.style.transitionDelay = `${250 + i * 140}ms`;
      el.classList.add("visible");
    });

    return () => {
      mo.disconnect();
      flowerCleanup?.();
      qrCleanup?.();
      parallaxCleanup?.();
      io?.disconnect();
      window.removeEventListener("scroll", syncScrollUI);
      window.removeEventListener("resize", syncScrollUI);
      if (track) {
        const h = (track as HTMLElement & { _onResize?: () => void })._onResize;
        if (h) window.removeEventListener("resize", h);
      }
    };
  }, []);

  return null;
}
