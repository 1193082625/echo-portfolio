"use client";

import { useState } from "react";
import CartIcon from "@/components/icons/CartIcon";
import { useReplayAnimation } from "@/hooks/useReplayAnimation";
import ArticleDemo from "./ArticleDemo";
import {
    DemoActionButton,
    DemoActions,
} from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import { CART_FEEDBACK_CSS } from "./animation-mechanism-examples";

import feedbackStyles from "./DemoFeedback.module.css";
import styles from "./CartFeedbackDemo.module.css";

type CartAction =
    | "idle"
    | "add"
    | "remove"
    | "restore"
    | "clear";

export default function CartFeedbackDemo() {
    const [count, setCount] = useState(0);

    const [lastAction, setLastAction] = useState<CartAction>("idle");

    const {active, play, reset} = useReplayAnimation();

    const hasItems = count > 0;

    function handleAdd() {
        setCount((prev) => prev + 1);
        setLastAction("add");

        play();
    }

    function handleClear() {
        setCount(0);
        setLastAction("clear");
        reset();
    }

    function handleRemove() {
        if (count <= 0) return;

        setCount((prev) => Math.max(0, prev - 1));
        setLastAction("remove");

        reset();
    }

    function handleRestore() {
        setLastAction("restore");
        reset();
    }

    const message = {
        idle: "先加两件，再模拟刷新。哪些变化只发生了一次？",
        add: `当前数量为 ${count} 件。`,
        remove: `当前数量为 ${count} 件。`,
        restore: `已恢复当前数量 ${count} 件，未播放弹跳。`,
        clear: "购物车已清空。",
    }[lastAction];

    return (
        <ArticleDemo
            number={11}
            demoId={DEMO_IDS.cartFeedback}
            title="购物车的状态与动画反馈"
            description="观察购物车颜色变化与数量弹跳的触发时机。"
            code={CART_FEEDBACK_CSS}
            codeTitle="购物车状态与动画反馈"
            onReset={handleClear}
            resetLabel="清空购物车"
            controls={
                <DemoActions>
                    <DemoActionButton onClick={handleAdd}>
                        加入购物车
                    </DemoActionButton>

                    <DemoActionButton
                        onClick={handleRemove}
                        disabled={!hasItems}
                    >
                        移除一件
                    </DemoActionButton>

                    <DemoActionButton onClick={handleRestore}>
                        模拟刷新
                    </DemoActionButton>
                </DemoActions>
            }
            footer={
                <div className={styles.message} role="status">
                    {message}
                </div>
            }
        >
            <div className={styles.stage}>
                <div
                    className={styles.cart}
                    data-full={hasItems}
                    data-restore={lastAction === "restore"}
                >
                    <CartIcon className={styles.icon} />

                    <span
                        className={[
                            styles.badge,
                            active && feedbackStyles.pop,
                        ].filter(Boolean).join(" ")}
                    >
                        <span className={styles.count}>
                            {count}
                        </span>
                    </span>
                </div>
            </div>
        </ArticleDemo>
    )
}