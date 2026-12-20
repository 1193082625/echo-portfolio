"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import PressButton from "./PressButton";
import CopyableCode from "./CopyableCode";
import DemoControls, {DemoResetButton, DemoRangeControl} from "./DemoControls";
import styles from './ButtonFeedbackDemo.module.css';

export default function ButtonFeedbackDemo() {
    const defaults = {
        pressScale: 0.9,
        durationMs: 300,
        easing: "ease-out",
    }

    const [pressScale, setPressScale] = useState(defaults.pressScale);
    const [durationMs, setDurationMs] = useState(defaults.durationMs);
    const [easing, setEasing] = useState(defaults.easing);

    const cssCode = [
        "button {",
        `  transition: transform ${durationMs}ms ${easing};`,
        "}",
        "",
        "button:active {",
        `  transform: scale(${pressScale.toFixed(2)});`,
        "}",
    ].join("\n");

    return (
        <ArticleDemo
            number={1}
            title="按钮点击反馈"
            description="点击或长按按钮，比较两种交互反馈。"
            controls={
                <>
                    <DemoRangeControl
                        title="按压缩放比例"
                      min="0.7"
                      max="1"
                      step="0.01"
                      rangeValue={Number(pressScale.toFixed(2))}
                      onRangeChange={(val) => setPressScale(val)}
                    />
              
                  <DemoControls
                  durationMs={durationMs}
                  easing={easing}
                  onDurationChange={setDurationMs}
                  onEasingChange={setEasing} />
                </>
            }
            code={
                <CopyableCode code={cssCode} />
            }
            footer={
              <DemoResetButton
                onReset={() => {
                    setPressScale(defaults.pressScale);
                    setDurationMs(defaults.durationMs);
                    setEasing(defaults.easing);
                }}
              />
            }
        >
            <div className={styles.comparison}>
                <section className={styles.panel}>
                    <p className={styles.label}>无动画</p>
                    <PressButton label="确认" animated={false} />
                </section>

                <section className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <PressButton label="确认" pressScale={pressScale} durationMs={durationMs} easing={easing} />
                </section>
            </div>
        </ArticleDemo>
    )
}
