"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import CubeFaces from "./CubeFaces";
import styles from "./RotatingCubeDemo.module.css";
import { DemoActionButton, DemoActions } from "./DemoControls";
import spinStyles from "./CubeSpin.module.css";

export default function RotatingCubeDemo() {
    const [isPaused, setIsPaused] = useState(false);
    const animationPlayState = isPaused ? "paused" : "running";
    const cssCode = `animation: cube-spin 8s linear infinite;\nanimation-play-state: ${animationPlayState};`;

    return (
        <ArticleDemo
            title="旋转立方体"
            code={cssCode}
            controls={
                <div className={styles.playbackControls}>
                    <DemoActions>
                        <DemoActionButton onClick={() => setIsPaused((current) => !current)}>
                            {isPaused ? "继续动画" : "暂停动画"}
                        </DemoActionButton>
                    </DemoActions>
                </div>
            }
        >
            <div className={styles.scene}>
                <div className={`${styles.cube} ${spinStyles.spin}`} style={{ animationPlayState }}>
                    <CubeFaces />
                </div>
            </div>
        </ArticleDemo>
    );
}