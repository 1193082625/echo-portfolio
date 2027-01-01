"use client";

import type { ReactNode, SyntheticEvent, PointerEvent } from "react";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import type { DemoId } from "./demo-analytics";
import CopyableCode from "./CopyableCode";
import { trackEvent } from "@/lib/analytics";
import { DemoResetButton } from "./DemoControls";

import styles from './ArticleDemo.module.css';

interface ArticleDemoProps {
    number?: number;
    demoId?: DemoId;
    title: string;
    description?: string;
    children: ReactNode;
    stageClassName?: string;
    controls?: ReactNode;
    code?: ReactNode;
    codeLanguage?: string;
    codeTitle?: string;
    codeCollapsible?: boolean;
    footer?: ReactNode;
    onReset?: () => void;
    resetLabel?: string;
}

export default function ArticleDemo({
    number,
    demoId,
    title,
    description,
    children,
    stageClassName,
    controls,
    code,
    codeLanguage = "css",
    codeTitle,
    codeCollapsible,
    footer,
    onReset,
    resetLabel,
}: ArticleDemoProps) {
    const {demoRef, trackInteraction} = useDemoAnalytics(demoId)

    function handleInteraction(event: SyntheticEvent<HTMLElement>) {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const control = target.closest("button, input, select, textarea, [data-demo-interactive]");
        if (!control || !event.currentTarget.contains(control)) return;

        if (control.matches(":disabled")) return;

        trackInteraction();
    }

    function handlePointerOver(event: PointerEvent<HTMLElement>) {
        if (event.pointerType !== "mouse") return;

        const target = event.target;

        if (!(target instanceof Element)) return;

        const hoverTarget = target.closest("[data-demo-hover]");
        if (!hoverTarget) return;

        trackInteraction();
    }

    function handleCodeCopied() {
        if (!demoId) return;

        trackEvent("codeCopy", demoId);
    }

    return (
        <section ref={demoRef} className={styles.root} data-demo-id={demoId}>
            <header className={styles.header}>
                {number !== undefined && (
                    <p className={styles.kicker}>DEMO {String(number).padStart(2, "0")}</p>
                )}
                <h3 className={styles.title}>{title}</h3>
                {description ? <p className={styles.description}>{description}</p> : null}
            </header>

            {/* 公共统计适合使用捕获阶段,防止有些子组件阻止事件冒泡 */}
            <div
                className={[styles.stage, stageClassName].filter(Boolean).join(" ")}
                onClickCapture={handleInteraction}
                onChangeCapture={handleInteraction}
                onPointerOverCapture={handlePointerOver}
            >{children}</div>

            {controls ? <div className={styles.controls} onClickCapture={handleInteraction} onChangeCapture={handleInteraction}>{controls}</div> : null}
            {(footer || onReset) && (
                <footer className={styles.footer}>
                    {footer}

                    {onReset && (
                        <div className={styles.resetRow}>
                            <DemoResetButton
                                label={resetLabel}
                                onReset={() => {
                                    trackInteraction();
                                    onReset();
                                }}
                            />
                        </div>
                    )}
                </footer>
            )}
            {code ? (
                <div className={styles.code}>
                    {typeof code === "string" ? (
                        <CopyableCode
                            code={code}
                            language={codeLanguage}
                            title={codeTitle}
                            collapsible={codeCollapsible}
                            onCopied={handleCodeCopied}
                        />
                    ) : (
                        code
                    )}
                </div>
            ) : null}
        </section>
    )
}