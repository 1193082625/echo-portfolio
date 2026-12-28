
"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import styles from "./BackfaceVisibilityDemo.module.css";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";

const DEFAULT_VISIBILITY = "visible";
const DEFAULT_ROTATION = 180;

export default function BackfaceVisibilityDemo() {
    const [backfaceVisibility, setBackfaceVisibility] = useState<"visible" | "hidden">(DEFAULT_VISIBILITY);
    const [rotateY, setRotateY] = useState(DEFAULT_ROTATION);
    const transform = `rotateY(${rotateY}deg)`;
    const cssCode = `backface-visibility: ${backfaceVisibility};\ntransform: ${transform};`;

    function handleReset() {
        setBackfaceVisibility(DEFAULT_VISIBILITY);
        setRotateY(DEFAULT_ROTATION);
    }

    return (
        <ArticleDemo
            title="背面可见性"
            code={cssCode}
            onReset={handleReset}
            resetLabel="恢复默认参数"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton
                            aria-pressed={backfaceVisibility === "visible"}
                            onClick={() => setBackfaceVisibility("visible")}
                        >
                            visible
                        </DemoActionButton>
                        <DemoActionButton
                            aria-pressed={backfaceVisibility === "hidden"}
                            onClick={() => setBackfaceVisibility("hidden")}
                        >
                            hidden
                        </DemoActionButton>
                    </DemoActions>
                    <DemoRangeControl
                        title="rotateY"
                        unit="°"
                        rangeValue={rotateY}
                        min="0"
                        max="360"
                        step="1"
                        onRangeChange={setRotateY}
                    />
                    <p className={styles.note}>
                        旋转至背面后，切换属性值，观察元素是否仍然可见。
                    </p>
                </>
            }
        >
            <div className={styles.scene}>
                <div className={styles.card} style={{ backfaceVisibility, transform }}>CSS</div>
            </div>
        </ArticleDemo>
    )
}