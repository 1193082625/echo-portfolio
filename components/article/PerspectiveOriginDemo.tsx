"use client";

import { useState, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import styles from "./PerspectiveOriginDemo.module.css";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import { CUBE_FACES } from "./cube-faces";

const DEFAULT_ORIGIN = { x: 25, y: 50 } as const;

const ORIGIN_PRESETS = [
    { label: "左上方", x: 25, y: 25 },
    { label: "正中央", x: 50, y: 50 },
    { label: "右上方", x: 75, y: 25 },
] as const;

export default function PerspectiveOriginDemo() {
    const [originX, setOriginX] = useState<number>(DEFAULT_ORIGIN.x);
    const [originY, setOriginY] = useState<number>(DEFAULT_ORIGIN.y);


    const sceneStyle: CSSProperties & {
        "--origin-x": string;
        "--origin-y": string;
    } = {
        "--origin-x": `${originX}%`,
        "--origin-y": `${originY}%`,
    };

    const cssCode = `perspective-origin: ${sceneStyle["--origin-x"]} ${sceneStyle["--origin-y"]};`;

    function handleReset() {
        setOriginX(DEFAULT_ORIGIN.x);
        setOriginY(DEFAULT_ORIGIN.y);
    }

    return (
        <ArticleDemo
            title="透视原点"
            code={cssCode}
            onReset={handleReset}
            resetLabel="恢复默认参数"
            controls={
                <>
                    <div className={styles.sceneMeta}>
                        <p className={styles.note}>
                            红点代表透视原点。拖动滑块时，立方体本身的位置和朝向保持不变。
                        </p>
                    </div>
                    <DemoActions>
                        {ORIGIN_PRESETS.map(({ label, x, y }) => (
                            <DemoActionButton
                                key={label}
                                aria-pressed={originX === x && originY === y}
                                onClick={() => {
                                    setOriginX(x);
                                    setOriginY(y);
                                }}
                            >
                                {label}
                            </DemoActionButton>
                        ))}
                    </DemoActions>
                    <DemoRangeControl
                        title="水平方向"
                        unit="%"
                        rangeValue={originX}
                        min="0"
                        max="100"
                        step="1"
                        onRangeChange={setOriginX}
                    />
                    <DemoRangeControl
                        title="垂直方向"
                        unit="%"
                        rangeValue={originY}
                        min="0"
                        max="100"
                        step="1"
                        onRangeChange={setOriginY}
                    />
                </>
            }
        >
            <div className={styles.scene} style={sceneStyle}>
                <span className={styles.origin} aria-hidden="true"></span>

                <div className={styles.cube}>
                    {CUBE_FACES.map(({name, rotation}) => (
                        <div
                            key={name}
                            className={styles.face}
                            data-face={name}
                            style={{
                                transform: `${rotation} translateZ(var(--half-size))`,
                            }}
                        >{name}</div>
                    ))}
                </div>
            </div>
        </ArticleDemo>
    )
}