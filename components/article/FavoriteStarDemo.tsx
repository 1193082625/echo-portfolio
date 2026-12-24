"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import FavoriteStarControl from "./FavoriteStarControl";
import { DEMO_IDS } from "./demo-analytics";
import { FAVORITE_STAR_CSS } from "./animation-mechanism-examples";

export default function FavoriteStarDemo() {
    const [favorite, setFavorite] = useState(false);

    function handleToggle() {
        setFavorite((prev) => !prev);
    }

    return (
        <ArticleDemo
            number={2}
            demoId={DEMO_IDS.favoriteStar}
            title="点击星星，观察收藏动画"
            description="点击星星，再点一次取消收藏。"
            code={FAVORITE_STAR_CSS}
            codeTitle="核心 CSS 代码"
        >
            <FavoriteStarControl
                favorite={favorite}
                pop={favorite}
                onToggle={handleToggle}
            />
        </ArticleDemo>
    );
}