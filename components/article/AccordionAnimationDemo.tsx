"use client";

import { useEffect, useId, useState } from "react";
import CollapsibleContent from "./CollapsibleContent";
import ArticleDemo from "./ArticleDemo";
import CopyableCode from "./CopyableCode";
import DemoControls, {DemoResetButton} from "./DemoControls";
import styles from "./AccordionAnimationDemo.module.css";
import { trackEvent } from "@/lib/analytics";

export default function AccordionAnimationDemo() {
    const defaults = {
        durationMs: 260,
        easing: "ease-in-out",
    }

    const [instantOpen, setInstantOpen] = useState(false);
    const [animatedOpen, setAnimatedOpen] = useState(false);
    const [durationMs, setDurationMs] = useState(defaults.durationMs);
    const [easing, setEasing] = useState(defaults.easing);

    // useId() 可以帮助我们生成唯一且适用于服务端渲染的关联 ID
    const instantContentId = useId();
    const animatedContentId = useId();

    useEffect(() => {
        trackEvent("demoExposed", "accordion_animation");
    }, []);

    const handleAccordionInteract = () => {
        setAnimatedOpen((open) => !open);
        trackEvent("demoInteract", "accordion_animation");
    };

    const handleDurationChange = (value: number) => {
        setDurationMs(value);
        trackEvent("parameterChange", "accordion_animation_duration");
    };

    const handleEasingChange = (value: string) => {
        setEasing(value);
        trackEvent("parameterChange", "accordion_animation_easing");
    };

    const handleCodeCopied = () => {
        trackEvent("codeCopy", "accordion_animation");
    };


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
            code={<CopyableCode code={cssCode} onCopied={handleCodeCopied} />}
            controls={
                <>
                    <DemoControls
                    durationMs={durationMs}
                    easing={easing}
                    onDurationChange={handleDurationChange}
                    onEasingChange={handleEasingChange}/>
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
                            aria-controls={instantContentId}
                            onClick={() => setInstantOpen((open) => !open)}>
                            <span>为什么展开动画有帮助？</span>
                            <span aria-hidden="true">{instantOpen ? "-" : "+"}</span>
                        </button>
                        <CollapsibleContent
                            id={instantContentId}
                            expanded={instantOpen}
                            animated={false}
                        >
                            <div className={styles.contentBody}>
                                平滑展开能让读者看清新增内容的位置和变化过程。
                            </div>
                        </CollapsibleContent>
                    </div>
                </section>
                <section className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <div className={styles.accordion}>
                        <button
                            type="button"
                            className={styles.trigger}
                            aria-expanded={animatedOpen}
                            aria-controls={animatedContentId}
                            onClick={handleAccordionInteract}>
                            <span>为什么展开动画有帮助？</span>
                            <span aria-hidden="true">{animatedOpen ? "-" : "+"}</span>
                        </button>
                        <CollapsibleContent
                            id={animatedContentId}
                            expanded={animatedOpen}
                            durationMs={durationMs}
                            easing={easing}
                        >
                            <div className={styles.contentBody}>
                                平滑展开能让读者看清新增内容的位置和变化过程。
                            </div>
                        </CollapsibleContent>
                    </div>
                </section>
            </div>
        </ArticleDemo>
    )
}
