"use client";

import { useState, type ReactNode } from "react";
import { DemoThemeButton } from "./DemoControls";
import styles from "./ArticleThemeShell.module.css";

export default function ArticleThemeShell({
    as: Root = "article",
    className,
    children,
}: {
    as?: "main" | "article" | "aside";
    className: string;
    children: ReactNode;
}) {
    const [isLight, setIsLight] = useState(false);

    return (
        <Root
            className={`${className} ${styles.root}`}
            data-theme={isLight ? "light" : "dark"}
        >
            <div className={styles.toolbar}>
                <DemoThemeButton
                    isLight={isLight}
                    onToggle={() => setIsLight((current) => !current)}
                />
            </div>
            {children}
        </Root>
    );
}