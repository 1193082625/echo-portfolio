import styles from "./TransformBox.module.css";

interface TransformBoxProps {
    size: number;
    radius?: number;
    variant?: "origin" | "active";
}

export default function TransformBox({
    size,
    radius = 5,
    variant = "active",
}: TransformBoxProps) {
    const halfSize = size / 2;

    return (
        <rect
            className={
                variant === "origin"
                    ? styles.origin
                    : styles.active
            }
            x={-halfSize}
            y={-halfSize}
            width={size}
            height={size}
            rx={radius}
        />
    );
}