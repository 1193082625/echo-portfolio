import type { ReactNode } from "react";
import styles from "./DemoComparison.module.css";

interface DemoComparisonProps {
    left: ReactNode,
    right: ReactNode,
    leftLabel: string;
    rightLabel: string;
}

export default function DemoComparison({
    left,
    right,
    leftLabel,
    rightLabel,
}: DemoComparisonProps) {
    return (
        <div className={styles.compare}>
            <div className={styles.item}>
                {left}
                <span>{leftLabel}</span>
            </div>

            <div className={styles.item}>
                {right}
                <span>{rightLabel}</span>
            </div>
        </div>
    )
}