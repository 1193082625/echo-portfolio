/**
 * 负责管理整个实验的状态和交互
 * - 当前贝塞尔曲线参数
 * - 预设缓动函数
 * - 参数滑块
 * - 时间进度
 * - 动画播放
 * - 重置与复制
 * - 统计埋点
 */

"use client";

import {useMemo, useState, useEffect, type SetStateAction } from "react";
import { BEZIER_LIMITS, EASING_PRESETS, formatCubicBezier, getEasingName, getEasingProgress, type EasingName, type BezierCurve, getBezierProgressRange } from "@/lib/easing";
import ArticleDemo from "./ArticleDemo";
import BezierGraph from "./BezierGraph";

import styles from "./BezierEditorDemo.module.css"
import { DemoEasingSelect, DemoRangeControl, DemoResetButton } from "./DemoControls";
import { trackEvent } from "@/lib/analytics";
import CopyableCode from "./CopyableCode";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import MotionTrack from "./MotionTrack";
import { useReplayAnimation } from "@/hooks/useReplayAnimation";
import PressButton from "./PressButton";


const DEMO_ID = "bezier_editor";
const DEFAULT_CURVE: BezierCurve = [0.42, 0.84, 1, 1];
const DEFAULT_TIME_PERCENT = 50;
const ANIMATION_DURATION = 1000;
const CURVE_CONTROLS = [
    {
        title: "X1",
        index: 0,
        axis: "x",
        tone: "blue",
    },
    {
        title: "Y1",
        index: 1,
        axis: "y",
        tone: "blue",
    },
    {
        title: "X2",
        index: 2,
        axis: "x",
        tone: "orange",
    },
    {
        title: "Y2",
        index: 3,
        axis: "y",
        tone: "orange",
    }
 ] as const

 export default function BezierEditorDemo() {
    const [curve, setCurve] = useState<BezierCurve>(DEFAULT_CURVE);
    const [timePercent, setTimePercent] = useState(DEFAULT_TIME_PERCENT);

    const {active, play, reset: resetAnimation} = useReplayAnimation();

    // 当用户拖动时间进度滑块时，组件会重新渲染，但曲线参数并没有变化，没必要重新采样计算整条曲线的范围
    const progressRange = useMemo(() => {
        return getBezierProgressRange(curve);
    }, [curve])

    const easingName = getEasingName(curve);

    const cssCode = formatCubicBezier(curve);

    const timeProgress = timePercent / 100;

    const motionProgress = getEasingProgress(timeProgress, curve);

    const trackTime = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_time`);
    const trackCurveDrag = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_drag`);

    const trackX1 = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_ID}_x1`
    );
    
    const trackY1 = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_ID}_y1`
    );
    
    const trackX2 = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_ID}_x2`
    );
    
    const trackY2 = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_ID}_y2`
    );

    const parameterTrackers = [
        trackX1,
        trackY1,
        trackX2,
        trackY2,
    ] as const;

    useEffect(() => {
        trackEvent("demoExposed", DEMO_ID);
    }, []);

    const handleGraphChange = (nextCurve: BezierCurve) => {
        handleCurveChange(nextCurve);
        trackCurveDrag();
    }

    const handleParameterChange = (
        index: 0 | 1 | 2 | 3,
        value: number
    ) => {
        handleCurveChange((previous) => {
            const next: [number, number, number, number] = [...previous];

            next[index] = value;

            return next;
        })

        parameterTrackers[index](value);
    }

    const handleEasingChange = (name: EasingName) => {
        handleCurveChange(EASING_PRESETS[name]);

        trackEvent("parameterChange", `${DEMO_ID}_${name}`);
    }

    const handleTimeChange = (value: number) => {
        setTimePercent(value);
        trackTime(value);
    }

    const handleReset = () => {
        resetAnimation();

        setCurve(DEFAULT_CURVE);
        setTimePercent(DEFAULT_TIME_PERCENT);

        trackEvent("demoInteract", `${DEMO_ID}_reset`);
    }

    const handlePlay = () => {
        if (play()) {
            trackEvent("demoInteract", `${DEMO_ID}_play`);
        }
    }

    const handleCurveChange = (
        nextCurve: SetStateAction<BezierCurve>
    ) => {
        resetAnimation();
        setCurve(nextCurve);
    }


    return (
        <ArticleDemo
            number={2}
            title="贝塞尔曲线实验台"
            controls={
                <div className={styles.controls}>
                    {/* 四个贝塞尔曲线参数 */}
                    <div className={styles.parameters}>
                        {CURVE_CONTROLS.map((control) => {
                            const limits = BEZIER_LIMITS[control.axis];
            
                            return (
                                <DemoRangeControl
                                    key={control.title}
                                    title={control.title}
                                    rangeValue={curve[control.index]}
                                    min={String(limits.min)}
                                    max={String(limits.max)}
                                    step={String(BEZIER_LIMITS.step)}
                                    precision={BEZIER_LIMITS.precision}
                                    tone={control.tone}
                                    onRangeChange={(value) =>
                                        handleParameterChange(
                                            control.index,
                                            value
                                        )
                                    }
                                />
                            );
                        })}
                    </div>
            
                    {/* 实时 CSS 代码 */}
                    <CopyableCode
                        code={cssCode}
                        onCopied={() =>
                            trackEvent("codeCopy", DEMO_ID)
                        }
                    />
            
                    {/* 时间进度模拟 */}
                    <div className={styles.progressPreview}>
                        <DemoRangeControl
                            title={`时间进度：${timePercent}%`}
                            rangeValue={timePercent}
                            min="0"
                            max="100"
                            step="1"
                            unit="%"
                            output={
                                `变化进度：${(motionProgress * 100).toFixed(1)}%`
                            }
                            onRangeChange={handleTimeChange}
                        />
            
                        <MotionTrack
                            progress={motionProgress}
                            progressRange={progressRange}
                            shape="circle"
                        />
                    </div>
                </div>
            }
            footer={
                <div className={styles.playback}>
                    <div className={styles.playbackHeader}>
                        <span>实际动画播放</span>
            
                        <span className={styles.duration}>
                            {ANIMATION_DURATION}ms
                        </span>
                    </div>
            
                    <MotionTrack
                        progress={active ? 1 : 0}
                        durationMs={active ? ANIMATION_DURATION : 0}
                        easing={cssCode}
                        progressRange={progressRange}
                    />
            
                    <div className={styles.actions}>
                        <PressButton
                            label="播放动画"
                            onInteract={handlePlay}
                        />
            
                        <DemoResetButton label="重置" onReset={handleReset} />
                    </div>
                </div>
            }
        >
            <div className={styles.editor}>
                <DemoEasingSelect
                    title="缓动曲线编辑器"
                    value={easingName}
                    onEasingChange={handleEasingChange}
                />

                <BezierGraph curve={curve} timeProgress={timeProgress} onCurveChange={handleGraphChange} />
            </div>            
        </ArticleDemo>
    )
 }
