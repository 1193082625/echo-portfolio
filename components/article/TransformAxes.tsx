import styles from "./TransformAxes.module.css";

interface TransformAxesProps {
    halfWidth: number;
    halfHeight: number;
    variant?: "default" | "subtle";
}

export default function TransformAxes({
    halfWidth,
    halfHeight,
    variant = "default",
}: TransformAxesProps) {
    return (
        <g
            className={styles.axes}
            data-variant={variant}
        >
            <line
                x1={-halfWidth}
                y1={0}
                x2={halfWidth}
                y2={0}
            />

            <line
                x1={0}
                y1={-halfHeight}
                x2={0}
                y2={halfHeight}
            />
        </g>
    );
}