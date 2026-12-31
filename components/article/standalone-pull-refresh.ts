import { PULL_REFRESH_TIMING, REQUEST_OPTIONS, REQUEST_SCENARIOS } from "./pull-refresh-timing";

export const STANDALONE_PULL_REFRESH = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>液态下拉刷新</title>
<style>
* { box-sizing: border-box; }
body { max-width: 560px; margin: 24px auto; padding: 0 16px; color: #17202a; font: 16px/1.5 system-ui, sans-serif; }
h1 { font-size: 21px; }
.panel { --pull: 0px; --liquid: #327acb; border: 1px solid #bcc9d8; border-radius: 12px; overflow: hidden; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 2px solid var(--liquid); }
.viewport { position: relative; overflow: hidden; background: #eef4fa; touch-action: none; user-select: none; }
.bridge, .drop { position: absolute; left: 50%; pointer-events: none; }
.bridge { top: -1px; width: 160px; height: 150px; fill: var(--liquid); transform-origin: center top; transform: translateX(-50%) scaleY(1); transition: transform ${PULL_REFRESH_TIMING.bridgeRetractMs}ms ease-out; }
.viewport[data-retracted="true"] .bridge { transform: translateX(-50%) scaleY(0); }
.drop { top: -42px; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: var(--liquid); color: white; transform: translate(-50%, var(--pull)); }
.feed { position: relative; margin: 0; padding: 0 16px; list-style: none; background: white; transform: translateY(var(--pull)); }
.feed li { padding: 13px 0; }
.feed li + li { border-top: 1px solid #dde5ee; }
.feed, .drop { transition: transform ${PULL_REFRESH_TIMING.listSettleMs}ms cubic-bezier(.22,.86,.24,1); }
.viewport[data-closing="true"] :is(.feed, .drop) { transition-duration: ${PULL_REFRESH_TIMING.listCloseMs}ms; }
.viewport[data-dragging="true"] :is(.bridge, .feed, .drop) { transition: none; }
.spinner { width: 18px; height: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: spin 700ms linear infinite; }
.spinner[hidden] { display: none; }
@keyframes spin { to { transform: rotate(360deg); } }
.controls, .status { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; }
.status { justify-content: space-between; }
button, select { font: inherit; }
pre { padding: 12px; background: #eef4fa; white-space: pre-wrap; }
@media (prefers-reduced-motion: reduce) {
  .viewport :is(.bridge, .feed, .drop) { transition: none !important; }
  .spinner { animation: none; }
}
</style>
</head>
<body>
<h1>液态下拉刷新</h1>
<div class="panel" id="panel">
  <header><strong>前端美学派</strong><span>文章列表</span></header>
  <div class="viewport" id="viewport">
    <svg class="bridge" viewBox="0 0 160 150" aria-hidden="true"><path id="bridge"></path></svg>
    <div class="drop" aria-hidden="true"><span id="badge">↓</span><span id="spinner" class="spinner" hidden></span></div>
    <ol class="feed" id="feed">
      <li>05　让元素在三维空间里运动</li><li>04　平移、旋转与缩放</li>
      <li>03　如何选择动画的实现方式？</li><li>02　时间与缓动函数</li>
    </ol>
  </div>
</div>
<div class="status"><span id="status" role="status">按住列表向下拖动</span><output id="distance">0 / 96 px</output></div>
<div class="controls"><button type="button" id="simulate">模拟下拉</button><button type="button" id="retract">越过后撤回</button></div>
<div class="controls">
  <label><input id="connection" type="checkbox" checked> 液滴连接</label>
  <label><input id="resistance" type="checkbox" checked> 下拉阻力</label>
  <label>模拟请求 <select id="request">${REQUEST_OPTIONS.map((option) => `<option${option === "正常 · 1.1 s" ? " selected" : ""}>${option}</option>`).join("")}</select></label>
  <button type="button" id="reset">重置默认参数</button>
</div>
<pre><code id="css">--pull: 0px;
transform: translateY(var(--pull));</code></pre>
<script>
const get = (id) => document.getElementById(id);
const panel = get("panel");
const viewport = get("viewport");
const bridge = get("bridge");
const feed = get("feed");
const originalRows = Array.from(feed.children);
const threshold = 96;
const scenarios = ${JSON.stringify(REQUEST_SCENARIOS)};
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let pointer = null;
let frame = null;
let timer = null;

function showBadge(symbol, loading = false) {
    get("badge").textContent = symbol;
    get("badge").hidden = loading;
    get("spinner").hidden = !loading;
}

function showPull(pull) {
    const value = Number(pull.toFixed(2));
    panel.style.setProperty("--pull", value + "px");
    get("distance").textContent = Math.floor(pull) + " / 96 px";
    get("css").textContent = "--pull: " + value + "px;\\ntransform: translateY(var(--pull));";
}

function drawBridge(pull) {
    if (pull < 24) {
        bridge.setAttribute("d", "M0 0H160Q80 " + (pull * 1.55) + " 0 0Z");
        return;
    }

    const y = pull - 23;
    const halfWidth = 18 - 14 * Math.min(1, pull / threshold);
    const top = Math.min(32, y * 0.6);
    const bottom = Math.max(0, y - 17);
    const right = 80 + halfWidth;
    const left = 80 - halfWidth;
    bridge.setAttribute("d", [
        "M0 0H160",
        "C106 1 " + right + " " + (top * 0.25) + " " + right + " " + top,
        "C" + right + " " + bottom + " 98 " + (y - 15) + " 98 " + y,
        "A18 18 0 0 1 62 " + y,
        "C62 " + (y - 15) + " " + left + " " + bottom + " " + left + " " + top,
        "C" + left + " " + (top * 0.25) + " 54 1 0 0Z"
    ].join(" "));
}

function begin() {
    viewport.dataset.dragging = "true";
    viewport.dataset.retracted = "false";
    viewport.dataset.closing = "false";
    move(0);
}

function move(pull) {
    showPull(pull);
    drawBridge(pull);
    const armed = pull >= threshold;
    showBadge(armed ? "↑" : "↓");
    get("status").textContent = armed ? "松手刷新" : "继续向下拖动";
}

function release(pull, released) {
    drawBridge(pull);
    viewport.dataset.dragging = "false";
    viewport.dataset.retracted = "true";
    if (!released || pull < threshold) {
        showPull(0);
        get("status").textContent = "按住列表向下拖动";
        return;
    }

    const { durationMs, succeeds } = scenarios[get("request").value];
    showPull(68);
    showBadge("", true);
    get("status").textContent = "刷新中…";
    timer = setTimeout(() => {
        showBadge(succeeds ? "✓" : "!");
        if (succeeds) feed.prepend(feed.lastElementChild);
        get("status").textContent = succeeds ? "刷新成功" : "刷新失败，可再次下拉";
        timer = setTimeout(() => {
            viewport.dataset.closing = "true";
            showPull(0);
            timer = setTimeout(() => {
                timer = null;
            }, reducedMotion.matches ? 0 : ${PULL_REFRESH_TIMING.listCloseMs});
        }, ${PULL_REFRESH_TIMING.resultHoldMs});
    }, durationMs);
}

function getPull(distance) {
    const raw = Math.max(0, distance);
    return Math.min(144, get("resistance").checked ? Math.min(raw, 48) + Math.max(0, raw - 48) * 0.55 : raw);
}

viewport.addEventListener("pointerdown", (event) => {
    if (pointer || frame !== null || timer !== null || !event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, y: event.clientY };
    viewport.setPointerCapture(event.pointerId);
    begin();
});
viewport.addEventListener("pointermove", (event) => {
    if (pointer?.id === event.pointerId) move(getPull(event.clientY - pointer.y));
});
function endPointer(event) {
    if (pointer?.id !== event.pointerId) return;
    const released = event.type === "pointerup";
    const pull = getPull(event.clientY - pointer.y);
    pointer = null;
    release(pull, released);
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, endPointer);
}

function simulate(retract) {
    if (pointer || frame !== null || timer !== null) return;
    const finalPull = retract ? 64 : 120;
    if (reducedMotion.matches) {
        release(finalPull, true);
        return;
    }

    begin();
    let startedAt;
    function tick(now) {
        startedAt ??= now;
        const elapsed = now - startedAt;
        const end = retract ? 1020 : 740;
        if (elapsed >= end) {
            frame = null;
            release(finalPull, true);
            return;
        }

        const pull = elapsed < 560
            ? 120 * elapsed / 560
            : elapsed < 740 ? 120 : 120 - 56 * (elapsed - 740) / 280;
        move(pull);
        frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
}

get("simulate").onclick = () => simulate(false);
get("retract").onclick = () => simulate(true);
get("connection").onchange = (event) => {
    bridge.parentElement.style.visibility = event.currentTarget.checked ? "visible" : "hidden";
};
get("reset").onclick = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    if (timer !== null) clearTimeout(timer);
    frame = timer = pointer = null;
    get("connection").checked = true;
    get("resistance").checked = true;
    get("request").value = "正常 · 1.1 s";
    bridge.parentElement.style.visibility = "visible";
    feed.replaceChildren(...originalRows);
    begin();
    release(0, false);
};
</script>
</body>
</html>`;
