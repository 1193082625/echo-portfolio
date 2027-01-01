"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import cardStyles from "./HoverCard.module.css";
import styles from "./CardHoverDemo.module.css";

interface InteractiveArticleCardProps {
    meta: string;
    title: string;
    shadow?: "direct" | "layer";
    autoLifted?: boolean;
    style?: CSSProperties;
}

export default function InteractiveArticleCard({
    meta, title, shadow = "direct", autoLifted, style,
}: InteractiveArticleCardProps) {
    const [manualLifted, setManualLifted] = useState(false);
    const automatic = autoLifted !== undefined;
    const lifted = autoLifted ?? manualLifted;

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        if (automatic) return;
        if (event.detail === 0 || !window.matchMedia("(hover: hover)").matches) {
            setManualLifted((prev) => !prev);
        }
    }

    return (
        <div className={styles.stage}>
            <button
                type="button"
                data-demo-hover
                className={[cardStyles.card, cardStyles.animated, styles.articleCard].join(" ")}
                style={style}
                data-shadow={shadow}
                data-auto={automatic}
                data-lifted={lifted}
                aria-pressed={lifted}
                aria-disabled={automatic}
                onClick={handleClick}
            >
                <span className={styles.meta}>{meta}</span>
                <span className={styles.title}>
                    {title}
                    <span aria-hidden="true">↗</span>
                </span>
            </button>
        </div>
    );
}
