"use client";


import { useId, useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";

import styles from "./TranslateLabDemo.module.css";

const DEMO_ID = DEMO_IDS.translateLab;

const DEFAULT_X = 35;
const DEFAULT_Y = 15;

const MAX_X = 120;
const MAX_Y = 80;

const GRAPH_WIDTH = 320;
const GRAPH_HEIGHT = 220;

const HALF_WIDTH = GRAPH_WIDTH / 2;
const HALF_HEIGHT = GRAPH_HEIGHT / 2;

const GRID_SIZE = 20;

const BOX_SIZE = 50;
const HALF_BOX_SIZE = BOX_SIZE / 2;
const BOX_RADIUS = 5;

export default function TranslateLabDemo() {
    const gridId = useId();

    const [x, setX] = useState(DEFAULT_X);
    const [y, setY] = useState(DEFAULT_Y);

    const trackX = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_x`);

    const trackY = useDebouncedTrackEvent("parameterChange", `${DEMO_ID}_y`);

    const cssCode = `transform: translate(${x}px, ${y}px);`;

    function handleXChange(value: number) {
        setX(value);
        trackX(value);
    }

    function handleYChange(value: number) {
        setY(value);
        trackY(value);
    }

    function handleReset() {
        setX(DEFAULT_X);
        setY(DEFAULT_Y);
    }

    return (
        <ArticleDemo
            number={4}
            demoId={DEMO_ID}
            title="位移实验室"
            description="拖动滑块，观察元素沿 X 轴和 Y 轴移动时的位置变化。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    <DemoRangeControl
                        title="X 轴位移"
                        unit="px"
                        rangeValue={x}
                        min={String(-MAX_X)}
                        max={String(MAX_X)}
                        step="1"
                        onRangeChange={handleXChange}
                    />

                    <DemoRangeControl
                        title="Y 轴位移"
                        unit="px"
                        rangeValue={y}
                        min={String(-MAX_Y)}
                        max={String(MAX_Y)}
                        step="1"
                        onRangeChange={handleYChange}
                    />
                </div>
            }
        >
            <svg
                className={styles.graph}
                viewBox={`${-HALF_WIDTH} ${-HALF_HEIGHT} ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
                role="img"
                aria-label={`二维坐标系，X 轴正方向向右，Y 轴正方向向下。当前元素 X 轴位移 ${x} 像素，Y 轴位移 ${y} 像素。`}
            >
                {/* defs 定义图形资源，是 definitions 的缩写 ； 放在 <defs> 中的内容不会直接显示在画布上，需要其他元素引用 */}
                <defs>
                    {/* 
                        <pattern>：定义重复图案
                        patternUnits="userSpaceOnUse" 表示使用当前 SVG 用户坐标系中的单位来定义图案尺寸和位置。
                     */}
                    <pattern
                        id={gridId}
                        width={GRID_SIZE}
                        height={GRID_SIZE}
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            className={styles.gridLine}
                            d={`M ${GRID_SIZE} 0 H 0 V ${GRID_SIZE}`}
                        />
                    </pattern>
                </defs>

                {/* 背景网格 */}
                <rect
                    x={-HALF_WIDTH}
                    y={-HALF_HEIGHT}
                    width={GRAPH_WIDTH}
                    height={GRAPH_HEIGHT}
                    fill={`url(#${gridId})`}
                />

                {/* 坐标轴 */}
                <g className={styles.axis}>
                    {/* X 轴 */}
                    <line
                        x1={-HALF_WIDTH}
                        y1={0}
                        x2={HALF_WIDTH}
                        y2={0}
                    />

                    {/* Y 轴 */}
                    <line
                        x1={0}
                        y1={-HALF_HEIGHT}
                        x2={0}
                        y2={HALF_HEIGHT}
                    />
                </g>

                {/* 元素初始位置 */}
                <rect
                    className={styles.originBox}
                    x={-HALF_BOX_SIZE}
                    y={-HALF_BOX_SIZE}
                    width={BOX_SIZE}
                    height={BOX_SIZE}
                    rx={BOX_RADIUS}
                />

                {/* 位移辅助线 */}
                <path
                    className={styles.translateGuide}
                    d={`M 0 0 H ${x} V ${y}`}
                />

                {/* 实时位移元素 */}
                <g transform={`translate(${x} ${y})`}>
                    <rect
                        className={styles.box}
                        x={-HALF_BOX_SIZE}
                        y={-HALF_BOX_SIZE}
                        width={BOX_SIZE}
                        height={BOX_SIZE}
                        rx={BOX_RADIUS}
                    />

                    <circle
                        className={styles.centerPoint}
                        cx={0}
                        cy={0}
                        r={3}
                    />
                </g>

                {/* 坐标轴名称 */}
                <g className={styles.axisLabel}>
                    <text
                        x={HALF_WIDTH - 10}
                        y={-8}
                        textAnchor="end"
                    >
                        X
                    </text>

                    <text
                        x={8}
                        y={HALF_HEIGHT - 8}
                    >
                        Y
                    </text>
                </g>
            </svg>
        </ArticleDemo>
    )
}