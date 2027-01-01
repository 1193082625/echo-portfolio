"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoActions, DemoCheckbox, DemoRangeControl } from "./DemoControls";
import InteractiveArticleCard from "./InteractiveArticleCard";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./ShadowTransitionDemo.module.css";

const DEFAULTS = { lift: 4, duration: 250, blur: 32 };
const START = { y: 2, blur: 8, alpha: 8 };
const END = { y: 16, alpha: 18 };

function shadowAt(progress: number, blur: number) {
    const interpolate = (from: number, to: number) => from + (to - from) * progress;
    const y = interpolate(START.y, END.y);
    const radius = interpolate(START.blur, blur);
    const alpha = interpolate(START.alpha, END.alpha);
    return { y, radius, alpha, css: `0 ${y}px ${radius}px rgb(0 0 0 / ${alpha}%)` };
}

export default function ShadowTransitionDemo() {
    const [layer, setLayer] = useState(false);
    const [lift, setLift] = useState(DEFAULTS.lift);
    const [duration, setDuration] = useState(DEFAULTS.duration);
    const [blur, setBlur] = useState(DEFAULTS.blur);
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

    // 直接过渡插值阴影参数，图层模式交叉淡化两张固定阴影。
    const progress = halfway ? 0.5 : 1;
    const shadow = shadowAt(layer ? 1 : progress, blur);
    const style = {
        "--hover-lift": `-${lift * progress}px`,
        "--hover-duration": `${halfway ? 0 : duration}ms`,
        "--hover-easing": "linear",
        "--hover-rest": shadowAt(0, blur).css,
        "--hover-shadow": shadow.css,
        "--hover-opacity": progress,
    } as CSSProperties;

    return (
        <ArticleDemo
            number={3}
            resetLabel="恢复实验参数"
            onReset={() => {
                setLift(DEFAULTS.lift);
                setDuration(DEFAULTS.duration);
                setBlur(DEFAULTS.blur);
                setMode("manual");
                setLifted(false);
            }}
            stageClassName={styles.surface}
            demoId={DEMO_IDS.shadowTransition}
            title="卡片阴影过渡对比"
            description={reducedMotion
                ? "悬停或轻点卡片查看阴影。系统已开启减少动态效果。"
                : "悬停或轻点卡片。点击「定格 50% 插值进度」后切换两种实现，比较阴影边缘。"}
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
                                    定格 50% 插值进度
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
                    ? `起始与结束阴影层的不透明度各为 50%，结束阴影模糊半径为 ${blur}px`
                    : `垂直偏移 ${shadow.y}px，模糊半径 ${shadow.radius}px，不透明度 ${shadow.alpha}%`)
                    : layer ? "opacity · 两层固定阴影交叉淡化" : "box-shadow · 偏移、模糊半径和不透明度一起过渡"}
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
