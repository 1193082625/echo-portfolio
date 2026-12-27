"use client";

import styles from "./TransformOrderDemo.module.css";

import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";
import { degreesToRadians } from "@/lib/transform-math";
import TransformAxes from "./TransformAxes";
import TransformBox from "./TransformBox";

interface TransformOrderPanelProps {
    config: ReturnType<typeof createTransformConfig>;
    distance: number;
    angle: number;
}

const DEMO_ID = DEMO_IDS.transformOrder;

const DEFAULT_DISTANCE = 35;
const DEFAULT_ANGLE = 55;

const MAX_DISTANCE = 60;
const MAX_ANGLE = 180;

const GRAPH_SIZE = 180;
const HALF_GRAPH_SIZE = GRAPH_SIZE / 2;

const BOX_SIZE = 30;
const BOX_RADIUS = 4;

const AXIS_LENGTH = 84;

type TransformOrder = "A" | "B";

function createTransformConfig(
    order: TransformOrder,
    distance: number,
    angle: number,
) {
    const translate = {
        css: `translateX(${distance}px)`,
        svg: `translate(${distance} 0)`,
    };

    const rotate = {
        css: `rotate(${angle}deg)`,
        svg: `rotate(${angle})`,
    };

    const steps = order === "A"
        ? [translate, rotate]
        : [rotate, translate];

    const title = order === "A"
        ? "A · 先旋转，再位移"
        : "B · 先位移，再旋转";

    const cssLines = steps.map((step) => step.css);

    const cssTransform = cssLines.join(" ");

    const svgTransform = steps
        .map((step) => step.svg)
        .join(" ");

    return {
        order,
        title,
        cssLines,
        cssTransform,
        svgTransform,
    };
}

function TransformOrderPanel({
    config,
    distance,
    angle,
}: TransformOrderPanelProps) {
    const {
        order,
        title,
        cssLines,
        svgTransform,
    } = config;

    const isGroupA = order === "A";

    const radians = degreesToRadians(angle);

    // 方块最终中心坐标
    const centerX = isGroupA
        ? distance
        : distance * Math.cos(radians);

    const centerY = isGroupA
        ? 0
        : distance * Math.sin(radians);

    return (
        <div
            className={styles.panel}
            data-order={order}
        >
            <svg
                className={styles.graph}
                viewBox={`${-HALF_GRAPH_SIZE} ${-HALF_GRAPH_SIZE} ${GRAPH_SIZE} ${GRAPH_SIZE}`}
                role="img"
                aria-label={`${title}，位移距离 ${distance} 像素，旋转角度 ${angle} 度`}
            >
                {/* 坐标轴 */}
                <TransformAxes
                    halfWidth={AXIS_LENGTH}
                    halfHeight={AXIS_LENGTH}
                    variant="subtle"
                />

                {/* 初始位置 */}
                <TransformBox
                    size={BOX_SIZE}
                    radius={BOX_RADIUS}
                    variant="origin"
                />

                {/* 位移辅助线 */}
                <line
                    className={styles.guide}
                    x1={0}
                    y1={0}
                    x2={centerX}
                    y2={centerY}
                />

                {/* 坐标原点 */}
                <circle
                    className={styles.originPoint}
                    cx={0}
                    cy={0}
                    r={2.5}
                />

                {/* 实时变换方块 */}
                <g transform={svgTransform}>
                    <TransformBox
                        size={BOX_SIZE}
                        radius={BOX_RADIUS}
                        tone={isGroupA ? "default" : "blue"}
                    />

                    {/* 方向箭头 */}
                    <path
                        className={styles.arrow}
                        d="M 0 7 V -7 M -5 -2 L 0 -7 L 5 -2"
                    />
                </g>
            </svg>

            <strong>{title}</strong>

            <div className={styles.codeLines}>
                {cssLines.map((line) => (
                    <code key={line}>
                        {line}
                    </code>
                ))}
            </div>
        </div>
    );
}


export default function TransformOrderDemo() {
    const [distance, setDistance] = useState(DEFAULT_DISTANCE);
    const [angle, setAngle] = useState(DEFAULT_ANGLE);

    const trackDistance = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_distance`);

    const trackAngle = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_angle`);

    const configA = createTransformConfig("A", distance, angle);
    const configB = createTransformConfig("B", distance, angle);

    const cssCode = `/* ${configA.title} */
.element-a {
    transform: ${configA.cssTransform};
}

/* ${configB.title} */
.element-b {
    transform: ${configB.cssTransform};
}`;

    function handleDistanceChange(value: number) {
        setDistance(value);
        trackDistance(value);
    }

    function handleAngleChange(value: number) {
        setAngle(value);
        trackAngle(value);
    }

    function handleReset() {
        setDistance(DEFAULT_DISTANCE);
        setAngle(DEFAULT_ANGLE);
    }

    return (
        <ArticleDemo
            number={10}
            demoId={DEMO_ID}
            title="变换顺序对比实验"
            description="两个元素使用相同的参数，仅交换变换函数的书写顺序。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <>
                    <DemoRangeControl
                        title="位移距离"
                        unit="px"
                        rangeValue={distance}
                        min="0"
                        max={String(MAX_DISTANCE)}
                        step="1"
                        onRangeChange={handleDistanceChange}
                    />

                    <DemoRangeControl
                        title="旋转角度"
                        unit="°"
                        rangeValue={angle}
                        min={String(-MAX_ANGLE)}
                        max={String(MAX_ANGLE)}
                        step="1"
                        onRangeChange={handleAngleChange}
                    />
                </>
            }
        >
            <div className={styles.comparison}>
                <TransformOrderPanel
                    config={configA}
                    distance={distance}
                    angle={angle}
                />

                <TransformOrderPanel
                    config={configB}
                    distance={distance}
                    angle={angle}
                />
            </div>
        </ArticleDemo>
    )
}