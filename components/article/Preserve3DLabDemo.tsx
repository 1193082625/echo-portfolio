

"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import styles from "./Preserve3DLabDemo.module.css";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";

const DEFAULT_TRANSFORM_STYLE = "preserve-3d";
const DEFAULT_ANGLE = 45;

const PLANES = [
    { depth: -60, label: "Z = −60", tone: "back" },
    { depth: 0, label: "Z = 0", tone: "center" },
    { depth: 60, label: "Z = +60", tone: "front" },
]

export default function Preserve3DLabDemo() {
    const [transformStyle, setTransformStyle] = useState<"flat" | "preserve-3d">(DEFAULT_TRANSFORM_STYLE);

    const [angle, setAngle] = useState(DEFAULT_ANGLE);
    const transform = `rotateY(${angle}deg)`;
    const cssCode = `transform-style: ${transformStyle};\ntransform: ${transform};`;

    function handleReset() {
        setTransformStyle(DEFAULT_TRANSFORM_STYLE);
        setAngle(DEFAULT_ANGLE);
    }

    return (
        <ArticleDemo
            number={3}
            title="保留三维空间"
            code={cssCode}
            onReset={handleReset}
            resetLabel="恢复默认参数"
            controls={
                <>
                    <DemoRangeControl
                        title="父元素旋转角度"
                        unit="°"
                        rangeValue={angle}
                        min="0"
                        max="90"
                        step="1"
                        onRangeChange={setAngle}
                    />
                    <p className={styles.note} role="status">
                        {transformStyle === "flat"
                            ? "三个平面被压到父元素的同一平面上，随父元素旋转时轮廓重合。"
                            : "三个平面保留各自的 Z 轴深度，并随着父元素在三维空间中一起旋转。"}
                    </p>
                </>
            }
        >
            <div className={styles.modeControls}>
                <DemoActions>
                    <DemoActionButton
                        aria-pressed={transformStyle === "flat"}
                        onClick={() => setTransformStyle("flat")}
                    >
                        flat
                    </DemoActionButton>
                    <DemoActionButton
                        aria-pressed={transformStyle === "preserve-3d"}
                        onClick={() => setTransformStyle("preserve-3d")}
                    >
                        preserve-3d
                    </DemoActionButton>
                </DemoActions>
            </div>
            <div className={styles.scene}>
                <div className={styles.group} style={{ transformStyle, transform }}>
                    {PLANES.map(({ depth, label, tone }) => (
                        <div
                            key={depth}
                            className={styles.plane}
                            data-tone={tone}
                            style={{ transform: `translateZ(${depth}px)` }}
                        >
                            {label}
                        </div>
                    ))}
                </div>
            </div>
        </ArticleDemo>
    )
}