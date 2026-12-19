"use client";

import { CSSProperties, useState, type MouseEvent } from "react";
import styles from "./PressButton.module.css"

interface PressButtonProps {
    label?: string;
    animated?: boolean;
    pressScale?: number;
    durationMs?: number;
    easing?: string;
}

export default function PressButton({
    label = "点击试试",
    animated = true,
    pressScale = 0.93,
    durationMs = 560,
    easing = "cubic-bezier(.2, .9, .25, 1)",
}: PressButtonProps) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [rippleOrigin, setRippleOrigin] = useState({x: 0, y: 0});

    const animationStyle = {
        "--press-scale": String(pressScale),
        "--press-duration": `${Math.max(durationMs, 1)}ms`,
        "--press-easing": easing,
    } as CSSProperties

    // function handleClick() {
    //     if (isAnimating) return;
    //     setIsAnimating(true);
    // }

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        if (!animated || isAnimating) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const triggerByKeyboard = event.detail === 0;

        setRippleOrigin({
            x: triggerByKeyboard ? rect.width / 2 : event.clientX - rect.left,
            y: triggerByKeyboard ? rect.height / 2 : event.clientY - rect.top,
        });

        setIsAnimating(true);
    }

    return (
        <button
            type="button"
            className={[
                styles.root,
                !animated ? styles.static : "",
                isAnimating ? styles.isAnimating : "",
            ].filter(Boolean).join(" ")}
            style={animationStyle}
            onClick={handleClick}
            onAnimationEnd={(event) => {
                if(event.target === event.currentTarget) {
                    setIsAnimating(false)
                }
            }}
        >
            <span className={styles.label}>{label}</span>
            <i className={styles.ripple} style={{ left: rippleOrigin.x, top: rippleOrigin.y }} aria-hidden="true" />
        </button>
    )
}