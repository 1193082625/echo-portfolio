import styles from "./TransformBox.module.css";

interface TransformBoxProps {
    size: number;
    radius?: number;
    variant?: "origin" | "active";
    crossHalfSize?: number;
    tone?: "default" | "blue";
}

export default function TransformBox({
    size,
    radius = 5,
    variant = "active",
    crossHalfSize,
    tone = "default",
}: TransformBoxProps) {
    const halfSize = size / 2;

    return (
        <>
            <rect
                className={
                    variant === "origin"
                        ? styles.origin
                        : styles.active
                }
                data-tone={tone}
                x={-halfSize}
                y={-halfSize}
                width={size}
                height={size}
                rx={radius}
            />
            {crossHalfSize !== undefined && (
                <path
                    className={styles.cross}
                    d={`M ${-crossHalfSize} 0 H ${crossHalfSize} M 0 ${-crossHalfSize} V ${crossHalfSize}`}
                />
            )}
        </>
    );
}
