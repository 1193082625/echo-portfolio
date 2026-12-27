"use client";

import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./SkewLabDemo.module.css";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";
import TransformAxes from "./TransformAxes";
import TransformBox from "./TransformBox";
import { degreesToRadians } from "@/lib/transform-math";

const DEMO_ID = DEMO_IDS.skewLab;

const DEFAULT_SKEW_X = 20;
const DEFAULT_SKEW_Y = 0;

const MAX_SKEW = 45;

const GRAPH_WIDTH = 320;
const GRAPH_HEIGHT = 220;

const HALF_WIDTH = GRAPH_WIDTH / 2;
const HALF_HEIGHT = GRAPH_HEIGHT / 2;

const BOX_SIZE = 70;
const HALF_BOX_SIZE = BOX_SIZE / 2;
const BOX_RADIUS = 6;

export default function SkewLabDemo() {
    const [skewX, setSkewX] = useState(DEFAULT_SKEW_X);
    const [skewY, setSkewY] = useState(DEFAULT_SKEW_Y);

    const tanX = Math.tan(degreesToRadians(skewX));
    const tanY = Math.tan(degreesToRadians(skewY));

    const skewMatrix = `matrix(1 ${tanY} ${tanX} 1 0 0)`;

    // 判断是否发生退化
    const determinant = 1 - tanX * tanY;
    const isDegenerate = Math.abs(determinant) < 0.000001;

    const trackSkewX = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_x`);

    const trackSkewY = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_y`);

    const cssCode = `transform: skew(${skewX}deg, ${skewY}deg);`;

    function handleSkewXChange(value: number) {
        setSkewX(value);
        trackSkewX(value);
    }

    function handleSkewYChange(value: number) {
        setSkewY(value);
        trackSkewY(value);
    }

    function handleReset() {
        setSkewX(DEFAULT_SKEW_X);
        setSkewY(DEFAULT_SKEW_Y);
    }

    return (
        <ArticleDemo
            number={7}
            demoId={DEMO_ID}
            title="倾斜实验"
            description="分别调整 X 轴和 Y 轴的倾斜角度，观察元素形态和内部线条的变化。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    <DemoRangeControl
                        title="X 轴倾斜"
                        unit="°"
                        rangeValue={skewX}
                        min={String(-MAX_SKEW)}
                        max={String(MAX_SKEW)}
                        step="1"
                        onRangeChange={handleSkewXChange}
                    />

                    <DemoRangeControl
                        title="Y 轴倾斜"
                        unit="°"
                        rangeValue={skewY}
                        min={String(-MAX_SKEW)}
                        max={String(MAX_SKEW)}
                        step="1"
                        onRangeChange={handleSkewYChange}
                    />
                </div>
            }
            footer={
                isDegenerate ? (
                    <span className={styles.hint}>
                        当前倾斜组合使图形退化为一条直线，面积为零。
                    </span>
                ) : undefined
            }
        >
            {/* role="img" 告诉辅助技术这是什么 */}
            {/* aria-label 告诉辅助技术这张图片表达了什么 */}
            <svg
                className={styles.graph}
                viewBox={`${-HALF_WIDTH} ${-HALF_HEIGHT} ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
                role="img"
                aria-label={`当前 X 轴倾斜 ${skewX} 度，Y 轴倾斜 ${skewY} 度`}
            >
                {/* 水平和垂直辅助轴 */}
                <TransformAxes
                    halfWidth={140}
                    halfHeight={100}
                    variant="subtle"
                />

                {/* 初始位置 */}
                <TransformBox
                    size={BOX_SIZE}
                    radius={BOX_RADIUS}
                    variant="origin"
                />

                {/* 实时倾斜元素 */}
                <g transform={skewMatrix}>
                    <TransformBox
                        size={BOX_SIZE}
                        radius={BOX_RADIUS}
                        crossHalfSize={HALF_BOX_SIZE}
                    />
                </g>
            </svg>
        </ArticleDemo>
    )
}
