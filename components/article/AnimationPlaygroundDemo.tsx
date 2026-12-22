"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import MotionTrack from "./MotionTrack";
import CopyableCode from "./CopyableCode";

import { DemoRangeControl, DemoEasingSelect, DemoResetButton, DemoActionButton } from "./DemoControls";

import { useReplayAnimation } from "@/hooks/useReplayAnimation";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import { trackEvent } from "@/lib/analytics";
import type { EasingName } from "@/lib/easing";

import styles from "./AnimationPlaygroundDemo.module.css";
import CollapsibleContent from "./CollapsibleContent";

const DEMO_ID = "animation_playground";

const DEFAULT_DURATION = 300;
const DEFAULT_EASING: EasingName = "ease";
const DEFAULT_EXPANDED = true;

type PlaygroundStyle = CSSProperties & {
    "--playground-duration": string;
    "--playground-easing": string;
}

export default function AnimationPlaygroundDemo() {
    const [durationMs, setDurationMs] = useState(DEFAULT_DURATION);
    const [easing, setEasing] = useState<EasingName>(DEFAULT_EASING);
    const [expanded, setExpanded] = useState(DEFAULT_EXPANDED);

    const contentId = useId();

    const movement = useReplayAnimation();

    const progress = useReplayAnimation();

    const animationStyle: PlaygroundStyle = {
        "--playground-duration": `${durationMs}ms`,
        "--playground-easing": easing,
    }

    const cssCode = [
        `transition-duration: ${durationMs}ms;`,
        `transition-timing-function: ${easing};`,
    ].join("\n");

    const trackDuration = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_ID}_duration`
    );

    useEffect(() => {
        trackEvent("demoExposed", DEMO_ID);
    }, []);

    const resetPlayback = () => {
        movement.reset();
        progress.reset();
    };

    const handleDurationChange = (value: number) => {
        resetPlayback();
    
        setDurationMs(value);
    
        trackDuration(value);
    };

    const handleEasingChange = (value: EasingName) => {
        resetPlayback();
    
        setEasing(value);
    
        trackEvent(
            "parameterChange",
            `${DEMO_ID}_easing_${value}`
        );
    };

    const handleToggle = () => {
        setExpanded((previous) => !previous);
    
        trackEvent("demoInteract", `${DEMO_ID}_toggle`);
    };

    const handleMovement = () => {
        if (movement.play()) {
            trackEvent("demoInteract", `${DEMO_ID}_movement`);
        }
    };

    const handleProgress = () => {
        if (progress.play()) {
            trackEvent("demoInteract", `${DEMO_ID}_progress`);
        }
    };

    const handleReset = () => {
        resetPlayback();
    
        setDurationMs(DEFAULT_DURATION);
        setEasing(DEFAULT_EASING);
        setExpanded(DEFAULT_EXPANDED);
    
        trackEvent("demoInteract", `${DEMO_ID}_reset`);
    };

    return (
        <ArticleDemo
            number={3}
            title="实际场景应用"
            description="调整动画时长与缓动函数，体验不同交互场景中的运动节奏。"
            code={
                <CopyableCode
                    code={cssCode}
                    onCopied={() =>
                        trackEvent("codeCopy", DEMO_ID)
                    }
                />
            }
            footer={
                <DemoResetButton onReset={handleReset} />
            }
        >
            <div
                className={styles.playground}
                style={animationStyle}
            >
                {/* 参数控制区域 */}
                <div className={styles.settings}>
                    <DemoRangeControl
                        title="动画时长"
                        unit="ms"
                        rangeValue={durationMs}
                        min="100"
                        max="1500"
                        step="50"
                        onRangeChange={handleDurationChange}
                    />
    
                    <DemoEasingSelect
                        title="缓动函数"
                        value={easing}
                        onEasingChange={handleEasingChange}
                    />
                </div>
    
                {/* 实际场景演示 */}
                <div className={styles.examples}>
                    {/* 场景一：内容展开与收起 */}
                    <CollapsibleContent
                        id={contentId}
                        expanded={expanded}
                        durationMs={durationMs}
                        easing={easing}
                    >
                        <div className={styles.details}>
                            <strong>内容详情</strong>
    
                            <div>
                                通过调整动画时长与缓动函数，
                                让内容区域的状态变化更符合实际交互需求。
                            </div>
                        </div>
                    </CollapsibleContent>
    
                    {/* 场景二：元素位移 */}
                    <div className={styles.example}>
                        <span className={styles.label}>
                            元素位移
                        </span>
    
                        <MotionTrack
                            progress={movement.active ? 1 : 0}
                            durationMs={
                                movement.active ? durationMs : 0
                            }
                            easing={easing}
                        />
                    </div>
    
                    {/* 场景三：模拟进度条 */}
                    <div className={styles.example}>
                        <span className={styles.label}>
                            模拟进度条
                        </span>
    
                        <div
                            className={styles.progressTrack}
                            aria-hidden="true"
                        >
                            <div
                                className={styles.progressBar}
                                data-active={progress.active}
                            />
                        </div>
                    </div>
                </div>
    
                {/* 操作按钮 */}
                <div className={styles.actions}>
                    <DemoActionButton
                        aria-expanded={expanded}
                        aria-controls={contentId}
                        onClick={handleToggle}
                    >
                        {expanded ? "收起内容" : "展开内容"}
                    </DemoActionButton>
    
                    <DemoActionButton onClick={handleMovement}>
                        元素位移
                    </DemoActionButton>
    
                    <DemoActionButton onClick={handleProgress}>
                        进度变化
                    </DemoActionButton>
                </div>
            </div>
        </ArticleDemo>
    );
}