"use client";

import { type CSSProperties, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import styles from "./CubeExplosionDemo.module.css";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import CubeFaces from "./CubeFaces";

const FACE_LABELS = {
    FRONT: "前",
    BACK: "后",
    LEFT: "左",
    RIGHT: "右",
    TOP: "上",
    BOTTOM: "下",
} as const;

const EXPLODED_DISTANCE = 35;
const ASSEMBLED_DISTANCE = 0;
const DEFAULT_ROTATE_X = -25;
const DEFAULT_ROTATE_Y = -35;

export default function CubeExplosionDemo() {
    const [separation, setSeparation] = useState(EXPLODED_DISTANCE);
    const [rotateX, setRotateX] = useState(DEFAULT_ROTATE_X);
    const [rotateY, setRotateY] = useState(DEFAULT_ROTATE_Y);

    const transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    const cubeStyle: CSSProperties & { "--separation": string } = {
        "--separation": `${separation}px`,
        transform,
    };
    const cssCode = `.cube {
    --edge: 80px;
    --separation: ${cubeStyle["--separation"]};
    --face-distance: calc(var(--edge) / 2 + var(--separation));
    transform-style: preserve-3d;
    transform: ${transform};
}

.face--front {
    transform: translateZ(var(--face-distance));
}`;

    function handleReset() {
        setSeparation(EXPLODED_DISTANCE);
        setRotateX(DEFAULT_ROTATE_X);
        setRotateY(DEFAULT_ROTATE_Y);
    }

    return (
        <ArticleDemo
            number={4}
            title="立方体空间分解"
            code={cssCode}
            codeCollapsible={false}
            onReset={handleReset}
            resetLabel="恢复默认参数"
            controls={
                <>
                    <p className={styles.note}>
                        实验中使用边长为 80px 的立方体。合拢时，每个面距离中心 40px，
                        分解时再加上滑块设定的额外距离。
                    </p>
                    <div className={styles.actions}>
                        <DemoActions>
                            <DemoActionButton
                                aria-pressed={separation === EXPLODED_DISTANCE}
                                onClick={() => setSeparation(EXPLODED_DISTANCE)}
                            >
                                分解立方体
                            </DemoActionButton>
                            <DemoActionButton
                                aria-pressed={separation === ASSEMBLED_DISTANCE}
                                onClick={() => setSeparation(ASSEMBLED_DISTANCE)}
                            >
                                组成立方体
                            </DemoActionButton>
                        </DemoActions>
                    </div>
                    <DemoRangeControl
                        title="额外分离距离"
                        unit="px"
                        rangeValue={separation}
                        min="0"
                        max="50"
                        step="1"
                        onRangeChange={setSeparation}
                    />
                    <DemoRangeControl
                        title="rotateX"
                        unit="°"
                        rangeValue={rotateX}
                        min="-180"
                        max="180"
                        step="1"
                        onRangeChange={setRotateX}
                    />
                    <DemoRangeControl
                        title="rotateY"
                        unit="°"
                        rangeValue={rotateY}
                        min="-180"
                        max="180"
                        step="1"
                        onRangeChange={setRotateY}
                    />
                </>
            }
        >
            <div className={styles.scene}>
                <div className={styles.cube} style={cubeStyle}>
                    <CubeFaces labels={FACE_LABELS} />
                </div>
            </div>
        </ArticleDemo>
    )
}
