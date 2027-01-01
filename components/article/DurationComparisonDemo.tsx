"use client";

import { useEffect, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import MotionTrack from "./MotionTrack";
import PressButton from "./PressButton";
import CopyableCode from "./CopyableCode";
import { DemoRangeControl } from "./DemoControls";
import { trackEvent } from "@/lib/analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import { useReplayAnimation } from "@/hooks/useReplayAnimation";

import styles from "./DurationComparisonDemo.module.css";
import trackStyles from "./MotionTrackComparison.module.css";

const CONTROL_DURATION = 300;
const DEFAULT_DURATION = 1000;
const EASING = "linear";
const DEMO_ID = "duration_comparison";

export default function DurationComparisonDemo() {
    const [durationMs, setDurationMs] = useState(DEFAULT_DURATION);
    // 负责控制两个方块的目标位置 "idle": 初始状态  "resetting": 瞬间复位   “playing”: 播放并保持终点

    const {active, play, reset} = useReplayAnimation();

    const trackDuration = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_duration`);

    const cssCode = `transition: transform ${durationMs}ms ${EASING};`;

    useEffect(() => {
        trackEvent("demoExposed", DEMO_ID);
    }, [])

    const handlePlay = () => {
        if (play()) {
            trackEvent("demoInteract", DEMO_ID);
        }
    }

    const handleDurationChange = (value: number) => {
        reset();

        setDurationMs(value);
        trackDuration(value);
    }

    return (
        <ArticleDemo
            number={1}
            title="动画时长对比"
            description="保持运动距离和缓动函数不变，观察不同动画时长带来的差异。"
            controls={
                <div className={styles.controls}>
                    <DemoRangeControl
                        title="实验组动画时长"
                        unit="ms"
                        rangeValue={durationMs}
                        min="100"
                        max="1500"
                        step="50"
                        onRangeChange={handleDurationChange}
                    />

                    <PressButton label="同时播放" onInteract={handlePlay}/>
                </div>
            }
            code={
                <CopyableCode code={cssCode} onCopied={() => trackEvent("codeCopy", DEMO_ID)} />
            }
        >
            <div className={trackStyles.comparison}>
                <div className={trackStyles.group}>
                    <span className={trackStyles.label}>
                        对照组 · {CONTROL_DURATION}ms
                    </span>

                    <MotionTrack progress={active ? 1 : 0} durationMs={active ? CONTROL_DURATION : 0} easing={EASING} tone="muted" />
                </div>

                <div className={trackStyles.group}>
                    <span className={trackStyles.label}>
                    实验组 · {durationMs}ms
                    </span>

                    <MotionTrack progress={active ? 1 : 0} durationMs={active ? durationMs : 0} easing={EASING} />
                </div>
            </div>
        </ArticleDemo>
    )
}