"use client";

import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import { trackEvent } from "@/lib/analytics";
import ArticleDemo from "./ArticleDemo";
import { DemoCheckbox, DemoRangeControl } from "./DemoControls";

import styles from "./ScaleLabDemo.module.css";
import TransformAxes from "./TransformAxes";
import TransformBox from "./TransformBox";

const DEMO_ID = DEMO_IDS.scaleLab;

const DEFAULT_SCALE_X = 1.6;
const DEFAULT_SCALE_Y = 1;
const DEFAULT_UNIFORM = false;

const MAX_SCALE = 2;
const SCALE_STEP = 0.1;

const GRAPH_WIDTH = 320;
const GRAPH_HEIGHT = 220;

const HALF_WIDTH = GRAPH_WIDTH / 2;
const HALF_HEIGHT = GRAPH_HEIGHT / 2;

// 原始方块变长
const BOX_SIZE = 70;
// 方块圆角
const BOX_RADIUS = 6;

const CIRCLE_RADIUS = 21;
// 十字线的半长度
const CROSS_SIZE = 12;

const MARKER_OFFSET = BOX_SIZE / 2 - 10;

export default function ScaleLabDemo() {
    const [scaleX, setScaleX] = useState(DEFAULT_SCALE_X);
    const [scaleY, setScaleY] = useState(DEFAULT_SCALE_Y);
    // 是否开启等比例缩放
    const [uniform, setUniform] = useState(DEFAULT_UNIFORM);

    const trackScaleX = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_x`);
    const trackScaleY = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_y`);

    const cssCode = uniform
        ? `transform: scale(${scaleX.toFixed(1)});`
        : `transform: scale(${scaleX.toFixed(1)}, ${scaleY.toFixed(1)});`;

    function handleScaleXChange(value: number) {
        setScaleX(value);

        if (uniform) {
            setScaleY(value);
        }

        trackScaleX(value);
    }

    function handleScaleYChange(value: number) {
        setScaleY(value);

        if (uniform) {
            setScaleX(value);
        }

        trackScaleY(value);
    }

    function handleUniformChange(checked: boolean) {
        setUniform(checked);

        if (checked) {
            setScaleY(scaleX);
        }

        trackEvent("parameterChange", `${DEMO_ID}_uniform_${checked ? "on" : "off"}`)
    }

    function handleReset() {
        setScaleX(DEFAULT_SCALE_X);
        setScaleY(DEFAULT_SCALE_Y);
        setUniform(DEFAULT_UNIFORM);
    }

    return (
        <ArticleDemo
            number={6}
            demoId={DEMO_ID}
            title="缩放实验室"
            description="分别调整 X 轴和 Y 轴的缩放比例，观察元素的大小和形态变化。尝试负数缩放，通过方块上的圆点观察镜像效果。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    <DemoCheckbox
                        label="保持等比例缩放"
                        checked={uniform}
                        onCheckedChange={handleUniformChange}
                    />

                    <DemoRangeControl
                        title="X 轴缩放"
                        rangeValue={scaleX}
                        min={String(-MAX_SCALE)}
                        max={String(MAX_SCALE)}
                        step={String(SCALE_STEP)}
                        precision={1}
                        onRangeChange={handleScaleXChange}
                    />

                    <DemoRangeControl
                        title="Y 轴缩放"
                        rangeValue={scaleY}
                        min={String(-MAX_SCALE)}
                        max={String(MAX_SCALE)}
                        step={String(SCALE_STEP)}
                        precision={1}
                        onRangeChange={handleScaleYChange}
                    />
                </div>
            }
        >
            <svg
                className={styles.graph}
                viewBox={`${-HALF_WIDTH} ${-HALF_HEIGHT} ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
                role="img"
                aria-label={`当前 X 轴缩放比例为 ${scaleX.toFixed(1)}，Y 轴缩放比例为 ${scaleY.toFixed(1)}`}
            >
                {/* 水平和垂直辅助轴 */}
                <TransformAxes
                    halfWidth={140}
                    halfHeight={100}
                    variant="subtle"
                />
                {/* 实时缩放元素 */}
                <g transform={`scale(${scaleX} ${scaleY})`}>
                    <TransformBox
                        size={BOX_SIZE}
                        radius={BOX_RADIUS}
                    />

                    <circle
                        className={styles.innerCircle}
                        cx={0}
                        cy={0}
                        r={CIRCLE_RADIUS}
                    />

                    <path
                        className={styles.cross}
                        d={`
                            M ${-CROSS_SIZE} 0 H ${CROSS_SIZE}
                            M 0 ${-CROSS_SIZE} V ${CROSS_SIZE}
                        `}
                    />

                    {/* 镜像方向标记 */}
                    <circle
                        className={styles.directionMarker}
                        cx={MARKER_OFFSET}
                        cy={-MARKER_OFFSET}
                        r={3}
                    />
                </g>

                {/* 原始尺寸 */}
                <TransformBox
                    size={BOX_SIZE}
                    radius={BOX_RADIUS}
                    variant="origin"
                />

                {/* 缩放中心 */}
                <circle
                    className={styles.scaleCenter}
                    cx={0}
                    cy={0}
                    r={3}
                />
            </svg>
        </ArticleDemo>
    )
}