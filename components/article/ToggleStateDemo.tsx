"use client";

import { CSSProperties, useEffect, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import CopyableCode from "./CopyableCode";
import DemoControls, { DemoResetButton } from "./DemoControls";
import styles from "./ToggleStateDemo.module.css";
import { trackEvent } from "@/lib/analytics";

type ToggleStyle = CSSProperties & {
    "--toggle-duration": string;
    "--toggle-easing": string;
}

export default function ToggleStateDemo() {
    const defaults = {
        durationMs: 220,
        easing: "ease-out"
    }

    const [durationMs, setDurationMs] = useState(defaults.durationMs);
    const [easing, setEasing] = useState(defaults.easing)

    useEffect(() => {
        trackEvent("demoExposed", "toggle_state");
    }, [])

    const handleToggleInteract = () => {
        trackEvent("demoInteract", "toggle_state");
    }

    const handleDurationChange = (value: number) => {
        setDurationMs(value);
        trackEvent("parameterChange", "toggle_state_duration");
    };

    const handleEasingChange = (value: string) => {
        setEasing(value);
        trackEvent("parameterChange", "toggle_state_easing");
    };

    const handleCodeCopied = () => {
        trackEvent("codeCopy", "toggle_state");
    };

    const ToggleStyle: ToggleStyle = {
        "--toggle-duration": `${durationMs}ms`,
        "--toggle-easing": easing,
    }

    const cssCode = `.switch {
        appearance: none;
        position: relative;
        width: 72px;
        height: 40px;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--line);
        cursor: pointer;
    }
    .switch::before {
        content: "";
        position: absolute;
        top: 4px;
        left: 4px;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--paper-cream);
    }
    .switch:checked {
        background: var(--accent);
    }
    .switch:checked::before {
        transform: translateX(32px);
    }
    .switch:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 3px;
    }
    .switchAnimated {
        transition: background-color ${durationMs}ms ${easing};
    }
    .switchAnimated::before {
        transition: transform ${durationMs}ms ${easing};
    }
    @media (prefers-reduced-motion: reduce) {
        .switchAnimated,
        .switchAnimated::before {
            transition: none;
        }
    }`;

    return (
        <ArticleDemo
        number={3}
        title="开关状态切换"
        description="点击两个开关。它们都能切换状态，右侧会平滑过渡。"
        controls={
            <DemoControls
            durationMs={durationMs}
            easing={easing}
            onDurationChange={handleDurationChange}
            onEasingChange={handleEasingChange}/>
        }
        code={<CopyableCode code={cssCode} onCopied={handleCodeCopied} />}
        footer={
            <DemoResetButton
            onReset={() => {
                setDurationMs(defaults.durationMs);
                setEasing(defaults.easing);
            }}
            />
        }
        >
            <div className={styles.comparison}>
                <label className={styles.panel}>
                    <span className={styles.label}>无动画</span>
                    <input type="checkbox" className={styles.switch} role="switch" aria-label="无动画开关" />
                    <span className={styles.hint}>点击切换状态</span>
                </label>
                <label className={styles.panel}>
                    <span className={styles.label}>有动画</span>
                    <input type="checkbox" className={`${styles.switch} ${styles.switchAnimated}`} style={ToggleStyle} role="switch" aria-label="有动画开关" onChange={handleToggleInteract} />
                    <span className={styles.hint}>点击切换状态</span>
                </label>
            </div>
        </ArticleDemo>
    )
}
