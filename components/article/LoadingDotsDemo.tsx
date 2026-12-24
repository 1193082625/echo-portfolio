"use client";

import {useState, type CSSProperties} from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoSelect } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./LoadingDotsDemo.module.css";
import { trackEvent } from "@/lib/analytics";

const GAP_OPTIONS = [
    "错开 150ms",
    "同时起跳",
    "错开 250ms",
] as const;
const DEFAULT_GAP: GapOption = "错开 150ms";

type GapOption = (typeof GAP_OPTIONS)[number];

const GAP_VALUES: Record<GapOption, number> = {
    "错开 150ms": 150,
    "同时起跳": 0,
    "错开 250ms": 250,
}

type DotsStyle = CSSProperties & {
    "--gap": string;
}

export default function LoadingDotsDemo() {
    const [loading, setLoading] = useState(false);

    const [gapOption, setGapOption] = useState<GapOption>(DEFAULT_GAP);

    const gap = GAP_VALUES[gapOption];

    const dotsStyle: DotsStyle = {
        "--gap": `${gap}ms`,
    }

    function handleToggle() {
        setLoading((prev) => !prev);
    }
    
    function handleGapChange(value: GapOption) {
        setGapOption(value);
    
        trackEvent(
            "parameterChange",
            `${DEMO_IDS.loadingDots}_gap`,
            GAP_VALUES[value]
        );
    }

    function handleReset() {
        setLoading(false);
        setGapOption(DEFAULT_GAP);
    }

    const cssCode = `.dots {
    --gap: ${gap}ms;
    display: flex;
    gap: 8px;
}

.dots > span {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #60a5fa;
}

.dots.is-loading > span {
    animation: bounce 800ms ease-in-out infinite;
}

.dots.is-loading > span:nth-child(2) {
    animation-delay: var(--gap);
}

.dots.is-loading > span:nth-child(3) {
    animation-delay: calc(var(--gap) * 2);
}

@keyframes bounce {
    0%, 100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-12px);
    }
}`;

    return (
        <ArticleDemo
            number={10}
            demoId={DEMO_IDS.loadingDots}
            title="循环加载动画"
            description="切换起跳间隔，观察三个小球的相对位置。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    <DemoActionButton onClick={handleToggle}>
                        {loading ? "停止加载" : "开始加载"}
                    </DemoActionButton>

                    <DemoSelect
                        title="起跳间隔"
                        value={gapOption}
                        options={GAP_OPTIONS}
                        onValueChange={handleGapChange}
                    />
                </div>
            }
        >
            <div className={styles.stage}>
                <div
                    key={gap}
                    className={styles.dots}
                    data-loading={loading}
                    style={dotsStyle}
                    aria-hidden="true"
                >
                    <span />
                    <span />
                    <span />
                </div>
            </div>
        </ArticleDemo>
    )
}