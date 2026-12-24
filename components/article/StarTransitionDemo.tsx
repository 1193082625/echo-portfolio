"use client";

import { useState, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import FavoriteStar from "./FavoriteStar";
import { DemoActionButton, DemoSelect } from "./DemoControls";
import DemoComparison from "./DemoComparison";
import { DEMO_IDS } from "./demo-analytics";
import { trackEvent } from "@/lib/analytics";

import styles from "./StarTransitionDemo.module.css";

const DURATION_OPTIONS = ["300ms", "1000ms", "2000ms"] as const;
const EASING_OPTIONS = ["ease", "linear"] as const;

type Duration = (typeof DURATION_OPTIONS)[number];
type Easing = (typeof EASING_OPTIONS)[number];
const DEFAULT_DURATION: Duration = "300ms";
const DEFAULT_EASING: Easing = "ease";

type TransitionStyle = CSSProperties & {
    "--duration": Duration;
    "--easing": Easing;
};

export default function StarTransitionDemo() {
    const [favorite, setFavorite] = useState(false);
    const [duration, setDuration] = useState<Duration>(DEFAULT_DURATION);
    const [easing, setEasing] = useState<Easing>(DEFAULT_EASING);

    const transitionStyle: TransitionStyle = {
        "--duration": duration,
        "--easing": easing,
    };

    function handleToggle() {
        setFavorite((prev) => !prev);
    }

    function handleDurationChange(value: Duration) {
        setDuration(value);

        trackEvent("parameterChange", `${DEMO_IDS.starTransition}_duration`, parseInt(value, 10));
    }

    function handleEasingChange(value: Easing) {
        setEasing(value);

        trackEvent("parameterChange", `${DEMO_IDS.starTransition}_easing_${value}`)
    }

    function handleReset() {
        setFavorite(false);
        setDuration(DEFAULT_DURATION);
        setEasing(DEFAULT_EASING);
    }

    const cssCode = `.star {
    color: #9ca3af;
    transition: color ${duration} ${easing};
}

.star.is-favorite {
    color: #eab308;
}`;

    return (
        <ArticleDemo
            number={3}
            demoId={DEMO_IDS.starTransition}
            title="立即切换与平滑过渡"
            description="试试 1000ms，在颜色还没变完时取消收藏。"
            code={cssCode}
            controls={
                <div className={styles.controls}>
                    <DemoActionButton onClick={handleToggle}>{favorite ? "取消收藏" : "收藏"}</DemoActionButton>

                    <DemoSelect
                        title="时长"
                        value={duration}
                        options={DURATION_OPTIONS}
                        onValueChange={handleDurationChange}
                    />

                    <DemoSelect
                        title="缓动"
                        value={easing}
                        options={EASING_OPTIONS}
                        onValueChange={handleEasingChange}
                    />
                </div>
            }
            onReset={handleReset}
        >
            <DemoComparison
                leftLabel="立即切换"
                rightLabel="平滑过渡"
                left={<FavoriteStar favorite={favorite} />}
                right={
                    <FavoriteStar
                        favorite={favorite}
                        className={styles.smooth}
                        style={transitionStyle}
                    />
                }
            />
        </ArticleDemo>
    )
}