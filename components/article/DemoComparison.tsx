import type { ReactNode } from "react";
import styles from "./DemoComparison.module.css";

interface DemoComparisonProps {
    left: ReactNode,
    right: ReactNode,
    leftLabel: string;
    rightLabel: string;
    labelPosition?: "top" | "bottom";
    alignLabels?: boolean;
    hideDivider?: boolean;
}

export default function DemoComparison({
    left,
    right,
    leftLabel,
    rightLabel,
    labelPosition = "bottom",
    alignLabels = false,
    hideDivider = false,
}: DemoComparisonProps) {
    return (
        <div className={styles.compare} data-label-position={labelPosition} data-hide-divider={hideDivider}
            data-align-labels={alignLabels && labelPosition === "top"}>
            <div className={styles.item}>
                {labelPosition === "top" && <span>{leftLabel}</span>}
                {left}
                {labelPosition === "bottom" && <span>{leftLabel}</span>}
            </div>

            <div className={styles.item}>
                {labelPosition === "top" && <span>{rightLabel}</span>}
                {right}
                {labelPosition === "bottom" && <span>{rightLabel}</span>}
            </div>
        </div>
    )
}