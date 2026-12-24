"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import ArticleDemo from "./ArticleDemo";
import CopyableCode from "./CopyableCode";
import DemoControls, {DemoResetButton, DemoRangeControl} from "./DemoControls";
import styles from "./HoverAnimationDemo.module.css";
import cardStyles from "./HoverCard.module.css";

type HoverCardStyle = CSSProperties & {
    "--hover-lift": string;
    "--hover-duration": string;
    "--hover-easing": string;
}

export default function HoverAnimationDemo() {
    const [liftDistance, setLiftDistance] = useState(4);
    const [durationMs, setDurationMs] = useState(180);
    const [easing, setEasing] = useState("ease-out");

    const hoverInteractionTracked = useRef(false);

    const HoverCardStyle: HoverCardStyle = {
        "--hover-lift": `-${liftDistance}px`,
        "--hover-duration": `${durationMs}ms`,
        "--hover-easing": easing,
    }

    const cssCode = `.card {
    transition: transform ${durationMs}ms ${easing}, box-shadow ${durationMs}ms ${easing};
    }
.card:hover,
.card:focus-visible {
    transform: translateY(-${liftDistance}px);
    box-shadow: 0 12px 28px rgba(0,0,0,0.18);
}`;

    useEffect(() => {
        trackEvent("demoExposed", "hover_animation");
    }, [])

    const handleHoverInteract = () => {
        if (hoverInteractionTracked.current) return

        hoverInteractionTracked.current = true;
        trackEvent("demoInteract", "hover_animation");
    }

    const handleLiftDistanceChange = (value: number) => {
        setLiftDistance(value);
        trackEvent("parameterChange", "hover_animation_lift_distance");
    }

    const handleDurationChange = (value: number) => {
        setDurationMs(value);
        trackEvent("parameterChange", "hover_animation_duration");
    }

    const handleEasingChange = (value: string) => {
        setEasing(value);
        trackEvent("parameterChange", "hover_animation_easing");
    }

    const handleCodeCopied = () => {
        trackEvent("codeCopy", "hover_animation");
    }

    return (
        <ArticleDemo
        number={2}
        title="鼠标悬停动画"
        description="将鼠标移到右侧卡片，观察轻微位移和阴影变化如何提示交互"
        controls={
            <>
                <DemoRangeControl
                title="上移距离"
                unit="px"
                min="1"
                max="12"
                step="1"
                rangeValue={liftDistance}
                onRangeChange={handleLiftDistanceChange} />

                <DemoControls
                durationMs={durationMs}
                easing={easing}
                onDurationChange={handleDurationChange}
                onEasingChange={handleEasingChange}/>
            </>
        }
        code={
            <CopyableCode code={cssCode} onCopied={handleCodeCopied} />
        }
        footer={
            <DemoResetButton
                onReset={() => {
                    setLiftDistance(4);
                    setDurationMs(180);
                    setEasing("ease-out");
                }}
            />
        }>
            <div className={styles.comparison}>
                <div className={styles.panel}>
                    <p className={styles.label}>无动画</p>
                    <div className={cardStyles.card}>移到这里看看</div>
                </div>
                <div className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <div
                        className={`${cardStyles.card} ${cardStyles.animated}`}
                        data-lift-on-focus="true"
                        style={HoverCardStyle}
                        tabIndex={0}
                        aria-label="有动画卡片，可悬停或键盘聚焦查看效果"
                        onMouseEnter={handleHoverInteract}
                        onFocus={handleHoverInteract}
                        onMouseLeave={() => hoverInteractionTracked.current = false}
                        onBlur={() => {
                            hoverInteractionTracked.current = false;
                        }}
                    >
                        移到这里看看
                    </div>
                </div>
            </div>
        </ArticleDemo>
    )
}