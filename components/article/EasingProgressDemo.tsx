"use client";

import { useState, useEffect, type ComponentProps } from "react";
import MotionTrack from "./MotionTrack";
import { DemoRangeControl } from "./DemoControls";
import { EASING_NAMES, EASING_PRESETS, getEasingProgress, type EasingName } from "@/lib/easing";
import styles from "./EasingProgressDemo.module.css";
import { trackEvent } from "@/lib/analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";

const TOTAL_DURATION = 1000;
const DEFAULT_TIME = 500;
const DEMO_ID = "easing_progress";

// ComponentProps<typeof MotionTrack> 可以直接提取 MotionTrack 的 Props 类型
// ComponentProps<typeof MotionTrack>["tone"] 可以获取其中 tone 属性类型
// 最后使用 NonNullable<...> 排除 null 和 undefined，最终得到 type TrackTone = "default" | "muted" | "blue" | "orange" | "purple"
type TrackTone = NonNullable<ComponentProps<typeof MotionTrack>["tone"]>;

const EASING_TONES = {
    linear: "muted",
    ease: "blue",
    "ease-in": "orange",
    "ease-out": "default",
    "ease-in-out": "purple",
} as const satisfies Record<EasingName, TrackTone>;
// satisfies Record<EasingName, TrackTone> 可以帮助检查 是否遗漏了某种缓动函数，是否写错了缓动函数名称，是否使用了不存在的颜色


export default function EasingProgressDemo() {
    const [timeMs, setTimeMs] = useState(DEFAULT_TIME);

    const trackTime = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_time`);

    const timeProgress = timeMs / TOTAL_DURATION;

    useEffect(() => {
        trackEvent("demoExposed", DEMO_ID);
    }, [])

    const handleTimeChange = (value: number) => {
        setTimeMs(value);
        trackTime(value);
    }

    return (
        <section className={styles.root}>
            <DemoRangeControl
                title={`统一动画时长：${TOTAL_DURATION}ms`}
                unit="ms"
                rangeValue={timeMs}
                min="0"
                max={String(TOTAL_DURATION)}
                step="10"
                onRangeChange={handleTimeChange}
            />

            <div className={styles.tracks}>
                {EASING_NAMES.map((name) => {
                    const curve = EASING_PRESETS[name];
                    const progress = getEasingProgress(timeProgress, curve);

                    return (
                        <div key={name} className={styles.group}>
                            <div className={styles.header}>
                                <span>{name}</span>

                                <span className={styles.value}>
                                    {(progress * 100).toFixed(1)}%
                                </span>
                            </div>

                            <MotionTrack
                                progress={progress}
                                shape="circle"
                                tone={EASING_TONES[name]}
                                showTicks
                            />
                        </div>
                    )
                })}
            </div>

            <div className={styles.footer}>
                <span>起始位置</span>
                <span>结束位置</span>
            </div>
        </section>
    )
}
