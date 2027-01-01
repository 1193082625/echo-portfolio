import type { CSSProperties, ReactNode } from "react";
import styles from "./CollapsibleContent.module.css";

interface CollapsibleContentProps {
    id?: string;
    expanded: boolean;
    animated?: boolean;
    method?: "grid" | "scaleY";
    durationMs?: number;
    easing?: string;
    children: ReactNode;
}

type CollapsibleStyle = CSSProperties & {
    "--collapse-duration": string;
    "--collapse-easing": string;
};

export default function CollapsibleContent({
    id, // 与操作按钮的 aria-controls 建立关联
    expanded,
    method = "grid",
    animated = true, // 是否启用动画
    durationMs = 300,
    easing = "ease-in-out",
    children,
}: CollapsibleContentProps) {
    const animationStyle: CollapsibleStyle = {
        "--collapse-duration": `${durationMs}ms`,
        "--collapse-easing": easing,
    };

    return (
        // inert={!expanded} 这个属性非常适合折叠面板、弹窗背景和暂时不可交互的区域
        // 当 inert 为 true 时，整个区域及其子元素会停止接收用户交互，并从辅助技术可访问树中移除 这样能够避免用户操作已经收起的内容。
        <div
            id={id}
            className={styles.root}
            data-method={method}
            data-expanded={expanded}
            data-animated={animated}
            style={animationStyle}
            aria-hidden={!expanded}
            inert={!expanded}
        >
            <div className={styles.inner}>
                {children}
            </div>
        </div>
    );
}