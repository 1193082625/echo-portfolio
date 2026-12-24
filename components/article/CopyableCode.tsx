"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./CopyableCode.module.css";
import { getCodeLanguageLabel } from "@/lib/code-language";
import {
    hasNonBreakingSpace,
    normalizeCode,
} from "@/lib/code-normalization";

interface CopyableCodeProps {
    code: string;
    language?: string;
    title?: string;
    variant?: "demo" | "article"; // 使用场景， 同一组件根据不同场景提供不同的视觉表现和默认行为
    collapsible?: boolean;
    onCopied?: () => void;
}

const COLLAPSE_LINES = {
    demo: 4,
    article: 15,
} as const;

export default function CopyableCode({
    code,
    language,
    title,
    variant = "demo",
    collapsible = true,
    onCopied,
}: CopyableCodeProps) {
    const [copying, setCopying] = useState(false);
    const copyingRef = useRef(false);
    const [result, setResult] = useState<{ code: string; status: "copied" | "error" } | null>(null);
    const copyStatus = result?.code === code ? result.status : "idle";

    const [expanded, setExpanded] = useState(false);
    const codeId = useId();
    const lines = code.split("\n");
    const collapseLines = COLLAPSE_LINES[variant];
    const hiddenLineCount = Math.max(0, lines.length - collapseLines);
    const canExpand = collapsible && hiddenLineCount > 0;
    const visibleCode = expanded || !canExpand ? code : lines.slice(0, collapseLines).join("\n");

    const displayTitle = title ?? (
        variant === "demo" ? "实时 CSS 代码" : getCodeLanguageLabel(language)
    )

    useEffect(() => {
        if (result?.status !== "copied") return;
    
        const timer = window.setTimeout(() => {
            setResult(null);
        }, 2000);
    
        return () => {
            window.clearTimeout(timer);
        };
    }, [result]);

    async function copyCode() {
        if (copyingRef.current || !code) return;
    
        copyingRef.current = true;
        setCopying(true);
    
        try {
            const shouldNormalize =
                hasNonBreakingSpace(code) &&
                window.confirm(
                    "代码中包含特殊空格，可能影响运行。\n\n" +
                    "点击「确定」清理特殊空格后复制。\n" +
                    "点击「取消」复制原始代码。"
                );
        
            const codeToCopy = shouldNormalize
                ? normalizeCode(code)
                : code;
        
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(codeToCopy);
            } else {
                const textarea = document.createElement("textarea");
    
                textarea.value = codeToCopy;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
    
                document.body.appendChild(textarea);
    
                try {
                    textarea.select();
    
                    const copied = document.execCommand("copy");
    
                    if (!copied) {
                        throw new Error("复制失败");
                    }
                } finally {
                    textarea.remove();
                }
            }
    
            setResult({
                code,
                status: "copied",
            });
        } catch {
            setResult({
                code,
                status: "error",
            });
            return;
        } finally {
            copyingRef.current = false;
            setCopying(false);
        }
    
        onCopied?.();
    }

    return (
        <div
            className={styles.root}
            data-variant={variant}
        >
            <div className={styles.header}>
                <span className={styles.label}>
                    {displayTitle}
                </span>
    
                <button
                    type="button"
                    className={styles.copy}
                    onClick={copyCode}
                    disabled={copying || !code}
                >
                    {copying
                        ? "复制中…"
                        : copyStatus === "copied"
                            ? "已复制"
                            : "复制代码"}
                </button>
            </div>
    
            <pre
                className={styles.code}
                id={codeId}
                tabIndex={0}
                aria-label={`${displayTitle}代码块`}
            >
                <code>{visibleCode}</code>
            </pre>
    
            {canExpand && (
                <button
                    type="button"
                    className={styles.expand}
                    aria-expanded={expanded}
                    aria-controls={codeId}
                    onClick={() => setExpanded((value) => !value)}
                >
                    {expanded
                        ? "收起代码"
                        : `展开剩余 ${hiddenLineCount} 行`}
                </button>
            )}
    
            <div
                className={styles.status}
                aria-live="polite"
                data-error={copyStatus === "error"}
            >
                {copyStatus === "copied"
                    ? "代码已复制"
                    : copyStatus === "error"
                        ? "复制失败，请手动选择代码复制"
                        : ""}
            </div>
        </div>
    );
}
