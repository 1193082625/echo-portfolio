"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import FavoriteStarControl from "./FavoriteStarControl";
import { DemoActionButton, DemoActions } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import { FAVORITE_STATE_CSS } from "./animation-mechanism-examples";


interface FavoriteState {
    favorite: boolean;
    source: "initial" | "user";
}

export default function FavoriteStateDemo() {
    const [state, setState] = useState<FavoriteState>({
        favorite: false,
        source: "initial",
    });

    // 用户主动点击星星
    function handleToggle() {
        setState((prev) => ({
            favorite: !prev.favorite,
            source: "user",
        }))
    }

    // 模拟载入已经收藏的文章
    function handleLoad() {
        setState({
            favorite: true,
            source: "initial",
        })
    }

    // 清空状态
    function handleReset() {
        setState({
            favorite: false,
            source: "initial",
        })
    }

    const isUserAction = state.source === "user";

    return (
        <ArticleDemo
            number={6}
            demoId={DEMO_IDS.favoriteState}
            title="收藏状态与收藏动作"
            description="先载入文章，再取消收藏并重新点亮星星。留意哪一次发生了弹跳。"
            code={FAVORITE_STATE_CSS}
            codeTitle="收藏状态与动作分离"
            controls={
                <DemoActions>
                    <DemoActionButton onClick={handleLoad}>
                        载入已收藏文章
                    </DemoActionButton>

                    <DemoActionButton onClick={handleReset}>
                        清空状态
                    </DemoActionButton>
                </DemoActions>
            }
        >
            <FavoriteStarControl favorite={state.favorite} pop={state.favorite && isUserAction} transition={isUserAction} onToggle={handleToggle} />
        </ArticleDemo>
    )
}