"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoActions, DemoCheckbox, DemoRangeControl } from "./DemoControls";
import InteractiveArticleCard from "./InteractiveArticleCard";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./ShadowTransitionDemo.module.css";

const SHADOW_OFFSET = 14;

export default function ShadowTransitionDemo() {
    const [layer, setLayer] = useState(false);
    const [lift, setLift] = useState(8);
    const [duration, setDuration] = useState(550);
    const [blur, setBlur] = useState(26);
    const [mode, setMode] = useState<"manual" | "loop" | "half">("manual");
    const [lifted, setLifted] = useState(false);
    const reducedMotion = useReducedMotion();
    const automatic = mode === "loop" && !reducedMotion;
    const halfway = mode === "half" && !reducedMotion;

    useEffect(() => {
        if (!automatic) return;
        const timer = window.setInterval(() => setLifted(prev => !prev), duration + 800);
        return () => window.clearInterval(timer);
    }, [automatic, duration]);

    // 线性过渡到一半时，只有直接插值的阴影会同时缩小偏移和模糊半径。
    const scale = halfway && !layer ? 0.5 : 1;
    const style = {
        "--hover-lift": `-${halfway ? lift / 2 : lift}px`,
        "--hover-duration": `${halfway ? 0 : duration}ms`,
        "--hover-easing": "linear",
        "--hover-shadow": `0 ${SHADOW_OFFSET * scale}px ${blur * scale}px rgb(0 0 0 / calc(var(--shadow-strength) * ${scale}))`,
        "--hover-opacity": halfway ? 0.5 : 1,
    } as CSSProperties;

    return (
        <ArticleDemo
            number={3}
            stageClassName={styles.surface}
            demoId={DEMO_IDS.shadowTransition}
            title="卡片阴影过渡对比"
            description={reducedMotion
                ? "悬停或轻点卡片查看阴影。系统已开启减少动态效果。"
                : "悬停或轻点卡片。点击「定格 50%」后切换两种实现，比较阴影边缘。"}
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton aria-pressed={!layer} onClick={() => setLayer(false)}>
                            直接改变阴影
                        </DemoActionButton>
                        <DemoActionButton aria-pressed={layer} onClick={() => setLayer(true)}>
                            阴影层 + opacity
                        </DemoActionButton>
                        {!reducedMotion && (
                            <>
                                <DemoActionButton aria-pressed={halfway}
                                    onClick={() => setMode(halfway ? "manual" : "half")}>
                                    定格 50%
                                </DemoActionButton>
                                <DemoCheckbox label="自动循环" checked={automatic} onCheckedChange={checked => {
                                    setMode(checked ? "loop" : "manual");
                                    setLifted(checked);
                                }} />
                            </>
                        )}
                    </DemoActions>
                    <DemoRangeControl title="上移距离" unit="px" rangeValue={lift}
                        min="0" max="16" step="1" onRangeChange={setLift} />
                    <DemoRangeControl title="过渡时长" unit="ms" rangeValue={duration}
                        min="0" max="1000" step="50" onRangeChange={setDuration} />
                    <DemoRangeControl title="阴影模糊半径" unit="px" rangeValue={blur}
                        min="0" max="64" step="1" onRangeChange={setBlur} />
                </>
            }
            footer={<span>
                {halfway ? (layer
                    ? `阴影层 · 下移 ${SHADOW_OFFSET}px，模糊 ${blur}px，图层不透明度 50%`
                    : `直接改变阴影 · 下移 ${SHADOW_OFFSET / 2}px，模糊 ${blur / 2}px，阴影颜色的不透明度减半`)
                    : layer ? "opacity · 阴影范围固定，只有浓淡变化" : "box-shadow · 阴影逐渐向下扩散并加深"}
            </span>}
        >
            <InteractiveArticleCard
                meta="CSS 动画　/　07"
                title="卡片阴影过渡"
                style={style}
                shadow={layer ? "layer" : "direct"}
                autoLifted={halfway ? true : automatic ? lifted : undefined}
            />
        </ArticleDemo>
    );
}
