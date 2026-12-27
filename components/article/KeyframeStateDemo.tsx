"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";

import styles from "./KeyframeStateDemo.module.css";
import { DEMO_IDS } from "./demo-analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";

const DEFAULT_PROGRESS = 76;
const DEFAULT_MIDDLE_FRAME = 50;
const MAX_DISTANCE = 200;

const START_X = 64;
const END_X = 300;
const BOX_SIZE = 32;

const CURRENT_Y = 44;
const CURRENT_BOX_SIZE = 36;

const TIMELINE_START_X = 28;
const TIMELINE_END_X = 372;
const TIMELINE_Y = 20;

const DEMO_ID = DEMO_IDS.keyframeState;

function calculateDistance(
    progress: number,
    middleFrame: number
) {
    // 去程
    if (progress <= middleFrame) {
        const forwardProgress = progress / middleFrame;

        return forwardProgress * MAX_DISTANCE;
    }

    // 回程
    const returnProgress = (progress - middleFrame) / (100 - middleFrame);

    return (1 - returnProgress) * MAX_DISTANCE;
}

function getTimelineX(percent: number) {
    const ratio = percent / 100;

    return TIMELINE_START_X + (TIMELINE_END_X - TIMELINE_START_X) * ratio;
}

export default function KeyframeStateDemo() {
    const [progress, setProgress] = useState(DEFAULT_PROGRESS);
    const [middleFrame, setMiddleFrame] = useState(DEFAULT_MIDDLE_FRAME);

    const trackProgress = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_progress`);

    const trackMiddleFrame = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_middle_frame`);

    const distance = calculateDistance(progress, middleFrame);

    const distanceRatio = distance / MAX_DISTANCE;

    // 元素在空间中的位置
    const currentX = START_X + (END_X - START_X) * distanceRatio;

    // 当前进度在时间轴中的位置
    const progressX = getTimelineX(progress);

    const keyframes = [
        {
            progress: 0,
            distance: 0,
            x: START_X,
            y: 24,
        }, {
            progress: middleFrame,
            distance: MAX_DISTANCE,
            x: END_X,
            y: 80,
        }, {
            progress: 100,
            distance: 0,
            x: START_X,
            y: 136,
        }
    ]

    function handleProgressChange(value: number) {
        setProgress(value);
        trackProgress(value);
    }

    function handleMiddleFrameChange(value: number) {
        setMiddleFrame(value);
        trackMiddleFrame(value);
    }

    function handleReset() {
        setProgress(DEFAULT_PROGRESS);
        setMiddleFrame(DEFAULT_MIDDLE_FRAME);
    }

    return (
        <ArticleDemo
            number={2}
            demoId={DEMO_ID}
            title="关键帧与元素状态"
            description="拖动动画进度，观察不同时间节点的元素状态。也可以调整中间关键帧所在的时间节点。本示例采用 linear 缓动。"
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    <DemoRangeControl
                        title="当前动画进度"
                        unit="%"
                        rangeValue={progress}
                        min="0"
                        max="100"
                        step="1"
                        onRangeChange={handleProgressChange}
                    />

                    <DemoRangeControl
                        title="中间关键帧的位置"
                        unit="%"
                        rangeValue={middleFrame}
                        min="1"
                        max="99"
                        step="1"
                        onRangeChange={handleMiddleFrameChange}
                    />
                </div>
            }
        >
            <svg
                className={styles.graph}
                viewBox="0 0 400 160"
                role="img"
                aria-label={`三个关键帧分别为 0%、${middleFrame}% 和 100%，对应位移为 0、${MAX_DISTANCE} 和 0 像素`}
            >
                <g className={styles.guides}>
                    <line
                        x1={START_X}
                        y1={8}
                        x2={START_X}
                        y2={152}
                    />

                    <line
                        x1={END_X}
                        y1={8}
                        x2={END_X}
                        y2={152}
                    />

                    {keyframes.map((frame) => (
                        <line
                            key={frame.y}
                            x1={START_X}
                            y1={frame.y}
                            x2={END_X}
                            y2={frame.y}
                        />
                    ))}
                </g>
                {keyframes.map((frame) => (
                    <g key={frame.y}>
                        <text
                            className={styles.frameLabel}
                            x={2}
                            y={frame.y}
                            dominantBaseline="middle"
                        >
                            {frame.progress}%
                        </text>

                        <rect
                            className={styles.frameBox}
                            x={frame.x - BOX_SIZE / 2}
                            y={frame.y - BOX_SIZE / 2}
                            width={BOX_SIZE}
                            height={BOX_SIZE}
                            rx={5}
                            opacity={frame.distance === 0 ? 0.4 : 1}
                        />

                        <text
                            className={styles.distanceLabel}
                            x={frame.x + BOX_SIZE / 2 + 8}
                            y={frame.y}
                            dominantBaseline="middle"
                        >
                            {frame.distance}px
                        </text>
                    </g>
                ))}
            </svg>
            <svg
                className={`${styles.graph} ${styles.currentGraph}`}
                viewBox="0 0 400 100"
                role="img"
                aria-label={`当前动画进度为 ${progress}%，位移距离为 ${Math.round(distance)} 像素`}
            >
                <g className={styles.guides}>
                    <line
                        x1={START_X}
                        y1={CURRENT_Y}
                        x2={END_X}
                        y2={CURRENT_Y}
                    />
                </g>
                <rect
                    className={styles.originBox}
                    x={START_X - CURRENT_BOX_SIZE / 2}
                    y={CURRENT_Y - CURRENT_BOX_SIZE / 2}
                    width={CURRENT_BOX_SIZE}
                    height={CURRENT_BOX_SIZE}
                    rx={5}
                />
                <rect
                    className={styles.frameBox}
                    x={currentX - CURRENT_BOX_SIZE / 2}
                    y={CURRENT_Y - CURRENT_BOX_SIZE / 2}
                    width={CURRENT_BOX_SIZE}
                    height={CURRENT_BOX_SIZE}
                    rx={5}
                />
                <text
                    className={styles.frameLabel}
                    x={currentX}
                    y={CURRENT_Y + CURRENT_BOX_SIZE / 2 + 18}
                    textAnchor="middle"
                    dominantBaseline="middle"
                >
                    {Math.round(distance)}px
                </text>
            </svg>
            <svg
                className={styles.graph}
                viewBox="0 -14 400 76"
                role="img"
                aria-label={`当前动画进度为 ${progress}%，中间关键帧位于 ${middleFrame}%`}
            >
                {/* 时间轴背景 */}
                <line
                    className={styles.timelineTrack}
                    x1={TIMELINE_START_X}
                    y1={TIMELINE_Y}
                    x2={TIMELINE_END_X}
                    y2={TIMELINE_Y}
                />

                {/* 当前进度 */}
                <line
                    className={styles.timelineProgress}
                    x1={TIMELINE_START_X}
                    y1={TIMELINE_Y}
                    x2={progressX}
                    y2={TIMELINE_Y}
                />

                {keyframes.map((frame) => {
                    const x = getTimelineX(frame.progress);

                    const isMiddleFrame = frame.progress === middleFrame;
                
                    const isNearEdge = frame.progress < 16 || frame.progress > 84;
                
                    const labelY = isMiddleFrame && isNearEdge ? 0 : 46;

                    return (
                        <g key={frame.y}>
                            <circle
                                className={styles.timelineNode}
                                cx={x}
                                cy={TIMELINE_Y}
                                r={5}
                            />

                            <text
                                className={styles.timelineLabel}
                                x={x}
                                y={labelY}
                                textAnchor="middle"
                                dominantBaseline="middle"
                            >
                                {frame.progress}%
                            </text>
                        </g>
                    );
                })}

                <circle
                    className={styles.progressIndicator}
                    cx={progressX}
                    cy={TIMELINE_Y}
                    r={8}
                />
            </svg>
        </ArticleDemo>
    )
}
