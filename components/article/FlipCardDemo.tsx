
"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import styles from "./FlipCardDemo.module.css";
import { DemoActionButton } from "./DemoControls";

export default function FlipCardDemo() {
    const [isFlipped, setIsFlipped] = useState(false);
    const transform = `rotateY(${isFlipped ? 180 : 0}deg)`;
    const cssCode = `transform: ${transform};\ntransform-style: preserve-3d;`;

    return (
        <ArticleDemo
            title="双面翻转卡片"
            code={cssCode}
            controls={
                <div className={styles.controls}>
                    <div className={styles.flipControl}>
                        <DemoActionButton
                            aria-pressed={isFlipped}
                            onClick={() => setIsFlipped((current) => !current)}
                        >
                            翻转卡片
                        </DemoActionButton>
                    </div>
                </div>
            }
        >
            <div className={styles.scene}>
                <div className={styles.card} style={{ transform }}>
                    <div className={`${styles.face} ${styles.front}`} aria-hidden={isFlipped}>
                        <span className={styles.eyebrow}>CSS ANIMATION</span>
                        <strong className={styles.cardTitle}>3D<br />SPACE</strong>
                        <span className={styles.caption}>TRANSFORM · 05</span>
                    </div>
                    <div className={`${styles.face} ${styles.back}`} aria-hidden={!isFlipped}>
                        <span className={styles.eyebrow}>BACK</span>
                        <ul className={styles.properties}>
                            <li>perspective</li>
                            <li>preserve-3d</li>
                            <li>backface-visibility</li>
                        </ul>
                    </div>
                </div>
            </div>
        </ArticleDemo>
    )
}