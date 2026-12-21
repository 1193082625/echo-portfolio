"use client";

import { CSSProperties } from "react";
import styles from "./PressButton.module.css"

interface PressButtonProps {
    label?: string;
    animated?: boolean;
    pressScale?: number;
    durationMs?: number;
    easing?: string;
    onInteract?: () => void;
}

export default function PressButton({
    label = "点击试试",
    animated = true,
    pressScale = 0.93,
    durationMs = 560,
    easing = "cubic-bezier(.2, .9, .25, 1)",
    onInteract,
}: PressButtonProps) {
    const animationStyle = {
        "--press-scale": String(pressScale),
        "--press-duration": `${Math.max(durationMs, 1)}ms`,
        "--press-easing": easing,
    } as CSSProperties

    return (
        <button
            type="button"
            className={[
                styles.root,
                !animated ? styles.static : "",
            ].filter(Boolean).join(" ")}
            style={animationStyle}
            onClick={onInteract}
        >
            <span className={styles.label}>{label}</span>
        </button>
    )
}