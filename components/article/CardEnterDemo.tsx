"use client";

import { useState, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import { DemoActionButton, DemoCheckbox } from "./DemoControls";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";

import cardStyles from "./HoverCard.module.css";
import styles from "./CardEnterDemo.module.css";

const DEMO_ID = DEMO_IDS.cardEnter;

const OPTIONS = [
    {
        key: "translate",
        label: "位移 translate",
        from: "translateY(60px)",
        to: "translateY(0)",
    },
    {
        key: "rotate",
        label: "旋转 rotate",
        from: "rotate(-12deg)",
        to: "rotate(0deg)",
    },
    {
        key: "scale",
        label: "缩放 scale",
        from: "scale(0.8)",
        to: "scale(1)",
    },
    {
        key: "opacity",
        label: "透明度 opacity",
        from: "0",
        to: "1",
    },
] as const;

type OptionKey = (typeof OPTIONS)[number]["key"];

type AnimationOptions = Record<OptionKey, boolean>;

const DEFAULT_OPTIONS: AnimationOptions = {
    translate: true,
    rotate: true,
    scale: true,
    opacity: true,
};

export default function CardEnterDemo() {
    const [options, setOptions] = useState(DEFAULT_OPTIONS);
    const [replayCount, setReplayCount] = useState(0);


    const enabledTransforms = OPTIONS.filter(
        (option) =>
            option.key !== "opacity" && options[option.key],
    );

    const fromTransform = enabledTransforms
        .map((option) => option.from)
        .join(" ");

    const toTransform = enabledTransforms
        .map((option) => option.to)
        .join(" ");

    const animationKey = [
        fromTransform,
        options.opacity,
        replayCount,
    ].join("-");

    const fromStyles = [
        options.opacity && "opacity: 0;",
        fromTransform && `transform: ${fromTransform};`,
    ]
        .filter(Boolean)
        .join("\n        ");
    
    const toStyles = [
        options.opacity && "opacity: 1;",
        toTransform && `transform: ${toTransform};`,
    ]
        .filter(Boolean)
        .join("\n        ");

    const hasAnimation = Boolean(
        fromTransform || options.opacity,
    );

    const animationStyle = {
        "--enter-from-transform": fromTransform || "none",
        "--enter-to-transform": toTransform || "none",
        "--enter-from-opacity": options.opacity ? 0 : 1,
        "--enter-to-opacity": 1,
    } as CSSProperties;
        
    const cssCode = hasAnimation
    ? `@keyframes enter {
    from {
        ${fromStyles}
    }

    to {
        ${toStyles}
    }
}

.card {
    animation: enter 800ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
}`
    : `.card {
    animation: none;
}`;

    function handleOptionChange(
        key: OptionKey,
        checked: boolean,
    ) {
        setOptions((prev) => ({
            ...prev,
            [key]: checked,
        }));
    
        trackEvent(
            "parameterChange",
            `${DEMO_ID}_${key}_${checked ? "on" : "off"}`,
        );
    }

    function handleReplay() {
        if (!hasAnimation) return;
    
        setReplayCount((prev) => prev + 1);
    
        trackEvent("demoInteract", `${DEMO_ID}_play`);
    }

    function handleReset() {
        setOptions(DEFAULT_OPTIONS);
        setReplayCount((prev) => prev + 1);
    
        trackEvent("demoInteract", `${DEMO_ID}_reset`);
    }

    return (
        <ArticleDemo
            number={10}
            demoId={DEMO_ID}
            title="卡片入场动画实验室"
            description="尝试开启或关闭不同的变换方式，观察它们对卡片入场效果的影响。"
            onReset={handleReset}
            codeTitle="实时生成的 CSS 动画代码"
            controls={
                <>
                    <div className={styles.controls}>
                        {OPTIONS.map((option) => (
                            <DemoCheckbox
                                key={option.key}
                                label={option.label}
                                checked={options[option.key]}
                                onCheckedChange={(checked) =>
                                    handleOptionChange(option.key, checked)
                                }
                            />
                        ))}
                    </div>
            
                    <DemoActionButton
                        onClick={handleReplay}
                        disabled={!hasAnimation}
                    >
                        重新播放
                    </DemoActionButton>
                </>
            }
            code={cssCode}
        >
            <div className={styles.stage}>
                <div
                    key={animationKey}
                    className={`
                        ${cardStyles.card}
                        ${styles.card}
                        ${hasAnimation ? styles.enter : ""}
                    `}
                    style={animationStyle}
                >
                    <div
                        className={styles.cover}
                        aria-hidden="true"
                    />

                    <div className={styles.content}>
                        <strong className={styles.title}>
                            探索新的旅程
                        </strong>

                        <div
                            className={styles.lines}
                            aria-hidden="true"
                        >
                            <span />
                            <span />
                        </div>
                    </div>
                </div>
            </div>
        </ArticleDemo>
    );
}