"use client";

import { CSSProperties, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import CopyableCode from "./CopyableCode";
import DemoControls, {DemoResetButton} from "./DemoControls";
import styles from "./AccordionAnimationDemo.module.css";

type AccordionAnimationStyle = CSSProperties & {
    "--accordion-duration": string;
    "--accordion-easing": string;
}

export default function AccordionAnimationDemo() {
    const defaults = {
        durationMs: 260,
        easing: "ease-in-out",
    }

    const [instantOpen, setInstantOpen] = useState(false);
    const [animatedOpen, setAnimatedOpen] = useState(false);
    const [durationMs, setDurationMs] = useState(defaults.durationMs);
    const [easing, setEasing] = useState(defaults.easing);

    const AccordionAnimationStyle: AccordionAnimationStyle = {
        "--accordion-duration": `${durationMs}ms`,
        "--accordion-easing": easing,
    }


const cssCode = `.content {
    display: grid;
    grid-template-rows: 0fr;
}
.contentOpen {
    grid-template-rows: 1fr;
}
.contentInner {
    min-height: 0;
    overflow: hidden;
}
.contentAnimated {
    transition: grid-template-rows ${durationMs}ms ${easing};
}
    
@media (prefers-reduced-motion: reduce) {
    .contentAnimated {
        transition: none;
    }
}`;


    return (
        <ArticleDemo
            number={4}
            title="面板折叠展开"
            description="点击两个标题展开内容，观察右侧面板如何连续展开和收起。"
            code={<CopyableCode code={cssCode} />}
            controls={
                <>
                    <DemoControls
                    durationMs={durationMs}
                    easing={easing}
                    onDurationChange={setDurationMs}
                    onEasingChange={setEasing}/>
                </>
            }
            footer={<DemoResetButton
                onReset={() => {
                    setDurationMs(260);
                    setEasing("ease-in-out");
                }}
            />}
        >
            <div className={styles.comparison}>
                <section className={styles.panel}>
                    <p className={styles.label}>无动画</p>
                    <div className={styles.accordion}>
                        <button
                            type="button"
                            className={styles.trigger}
                            aria-expanded={instantOpen}
                            aria-controls="accordion-instant-content"
                            onClick={() => setInstantOpen((open) => !open)}>
                            <span>为什么展开动画有帮助？</span>
                            <span aria-hidden="true">{instantOpen ? "-" : "+"}</span>
                        </button>
                        <div
                            id="accordion-instant-content"
                            className={`${styles.content} ${instantOpen ? styles.contentOpen : ""}`}
                            aria-hidden={!instantOpen}>
                            <div className={styles.contentInner}>
                                <div className={styles.contentBody}>
                                    平滑展开能让读者看清新增内容的位置和变化过程。
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <div className={styles.accordion}>
                        <button
                            type="button"
                            className={styles.trigger}
                            aria-expanded={animatedOpen}
                            aria-controls="accordion-animated-content"
                            onClick={() => setAnimatedOpen((open) => !open)}>
                            <span>为什么展开动画有帮助？</span>
                            <span aria-hidden="true">{animatedOpen ? "-" : "+"}</span>
                        </button>
                        <div
                            id="accordion-animated-content"
                            className={`${styles.content} ${styles.contentAnimated} ${animatedOpen ? styles.contentOpen : ""}`}
                            style={AccordionAnimationStyle}
                            aria-hidden={!animatedOpen}>
                            <div className={styles.contentInner}>
                                <div className={styles.contentBody}>
                                    平滑展开能让读者看清新增内容的位置和变化过程。
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </ArticleDemo>
    )
}
