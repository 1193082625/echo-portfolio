"use client";

import { useState } from "react";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./SkewLabDemo.module.css";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";
import ArticleDemo from "./ArticleDemo";
import { DemoRangeControl } from "./DemoControls";

const DEMO_ID = DEMO_IDS.skewLab;

const DEFAULT_SKEW_X = 20;
const DEFAULT_SKEW_Y = 0;

const MAX_SKEW = 45;

export default function SkewLabDemo() {
    const [skewX, setSkewX] = useState(DEFAULT_SKEW_X);
    const [skewY, setSkewY] = useState(DEFAULT_SKEW_Y);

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
        >
            <div className={styles.preview}>
                <span>X = {skewX}°</span>
                <span>Y = {skewY}°</span>
            </div>
        </ArticleDemo>
    )
}