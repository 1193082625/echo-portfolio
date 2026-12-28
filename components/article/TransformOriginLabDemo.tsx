"use client";

import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./TransformOriginLabDemo.module.css";
import { trackEvent } from "@/lib/analytics";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoRangeControl } from "./DemoControls";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import TransformBox from "./TransformBox";

const DEMO_ID = DEMO_IDS.transformOriginLab;

const ORIGIN_OPTIONS = [
    { key: "top-left", label: "左上", x: 0, y: 0, },
    { key: "top-center", label: "中上", x: 50, y: 0, },
    { key: "top-right", label: "右上", x: 100, y: 0, },

    { key: "center-left", label: "左中", x: 0, y: 50, },
    { key: "center-center", label: "中心", x: 50, y: 50, },
    { key: "center-right", label: "右中", x: 100, y: 50, },

    { key: "bottom-left", label: "左下", x: 0, y: 100, },
    { key: "bottom-center", label: "中下", x: 50, y: 100, },
    { key: "bottom-right", label: "右下", x: 100, y: 100, },
] as const;

const DEFAULT_ANGLE = 130;
const DEFAULT_SCALE = 0.7;

const MAX_ANGLE = 180;

const MIN_SCALE = 0.5;
const MAX_SCALE = 1.5;
const SCALE_STEP = 0.1;

// 画布宽高比
const GRAPH_RATIO = 4 / 3;

// 最小画布宽度
const MIN_GRAPH_WIDTH = 300;

// 图形与画布边缘之间预留的空间
const GRAPH_PADDING = 10;

const BOX_SIZE = 80;
const HALF_BOX_SIZE = BOX_SIZE / 2;
const BOX_RADIUS = 5;

const MARKER_SIZE = 11;
const MARKER_RADIUS = 4.5;

const CROSS_SIZE = 26;

// 获取数组中任意一个元素的类型
type OriginOption = (typeof ORIGIN_OPTIONS)[number];

type OriginKey = OriginOption["key"];

const DEFAULT_ORIGIN: OriginKey = "center-center";

function calculateGraphSize(
    originX: number,
    originY: number,
) {
    // 变换原点到最远顶点的水平和垂直距离
    const maxDistanceX = HALF_BOX_SIZE + Math.abs(originX);

    const maxDistanceY = HALF_BOX_SIZE + Math.abs(originY);

    // 最大缩放比例下的旋转半径
    // Math.hypot(3, 4) 等价于 Math.sqrt(3 ** 2 + 4 ** 2); 勾股定理
    const maxRadius = Math.hypot(maxDistanceX, maxDistanceY) * MAX_SCALE;

    // 从画布中心到图形最远边界所需的空间
    const requiredHalfWidth =
        Math.abs(originX) + maxRadius + GRAPH_PADDING;

    const requiredHalfHeight =
        Math.abs(originY) + maxRadius + GRAPH_PADDING;

    // 保持固定宽高比，同时保证图形完整显示
    const width = Math.max(
        MIN_GRAPH_WIDTH,
        requiredHalfWidth * 2,
        requiredHalfHeight * 2 * GRAPH_RATIO
    );

    const height = width / GRAPH_RATIO;

    return {
        width,
        height,
    };
}

export default function TransformOriginLabDemo() {
    const [originKey, setOriginKey] = useState<OriginKey>(DEFAULT_ORIGIN);

    const [angle, setAngle] = useState(DEFAULT_ANGLE);

    const [scale, setScale] = useState(DEFAULT_SCALE);

    const trackAngle = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_angle`);

    const trackScale = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_scale`);

    const origin = ORIGIN_OPTIONS.find((option) => option.key === originKey) ?? ORIGIN_OPTIONS[4];

    // 将 CSS 百分比坐标转换为以方块中心为原点的 SVG 坐标
    const originX = origin.x / 100 * BOX_SIZE - HALF_BOX_SIZE;
    const originY = origin.y / 100 * BOX_SIZE - HALF_BOX_SIZE;

    const graphSize = calculateGraphSize(originX, originY);

    const viewBox = [
        -graphSize.width / 2,
        -graphSize.height / 2,
        graphSize.width,
        graphSize.height,
    ].join(" ");

    // 对图形中的点从右向左应用变换：
    // 1. 将指定变换原点移动到坐标原点
    // 2. 执行缩放和旋转
    // 3. 将变换原点移回原来的位置
    const boxTransform = `
    translate(${originX} ${originY})
    rotate(${angle})
    scale(${scale})
    translate(${-originX} ${-originY})
`;

    const cssCode = `transform-origin: ${origin.x}% ${origin.y}%;
transform: rotate(${angle}deg) scale(${scale.toFixed(1)});`;

    function handleOriginChange(key: OriginKey) {
        if (key === originKey) return;

        setOriginKey(key);

        trackEvent("parameterChange", `${DEMO_ID}_${key}`);
    }

    function handleAngleChange(value: number) {
        setAngle(value);
        trackAngle(value);
    }

    function handleScaleChange(value: number) {
        setScale(value);
        trackScale(value);
    }

    function handleReset() {
        setOriginKey(DEFAULT_ORIGIN);
        setAngle(DEFAULT_ANGLE);
        setScale(DEFAULT_SCALE);
    }

    return (
        <ArticleDemo
            number={8}
            demoId={DEMO_ID}
            title="变换原点实验室"
            description="选择不同的变换原点，观察元素旋转和缩放时的位置变化。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <>
                    <div
                        className={styles.originGrid}
                        role="group"
                        aria-label="选择变换原点"
                    >
                        {ORIGIN_OPTIONS.map((option) => (
                            <DemoActionButton
                                key={option.key}
                                aria-pressed={originKey === option.key}
                                onClick={() =>
                                    handleOriginChange(option.key)
                                }
                            >
                                {option.label}
                            </DemoActionButton>
                        ))}
                    </div>

                    <DemoRangeControl
                        title="旋转角度"
                        unit="°"
                        rangeValue={angle}
                        min={String(-MAX_ANGLE)}
                        max={String(MAX_ANGLE)}
                        step="1"
                        onRangeChange={handleAngleChange}
                    />

                    <DemoRangeControl
                        title="缩放比例"
                        rangeValue={scale}
                        min={String(MIN_SCALE)}
                        max={String(MAX_SCALE)}
                        step={String(SCALE_STEP)}
                        precision={1}
                        onRangeChange={handleScaleChange}
                    />
                </>
            }
        >
            <svg
                className={styles.graph}
                viewBox={viewBox}
                role="img"
                aria-label={`当前变换原点为${origin.label}，旋转 ${angle} 度，缩放比例为 ${scale.toFixed(1)}`}
            >
                {/* 初始位置 */}
                <TransformBox
                    size={BOX_SIZE}
                    radius={BOX_RADIUS}
                    variant="origin"
                />

                {/* 实时变换元素 */}
                <g transform={boxTransform}>
                    <TransformBox
                        size={BOX_SIZE}
                        radius={BOX_RADIUS}
                        crossHalfSize={CROSS_SIZE}
                    />
                </g>

                {/* 变换原点 */}
                <g transform={`translate(${originX} ${originY})`}>
                    <path
                        className={styles.originCross}
                        d={`
                            M ${-MARKER_SIZE} 0 H ${MARKER_SIZE}
                            M 0 ${-MARKER_SIZE} V ${MARKER_SIZE}
                        `}
                    />

                    <circle
                        className={styles.originPoint}
                        cx={0}
                        cy={0}
                        r={MARKER_RADIUS}
                    />
                </g>
            </svg>

            <p className={styles.originHint}>
                红色标记为变换原点
            </p>
        </ArticleDemo>
    )
}
