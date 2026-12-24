"use client";

import { useState, type MouseEvent } from "react";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import { CARD_HOVER_CSS } from "./animation-mechanism-examples";

import cardStyles from "./HoverCard.module.css";
import styles from "./CardHoverDemo.module.css";

export default function CardHoverDemo() {
    const [lifted, setLifted]= useState(false);

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        // 通常情况下，event.detail 在 鼠标单击 = 1； 双击 = 2； 键盘激活 = 0； 部分辅助技术或程序触发 = 0；
        const isKeyboard = event.detail === 0;

        //  window.matchMedia("(hover: hover)") 检测主要输入设备是否能够方便地进行悬停操作
        const canHover = window.matchMedia("(hover: hover)").matches;

        if (isKeyboard || !canHover) {
            setLifted((prev) => !prev);
        }
    }

    return (
        <ArticleDemo
            number={8}
            demoId={DEMO_IDS.cardHover}
            title="卡片悬停"
            description="鼠标移入再迅速移出。触屏设备可点按切换。"
            code={CARD_HOVER_CSS}
            codeTitle="卡片悬停的 CSS 实现"
        >
            <div className={styles.stage}>
                {/* 用 data-demo-hover 明确告诉公共组件：该元素的悬停本身就是一次有效的实验交互 */}
                <button
                    type="button"
                    data-demo-hover
                    className={[
                        cardStyles.card,
                        cardStyles.animated,
                        styles.articleCard
                    ].join(" ")}
                    data-lifted={lifted}
                    aria-pressed={lifted}
                    onClick={handleClick}
                >
                    <span className={styles.meta}>CSS 动画　/　03</span>
                    <span className={styles.title}>
                        动画的实现机制
                        <span aria-hidden="true">↗</span>
                    </span>
                </button>
            </div>
        </ArticleDemo>
    )
}