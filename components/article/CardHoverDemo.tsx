"use client";

import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import { CARD_HOVER_CSS } from "./animation-mechanism-examples";

import InteractiveArticleCard from "./InteractiveArticleCard";

export default function CardHoverDemo() {
    return (
        <ArticleDemo
            number={8}
            demoId={DEMO_IDS.cardHover}
            title="卡片悬停"
            description="鼠标移入再迅速移出。触屏设备可点按切换。"
            code={CARD_HOVER_CSS}
            codeTitle="卡片悬停的 CSS 实现"
        >
            <InteractiveArticleCard meta="CSS 动画　/　03" title="动画的实现机制" />
        </ArticleDemo>
    )
}