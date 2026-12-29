"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import DemoComparison from "./DemoComparison";
import styles from "./PerspectiveLabDemo.module.css";
import { DemoRangeControl } from "./DemoControls";

const DEFAULT_PERSPECTIVE = 950;
const DEFAULT_TRANSLATE_Z = 100;

export default function PerspectiveLabDemo() {
    const [perspective, setPerspective] = useState(DEFAULT_PERSPECTIVE);
    const [translateZ, setTranslateZ] = useState(DEFAULT_TRANSLATE_Z);

    const perspectiveValue = `${perspective}px`;
    const transform = `translateZ(${translateZ}px)`;
    const cssCode = `.scene--with-perspective {
    perspective: ${perspectiveValue};
}

.plane {
    transform: ${transform};
}`;
    const projectedScale = perspective / (perspective - translateZ);

    function handleReset() {
        setPerspective(DEFAULT_PERSPECTIVE);
        setTranslateZ(DEFAULT_TRANSLATE_Z);
    }

    return (
        <ArticleDemo
            number={2}
            title="透视距离"
            code={cssCode}
            codeCollapsible={false}
            onReset={handleReset}
            resetLabel="重置参数"
            controls={
                <>
                    <DemoRangeControl
                        title="透视距离"
                        unit="px"
                        rangeValue={perspective}
                        min="300"
                        max="1500"
                        step="10"
                        onRangeChange={setPerspective}
                    />
                    <DemoRangeControl
                        title="Z 轴位移"
                        unit="px"
                        rangeValue={translateZ}
                        min="-150"
                        max="150"
                        step="1"
                        onRangeChange={setTranslateZ}
                    />

                    <dl className={styles.scales}>
                        <div>
                            <dt>无透视投影比例</dt>
                            <dd>1.00×</dd>
                        </div>
                        <div>
                            <dt>有透视投影比例</dt>
                            <dd className={styles.projectedScale}>
                                {projectedScale.toFixed(2)}×
                            </dd>
                        </div>
                    </dl>
                </>
            }
        >
            <DemoComparison
                leftLabel="无透视"
                rightLabel="有透视"
                hideDivider={true}
                left={
                    <div className={styles.scene}>
                        <div className={styles.plane} style={{transform}}>CSS</div>
                    </div>
                }
                right={
                    <div className={styles.scene} style={{ perspective: perspectiveValue }}>
                        <div className={styles.reference} aria-hidden="true" />
                        <div className={styles.plane} style={{transform}}>CSS</div>
                    </div>
                }
            />
        </ArticleDemo>
    )
}