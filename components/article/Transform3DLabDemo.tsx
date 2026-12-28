"use client";

import { useState } from "react";
import styles from "./Transform3DLabDemo.module.css";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoActions, DemoRangeControl, DemoResetButton } from "./DemoControls";
import CopyableCode from "./CopyableCode";

export default function Transform3DLabDemo() {
    const [rotateX, setRotateX] = useState(0);
    const [rotateY, setRotateY] = useState(0);
    const [rotateZ, setRotateZ] = useState(0);

    const [mode, setMode] = useState<"rotate" | "translate">("rotate");
    const [translateX, setTranslateX] = useState(0);
    const [translateY, setTranslateY] = useState(0)
    const [translateZ, setTranslateZ] = useState(0);

    const transform = [
        `translate3d(${translateX}px, ${translateY}px, ${translateZ}px)`,
        `rotateX(${rotateX}deg)`,
        `rotateY(${rotateY}deg)`,
        `rotateZ(${rotateZ}deg)`,
    ].join("\n");

    const cssCode = `transform:\n ${transform};`;

    function handleReset() {
        setRotateX(0);
        setRotateY(0);
        setRotateZ(0);
        setTranslateX(0);
        setTranslateY(0);
        setTranslateZ(0);
    }

    return (
        <ArticleDemo
            number={1}
            title="三维空间变换"
            controls={
                <>
                    <p className={styles.note}>为了便于观察三维变换，本实验已预设 600px 的透视距离。</p>
                    <DemoActions>
                        <DemoActionButton aria-pressed={mode === "rotate"} onClick={() => setMode("rotate")}>旋转</DemoActionButton>
                        <DemoActionButton aria-pressed={mode === "translate"} onClick={() => setMode("translate")}>平移</DemoActionButton>
                    </DemoActions>

                    {mode === "rotate" && (
                        <>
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
                            <DemoRangeControl
                                title="rotateZ"
                                unit="°"
                                rangeValue={rotateZ}
                                min="-180"
                                max="180"
                                step="1"
                                onRangeChange={setRotateZ}
                            />
                        </>
                    )}

                    {mode === "translate" && (
                        <>
                            <DemoRangeControl
                                title="translateX"
                                unit="px"
                                rangeValue={translateX}
                                min="-80"
                                max="80"
                                step="1"
                                onRangeChange={setTranslateX}
                            />
                            <DemoRangeControl
                                title="translateY"
                                unit="px"
                                rangeValue={translateY}
                                min="-60"
                                max="60"
                                step="1"
                                onRangeChange={setTranslateY}
                            />
                            <DemoRangeControl
                                title="translateZ"
                                unit="px"
                                rangeValue={translateZ}
                                min="-120"
                                max="120"
                                step="1"
                                onRangeChange={setTranslateZ}
                            />
                        </>
                    )}


                    <div className={styles.details}>
                        <DemoResetButton label="重置变换" onReset={handleReset} />
                        <CopyableCode code={cssCode} language="css" collapsible={false} />
                    </div>
                </>
            }
        >
            <div className={styles.scene}>
                <span className={styles.axisX} aria-hidden="true">+X</span>
                <span className={styles.axisY} aria-hidden="true">+Y</span>
                <div className={styles.origin} aria-hidden="true"></div>
                <div className={styles.plane} style={{transform}}>
                    CSS
                </div>
            </div>
        </ArticleDemo>
    )

}