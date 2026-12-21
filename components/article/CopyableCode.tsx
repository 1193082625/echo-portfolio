"use client";

import { useEffect, useId, useState } from "react";
import styles from "./CopyableCode.module.css";

interface CopyableCodeProps {
    code: string;
    onCopied?: () => void;
}

export default function CopyableCode({code, onCopied}: CopyableCodeProps) {
    const [copying, setCopying] = useState(false);
    const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

    const [expanded, setExpanded] = useState(false);
    const codeId = useId();
    const lines = code.split("\n");
    const canExpand = lines.length > 4;
    const visibleCode = expanded || !canExpand ? code : `${lines.slice(0, 4).join("\n")}\n...`


    useEffect(() => {
        setCopyStatus("idle");
    }, [code]);

    async function copyCode() {
        if (copying) return;

        setCopying(true);

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(code);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = code;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();

                const copied = document.execCommand("copy");
                textarea.remove();

                if(!copied) throw new Error("复制失败");
            }

            setCopyStatus("copied")
            onCopied?.();
        } catch {
            setCopyStatus("error")
        } finally {
            setCopying(false);
        }
    }

    return (
        <div className={styles.root}>
            <div className={styles.header}>
                <p className={styles.label}>实时 CSS 代码</p>
                <div className={styles.group}>
                    <button type="button" className={styles.copy} onClick={copyCode} disabled={copying}>
                        {copying ? "复制中..." : copyStatus === "copied" ? "已复制" : "复制"}
                    </button>
                    {
                        canExpand && (
                            <button
                            type="button"
                            className={styles.copy}
                            aria-expanded={expanded}
                            aria-controls={codeId}
                            onClick={() => setExpanded(value => !value)}
                            >
                                {expanded ? "收起代码" : "展开代码"}
                            </button>
                        )
                    }
                </div>
            </div>

            <pre className={styles.code} id={codeId}>
                <code>{visibleCode}</code>
            </pre>

            <p className={styles.status} aria-live="polite">
                {copyStatus === "copied" ? "CSS 已复制" : copyStatus === "error" ? "复制失败，请手动选择代码复制" : ""}
            </p>
        </div>
    )
}