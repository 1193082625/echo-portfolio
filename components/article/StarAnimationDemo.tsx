"use client";

import ArticleDemo from "./ArticleDemo";
import DemoComparison from "./DemoComparison";
import FavoriteStar from "./FavoriteStar";
import { DemoActionButton } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import { useReplayAnimation } from "@/hooks/useReplayAnimation";
import { STAR_ANIMATION_CSS } from "./animation-mechanism-examples";

import styles from "./StarAnimationDemo.module.css";

export default function StarAnimationDemo() {
    const {active, play} = useReplayAnimation();

    return (
        <ArticleDemo
            number={4}
            demoId={DEMO_IDS.starAnimation}
            title="起点和终点相同，还能产生动画吗？"
            description="两颗星的起止大小都是1倍。观察哪颗星能在中途放大。"
            controls={
                <div className={styles.controls}>
                    <DemoActionButton onClick={play}>同时触发</DemoActionButton>
                </div>
            }
            code={STAR_ANIMATION_CSS}
            codeTitle="两种动画的实现对比"
        >
            <DemoComparison
                leftLabel="transition"
                rightLabel="animation"
                left={
                    <FavoriteStar
                        favorite
                        className={styles.transition}
                        data-active={active}
                    />
                }
                right={
                    <FavoriteStar
                        favorite
                        pop={active}
                    />
                }
            />
        </ArticleDemo>
    )
}