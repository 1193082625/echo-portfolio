"use client";

import { useState, useEffect } from "react";
import ArticleDemo from "./ArticleDemo";
import PressButton from "./PressButton";
import styles from './ButtonFeedbackDemo.module.css';

export default function ButtonFeedbackDemo() {
    const defaults = {
        pressScale: 0.9,
        durationMs: 300,
        easing: "ease-out",
    }

    const [pressScale, setPressScale] = useState(defaults.pressScale);
    const [durationMs, setDurationMs] = useState(defaults.durationMs);
    const [easing, setEasing] = useState(defaults.easing);
    
    const [copying, setCopying] = useState(false);
    const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

    const cssCode = [
        "button {",
        `  transition: transform ${durationMs}ms ${easing};`,
        "}",
        "",
        "button:active {",
        `  transform: scale(${pressScale.toFixed(2)});`,
        "}",
    ].join("\n");

    useEffect(() => {
        setCopyStatus("idle");
    }, [cssCode]);

    async function copyCss() {
        if (copying) return;

        setCopying(true);

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(cssCode);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = cssCode;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();

                const copied = document.execCommand("copy");
                textarea.remove();

                if(!copied) throw new Error("复制失败");
            }

            setCopyStatus("copied")
        } catch {
            setCopyStatus("error")
        } finally {
            setCopying(false);
        }
    }

    return (
        <ArticleDemo
            number={1}
            title="按钮点击反馈"
            description="点击或长按按钮，比较两种交互反馈。"
            controls={
                <>
                  <label className={styles.control}>
                    <span>按压缩放比例 <output>{pressScale.toFixed(2)}</output></span>
                    <input
                      type="range"
                      min="0.7"
                      max="1"
                      step="0.01"
                      value={pressScale}
                      onChange={(event) => setPressScale(Number(event.target.value))}
                    />
                  </label>
              
                  <label className={styles.control}>
                    <span>过渡时长 <output>{durationMs} ms</output></span>
                    <input
                      type="range"
                      min="0"
                      max="600"
                      step="10"
                      value={durationMs}
                      onChange={(event) => setDurationMs(Number(event.target.value))}
                    />
                  </label>
              
                  <div className={styles.easing}>
                    <span>缓动函数</span>
                    <div>
                      {["linear", "ease-out", "ease-in-out"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={easing === item ? styles.easingActive : ""}
                          onClick={() => setEasing(item)}
                          aria-pressed={easing === item}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
            }
            code={
                <div className={styles.codeBlock}>
                  <div className={styles.codeHeader}>
                    <p className={styles.codeLabel}>实时 CSS 代码</p>
              
                    <button
                      type="button"
                      className={styles.copy}
                      onClick={copyCss}
                      disabled={copying}
                    >
                      {copying ? "复制中…" : copyStatus === "copied" ? "已复制" : "复制"}
                    </button>
                  </div>
              
                  <pre className={styles.code}>
                    <code>{cssCode}</code>
                  </pre>
              
                  <p className={styles.copyStatus} aria-live="polite">
                    {copyStatus === "error" ? "复制失败，请手动选择代码复制。" : ""}
                  </p>
                </div>
            }
            footer={
                <button
                  type="button"
                  className={styles.reset}
                  onClick={() => {
                    setPressScale(defaults.pressScale);
                    setDurationMs(defaults.durationMs);
                    setEasing(defaults.easing);
                  }}
                >
                  恢复默认参数
                </button>
            }
        >
            <div className={styles.comparison}>
                <section className={styles.panel}>
                    <p className={styles.label}>无动画</p>
                    <PressButton label="确认" animated={false} />
                </section>

                <section className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <PressButton label="动画" pressScale={pressScale} durationMs={durationMs} easing={easing} />
                </section>
            </div>
        </ArticleDemo>
    )
}
