"use client";


import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./RotateLabDemo.module.css";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";
import TransformBox from "./TransformBox";
import TransformAxes from "./TransformAxes";

const DEMO_ID = DEMO_IDS.rotateLab;

const DEFAULT_ANGLE = 115;
const MAX_ANGLE = 360;

const GRAPH_WIDTH = 320;
const GRAPH_HEIGHT = 220;

const HALF_WIDTH = GRAPH_WIDTH / 2;
const HALF_HEIGHT = GRAPH_HEIGHT / 2;

// 圆形半径
const RADIUS = 86;
// 刻度线长度
const TICK_LENGTH = 6;
// 相邻刻度之间的角度
const TICK_STEP = 15;

const TICK_ANGLES = Array.from(
    {length: 360 / TICK_STEP},
    (_, index) => index * TICK_STEP,
)

const BOX_SIZE = 70;
const BOX_RADIUS = 6;


export default function RotateLabDemo() {
    const [angle, setAngle] = useState(DEFAULT_ANGLE);

    const trackAngle = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_angle`);

    const cssCode = `transform: rotate(${angle}deg);`;

    function handleAngleChange(value: number) {
        setAngle(value);
        trackAngle(value);
    }

    function handleReset() {
        setAngle(DEFAULT_ANGLE);
    }

    return (
        <ArticleDemo
            number={5}
            demoId={DEMO_ID}
            title="旋转实验室"
            description="拖动滑块，观察元素围绕中心点旋转时的方向变化。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <DemoRangeControl
                    title="旋转角度"
                    unit="°"
                    rangeValue={angle}
                    min={String(-MAX_ANGLE)}
                    max={String(MAX_ANGLE)}
                    step="1"
                    onRangeChange={handleAngleChange}
                />
            }
        >
            <svg
                className={styles.graph}
                viewBox={`${-HALF_WIDTH} ${-HALF_HEIGHT} ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
                role="img"
                aria-label={`旋转刻度盘，当前旋转角度为 ${angle} 度，0 度指向正上方。`}
            >
                {/* 刻度盘外框 */}
                <circle
                    className={styles.dial}
                    cx={0}
                    cy={0}
                    r={RADIUS}
                />

                {/* 刻度线 */}
                <g>
                    {TICK_ANGLES.map((tickAngle) => (
                        <line
                            key={tickAngle}
                            className={styles.tick}
                            x1={0}
                            y1={-RADIUS}
                            x2={0}
                            y2={-RADIUS + TICK_LENGTH}
                            transform={`rotate(${tickAngle})`}
                        />
                    ))}
                </g>

                {/* 水平和垂直辅助轴 */}
                <TransformAxes
                    halfWidth={RADIUS + 16}
                    halfHeight={RADIUS + 6}
                    variant="subtle"
                />

                {/* 初始位置 */}
                <TransformBox
                    size={BOX_SIZE}
                    radius={BOX_RADIUS}
                    variant="origin"
                />

                {/* 角度标记 */}
                <g className={styles.angleLabel}>
                    <text
                        x={0}
                        y={-RADIUS - 11}
                        textAnchor="middle"
                        dominantBaseline="middle"
                    >
                        0°
                    </text>

                    <text
                        x={RADIUS + 11}
                        y={0}
                        textAnchor="start"
                        dominantBaseline="middle"
                    >
                        90°
                    </text>

                    <text
                        x={0}
                        y={RADIUS + 11}
                        textAnchor="middle"
                        dominantBaseline="middle"
                    >
                        180°
                    </text>

                    <text
                        x={-RADIUS - 11}
                        y={0}
                        textAnchor="end"
                        dominantBaseline="middle"
                    >
                        270°
                    </text>
                </g>

                {/* 实时旋转元素 */}
                <g transform={`rotate(${angle})`}>
                    <TransformBox
                        size={BOX_SIZE}
                        radius={BOX_RADIUS}
                    />

                    <path
                        className={styles.directionArrow}
                        d="M 0 0 V -23 M -6 -17 L 0 -23 L 6 -17"
                    />
                </g>

                {/* 旋转中心 */}
                <circle
                    className={styles.rotationCenter}
                    cx={0}
                    cy={0}
                    r={3.5}
                />
            </svg>
        </ArticleDemo>
    );
}
