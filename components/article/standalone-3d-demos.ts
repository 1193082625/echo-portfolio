import { CUBE_FACES } from "./cube-faces";

const baseCss = `
* { box-sizing: border-box; }
body { margin: 24px auto; padding: 0 16px; max-width: 900px; color: #16181d; font: 15px/1.5 system-ui, sans-serif; }
h1 { font-size: 20px; }
.scene { display: grid; place-items: center; position: relative; min-height: 240px; border-radius: 8px; background: #f4f5f7; }
.grid { background-color: #fafafa; background-image: linear-gradient(to right, #e7ebf0 1px, transparent 1px), linear-gradient(to bottom, #e7ebf0 1px, transparent 1px); background-size: 26px 26px; background-position: center; }
.columns { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 12px; text-align: center; }
figure { margin: 0; } figcaption { margin: 8px 0; }
.range { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 12px 0; }
input[type=range] { grid-column: 1 / -1; width: 100%; margin: 0; accent-color: #397cf1; }
button { border: 1px solid #d8dde5; border-radius: 999px; background: white; padding: 8px 14px; color: inherit; cursor: pointer; }
button[aria-pressed=true] { background: #eaf1ff; border-color: #6195fa; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
pre { padding: 12px; background: #f4f5f7; white-space: pre-wrap; }
.plane, .face { display: grid; place-items: center; border: 1px solid #5083fa; background: #b8d6f8; color: #1e40af; font-weight: 700; }
.plane { width: 84px; aspect-ratio: 1; border-radius: 4px; }
.cube { position: relative; width: var(--edge); aspect-ratio: 1; transform-style: preserve-3d; }
.face { position: absolute; inset: 0; background: var(--face-color); border-color: #ffffffbf; color: var(--face-ink, white); }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } .playback { display: none; } }
`;

function page(title: string, markup: string, css = "", script = "") {
    return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${baseCss}${css}</style>
<h1>${title}</h1>
${markup}
${script ? `<script>
const get = (id) => document.getElementById(id);
const value = (id) => get(id).valueAsNumber;
${script.trim()}
</script>` : ""}
</html>`;
}

function range(id: string, label: string, min: number, max: number, value: number, unit: string, step = 1) {
    return `<div class="range"><label for="${id}">${label}</label><output id="${id}-reading" for="${id}">${value}${unit}</output><input id="${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}" data-unit="${unit}"></div>`;
}

const listen = `
function resetRanges() {
    for (const input of document.querySelectorAll("input[type=range]")) input.value = input.defaultValue;
    update();
}
document.querySelectorAll("input[type=range]").forEach((input) => input.addEventListener("input", update));
function readings() {
    for (const input of document.querySelectorAll("input[type=range]")) {
        get(input.id + "-reading").value = input.value + input.dataset.unit;
    }
}
update();`;

const colors = ["#60a5fa", "#8b5cf6", "#14b8a6", "#2563eb", "#0ea5e9", "#64748b"];
const faceLabels = ["前", "后", "左", "右", "上", "下"];

function faces(labels: readonly string[], palette = colors) {
    return CUBE_FACES.map(({ rotation }, index) =>
        `<div class="face" style="--face-color:${palette[index]};transform:${rotation} translateZ(var(--depth))">${labels[index] ?? ""}</div>`
    ).join("\n");
}

function comparison(label: string, contents: string, attributes = "") {
    return `<figure><div class="scene" ${attributes}>${contents}</div><figcaption>${label}</figcaption></figure>`;
}

const flipCss = `
.flip { position: relative; width: 168px; height: 232px; transform-style: preserve-3d; transition: transform .6s; }
.flip > div { position: absolute; inset: 0; display: grid; place-content: center; padding: 20px; border-radius: 16px; backface-visibility: hidden; background: linear-gradient(145deg,#e6f2ff,#93c5fd); color: #1e3a8a; }
.flip > div + div { transform: rotateY(180deg); background: #1e3a8a; color: white; }
.flip[data-flipped=true] { transform: rotateY(180deg); }
`;

const spinCss = `
.spin { --edge: 104px; --depth: calc(var(--edge) / 2); transform: rotateX(-25deg) rotateY(15deg); animation: spin 8s linear infinite; }
.spin .face { backface-visibility: hidden; }
@keyframes spin { to { transform: rotateX(-25deg) rotateY(375deg); } }
`;

const carousel = [1, 2, 3, 4, 5].map((number, index) =>
    `<span style="transform:rotateY(${index * 72}deg) translateZ(42px)">${number}</span>`
).join("");

export const STANDALONE_3D_DEMOS = {
    Intro3DShowcase: page("三维动画展示",
        `<div class="columns">
${comparison("卡片翻转", '<div class="flip intro-flip"><div>B</div><div>A</div></div>')}
${comparison("立方体旋转", `<div class="cube spin small">${faces([])}</div>`)}
${comparison("立体轮播", `<div class="carousel">${carousel}</div>`)}
</div>`,
        flipCss + spinCss + `
.scene { min-height: 160px; perspective: 500px; }
.intro-flip { width: min(72px, 90%); height: 98px; animation: flip 4s ease-in-out infinite; }
.intro-flip > div { padding: 0; border-radius: 6px; font-size: 24px; font-weight: 700; }
.small { --edge: 54px; }
.carousel { position: relative; width: min(46px, 78%); height: 64px; transform-style: preserve-3d; transform: rotateY(-72deg); animation: carousel 8s linear infinite; }
.carousel span { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 4px; background: linear-gradient(145deg,#bfdbfe,#60a5fa); color: #1e3a8a; backface-visibility: hidden; }
@keyframes flip { 45%, 70% { transform: rotateY(180deg); } }
@keyframes carousel { to { transform: rotateY(288deg); } }
`),
    Transform3DLabDemo: page("三维空间变换",
        `<div class="scene grid"><div class="axes" aria-hidden="true"></div><div class="reference"></div><div class="plane" id="plane">CSS</div></div>
<div class="actions"><button id="rotate" aria-pressed="true">旋转</button><button id="translate" aria-pressed="false">平移</button></div>
<div id="angles">${["X", "Y", "Z"].map((axis) => range("r" + axis, "rotate" + axis, -180, 180, 0, "°")).join("")}</div>
<div id="offsets" hidden>${[80, 60, 120].map((limit, index) => {
    const axis = "XYZ"[index];
    return range("t" + axis, "translate" + axis, -limit, limit, 0, "px");
}).join("")}</div>
<pre id="code"></pre><button id="reset">重置变换</button><p>本实验预设 600px 的透视距离。</p>`,
        `
.scene { perspective: 600px; }
.plane, .reference { width: 110px; aspect-ratio: 1; }
.reference { position: absolute; border: 1px dashed #8793a4; border-radius: 4px; }
.axes { position: absolute; inset: 8%; background: linear-gradient(#e24b4b,#e24b4b) center / 100% 1px no-repeat, linear-gradient(#278545,#278545) center / 1px 100% no-repeat; }
.axes::before { content: "+X"; position: absolute; right: 0; top: 50%; color: #e24b4b; transform: translateY(-100%); }
.axes::after { content: "+Y"; position: absolute; bottom: 0; left: 50%; color: #278545; }
`, `
function update() {
    readings();
    const transform = [
        "translate3d(" + ["tX", "tY", "tZ"].map((id) => value(id) + "px").join(", ") + ")",
        ...["X", "Y", "Z"].map((axis) => "rotate" + axis + "(" + value("r" + axis) + "deg)")
    ];
    get("plane").style.transform = transform.join(" ");
    get("code").textContent = "transform: " + transform.join("\\n    ") + ";";
}
function setMode(rotate) {
    get("angles").hidden = !rotate;
    get("offsets").hidden = rotate;
    get("rotate").setAttribute("aria-pressed", rotate);
    get("translate").setAttribute("aria-pressed", !rotate);
}
get("rotate").onclick = () => setMode(true);
get("translate").onclick = () => setMode(false);
get("reset").onclick = resetRanges;
${listen}`),
    PerspectiveLabDemo: page("透视距离",
        `<div class="columns">
${comparison("无透视", '<div class="plane" id="left">CSS</div>')}
${comparison("有透视", '<div class="plane" id="right">CSS</div><div class="reference"></div>', 'id="perspective"')}
</div>
${range("distance", "透视距离", 300, 1500, 950, "px", 10)}
${range("depth", "Z 轴位移", -150, 150, 100, "px")}
<div class="columns"><p>无透视投影比例<br>1.00×</p><p>有透视投影比例<br><output id="scale"></output></p></div>
<button id="reset">重置参数</button>`,
        `.scene { min-height: 198px; } .reference { position:absolute; width:84px; aspect-ratio:1; border:1px dashed #6d91ca; border-radius:4px; pointer-events:none; z-index:1; }`,
        `
function update() {
    readings();
    const distance = value("distance");
    const depth = value("depth");
    get("perspective").style.perspective = distance + "px";
    get("left").style.transform = get("right").style.transform = "translateZ(" + depth + "px)";
    get("scale").value = (distance / (distance - depth)).toFixed(2) + "×";
}
get("reset").onclick = resetRanges;
${listen}`),
    PerspectiveOriginDemo: page("透视原点",
        `<div class="scene grid" id="scene"><div class="cube">${faces(CUBE_FACES.map(({ name }) => name), ["#60a5fa", "#60a5fa", "#387bf1", "#387bf1", "#60a5fa", "#60a5fa"])}</div><span class="origin"></span></div>
<p>红点代表透视原点。立方体的位置和朝向保持不变。</p>
<div class="actions"><button data-origin="25 25">左上方</button><button data-origin="50 50">正中央</button><button data-origin="75 25">右上方</button></div>
${range("x", "水平方向", 0, 100, 25, "%")}
${range("y", "垂直方向", 0, 100, 50, "%")}
<button id="reset">恢复默认参数</button><pre id="code"></pre>`,
        `
.scene { perspective: 600px; perspective-origin: var(--x) var(--y); }
.cube { --edge: 96px; --depth: 48px; --face-ink: #142d62; }
.face { backface-visibility: hidden; }
.origin { position: absolute; left: var(--x); top: var(--y); width: 9px; aspect-ratio: 1; border: 1px solid white; border-radius: 50%; background: #f23845; outline: 1px solid #f23845; transform: translate(-50%,-50%); z-index: 1; }
`, `
const presets = document.querySelectorAll("[data-origin]");
function update() {
    readings();
    const x = value("x");
    const y = value("y");
    get("scene").style.setProperty("--x", x + "%");
    get("scene").style.setProperty("--y", y + "%");
    get("code").textContent = "perspective-origin: " + x + "% " + y + "%;";
    for (const button of presets) button.setAttribute("aria-pressed", button.dataset.origin === x + " " + y);
}
for (const button of presets) button.onclick = () => {
    const [x, y] = button.dataset.origin.split(" ");
    get("x").value = x;
    get("y").value = y;
    update();
};
get("reset").onclick = resetRanges;
${listen}`),
    Preserve3DLabDemo: page("保留三维空间",
        `<div class="actions"><button id="flat">flat</button><button id="preserve">preserve-3d</button></div>
<div class="scene grid"><div id="group"><div class="layer">Z = −60</div><div class="layer">Z = 0</div><div class="layer">Z = +60</div></div></div>
${range("angle", "父元素旋转角度", 0, 90, 45, "°")}<p id="note"></p><button id="reset">恢复默认参数</button>`,
        `
.scene { perspective: 600px; }
#group { position: relative; width: 100px; height: 120px; }
.layer { position: absolute; inset: 0; display: grid; place-items: center; border: 1px solid #528bfa; background: #528bfa3d; transform: translateZ(-60px); }
.layer:nth-child(2) { border: 1px dashed #8793a4; background: transparent; transform: translateZ(0); }
.layer:nth-child(3) { border-color: #fb8744; background: #fb87443d; transform: translateZ(60px); }
`, `
let preserve = true;
function update() {
    readings();
    get("group").style.transformStyle = preserve ? "preserve-3d" : "flat";
    get("group").style.transform = "rotateY(" + value("angle") + "deg)";
    get("flat").setAttribute("aria-pressed", !preserve);
    get("preserve").setAttribute("aria-pressed", preserve);
    get("note").textContent = preserve ? "三个平面保留各自的 Z 轴深度，并随着父元素一起旋转。" : "三个平面被压到父元素的同一平面上。";
}
get("flat").onclick = () => { preserve = false; update(); };
get("preserve").onclick = () => { preserve = true; update(); };
get("reset").onclick = () => { preserve = true; resetRanges(); };
${listen}`),
    BackfaceVisibilityDemo: page("背面可见性",
        `<div class="scene"><div class="plane" id="card">CSS</div></div><div class="actions"><button id="visible">visible</button><button id="hidden">hidden</button></div>
${range("angle", "rotateY", 0, 360, 180, "°")}<p>旋转至背面后，切换属性值，观察元素是否仍然可见。</p><button id="reset">恢复默认参数</button>`,
        `.scene { perspective: 600px; } .plane { width: 100px; height: 132px; border-radius: 8px; font-size: 28px; background: linear-gradient(#d6e8fc,#94c4f7); }`, `
let visible = true;
function update() {
    readings();
    get("card").style.transform = "rotateY(" + value("angle") + "deg)";
    get("card").style.backfaceVisibility = visible ? "visible" : "hidden";
    get("visible").setAttribute("aria-pressed", visible);
    get("hidden").setAttribute("aria-pressed", !visible);
}
get("visible").onclick = () => { visible = true; update(); };
get("hidden").onclick = () => { visible = false; update(); };
get("reset").onclick = () => { visible = true; resetRanges(); };
${listen}`),
    FlipCardDemo: page("双面翻转卡片",
        `<div class="scene"><div class="flip" id="card"><div id="front"><small>CSS ANIMATION</small><strong>3D<br>SPACE</strong><small>TRANSFORM · 05</small></div><div id="back" aria-hidden="true"><small>BACK</small><p>perspective<br>preserve-3d<br>backface-visibility</p></div></div></div>
<button id="flip" aria-pressed="false">翻转卡片</button>`,
        flipCss + `
.scene { min-height: 284px; perspective: 800px; }
.flip > div:first-child { align-content: space-between; }
strong { font-size: 38px; line-height: 1; }
#flip { width: 100%; margin-top: 12px; }
`, `
get("flip").onclick = () => {
    const flipped = get("card").dataset.flipped !== "true";
    get("card").dataset.flipped = flipped;
    get("flip").setAttribute("aria-pressed", flipped);
    get("front").setAttribute("aria-hidden", flipped);
    get("back").setAttribute("aria-hidden", !flipped);
};`),
    CubeExplosionDemo: page("立方体空间分解",
        `<div class="scene grid"><div class="cube" id="cube">${faces(faceLabels)}</div></div>
${range("distance", "额外分离距离", 0, 50, 35, "px")}
${range("x", "rotateX", -180, 180, -25, "°")}
${range("y", "rotateY", -180, 180, -35, "°")}
<div class="actions"><button id="explode">分解立方体</button><button id="assemble">组成立方体</button></div>
<p>立方体边长为 80px，合拢时每个面距离中心 40px。</p><button id="reset">恢复默认参数</button>`,
        `
.scene { min-height: 300px; perspective: 600px; }
.cube { --edge: 80px; --depth: calc(40px + var(--separation)); }
.face { background: color-mix(in srgb, var(--face-color) 78%, transparent); }
`, `
function update() {
    readings();
    get("cube").style.setProperty("--separation", value("distance") + "px");
    get("cube").style.transform = "rotateX(" + value("x") + "deg) rotateY(" + value("y") + "deg)";
    get("explode").setAttribute("aria-pressed", value("distance") === 35);
    get("assemble").setAttribute("aria-pressed", value("distance") === 0);
}
get("explode").onclick = () => { get("distance").value = 35; update(); };
get("assemble").onclick = () => { get("distance").value = 0; update(); };
get("reset").onclick = resetRanges;
${listen}`),
    RotatingCubeDemo: page("旋转立方体",
        `<div class="scene grid"><div id="cube" class="cube spin">${faces(CUBE_FACES.map(({ name }) => name))}</div></div>
<button id="play" class="playback">暂停动画</button>`,
        spinCss + `.scene { min-height: 280px; perspective: 600px; } #play { width: 100%; margin-top: 12px; }`,
        `
get("play").onclick = () => {
    const paused = get("cube").style.animationPlayState === "paused";
    get("cube").style.animationPlayState = paused ? "running" : "paused";
    get("play").textContent = paused ? "暂停动画" : "继续动画";
};`),
    BounceComparisonDemo: page("小球运动对比",
        `<div class="columns">
${comparison("机械运动", '<div class="ball mechanical"></div>')}
${comparison("模拟真实运动", '<div class="ball natural"></div>')}
</div>`, `
.scene { min-height: 170px; }
.scene::after { content: ""; position: absolute; inset: auto 12% 20px; height: 1px; background: #8793a4; }
.ball { position: absolute; left: calc(50% - 16px); bottom: 20px; width: 32px; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 30% 25%,#8bbcff,#3479ed 78%); transform-origin: center bottom; }
.mechanical { animation: mechanical 1.2s linear infinite; }
.natural { animation: natural 3.6s infinite; }
@keyframes mechanical { 0%, 100% { transform: translateY(-96px); } 50% { transform: translateY(0); } }
@keyframes natural {
    0% { transform: translateY(-96px); animation-timing-function: ease-in; }
    22% { transform: scale(1.22,.76); animation-timing-function: ease-out; }
    38% { transform: translateY(-48px); animation-timing-function: ease-in; }
    53% { transform: scale(1.13,.86); animation-timing-function: ease-out; }
    64% { transform: translateY(-18px); animation-timing-function: ease-in; }
    76%, 100% { transform: none; }
}
`),
} as const;
