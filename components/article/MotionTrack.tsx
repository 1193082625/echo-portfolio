import type { CSSProperties, Ref } from "react";
import styles from "./MotionTrack.module.css";

interface MotionTrackProps {
    // 当前运动进度，其中 0～1 表示正常运动范围；
    // 同时允许传入超出这个范围的值，1.08 表示超过终点 8%，-0.1 表示在起点之前 10%，这是为了后面贝塞尔曲线实验中的回弹效果提前做好准备
    progress: number;
    durationMs?: number; // 动画持续时间
    easing?: string; // 缓动函数
    shape?: "square" | "circle"; // 方块或圆形
    tone?: "default" | "muted" | "blue" | "orange" | "purple" | "green"; // 运动元素的配色
    showTicks?: boolean; // 是否显示刻度
    progressRange?: {
        min: number;
        max: number;
    },

    distancePx?: number;
    moveMethod?: "transform" | "left";
    moverClassName?: string;
    elementClassName?: string;
    moverRef?: Ref<HTMLDivElement>;
}

export default function MotionTrack({
    progress,
    durationMs = 0,
    easing = "linear",
    shape = "square",
    tone = "default",
    showTicks = false,
    progressRange,
    distancePx,
    moveMethod = "transform",
    moverClassName,
    elementClassName,
    moverRef,
}: MotionTrackProps) {
    const rangePadding = 0.1;

    const rangeMin = progressRange ? Math.min(0, progressRange.min) - rangePadding : 0;
    const rangeMax = progressRange ? Math.max(1, progressRange.max) + rangePadding : 1;

    const rangeSize = rangeMax - rangeMin;

    // 圆点在完整轨道上的实际显示位置
    const visualProgress = (progress - rangeMin) / rangeSize;

    // 正常运动起点的位置
    const startPosition = (0 - rangeMin) / rangeSize;

    // 正常运动终点的位置
    const endPosition = (1 - rangeMin) / rangeSize;

    const motionStyle = {
        "--progress": visualProgress,
        "--duration": `${durationMs}ms`,
        "--easing": easing,
        "--start-position": `${startPosition * 100}%`,
        "--end-position": `${endPosition * 100}%`,
        "--distance": distancePx !== undefined ? `${distancePx}px` : undefined,
    } as CSSProperties;

    return (
        // 使用 data 属性控制视觉状态， 比如 .track[data-shape="circle"]，可以避免在 JSX 中拼接大量条件类名
        <div
            className={styles.track}
            style={motionStyle}
            data-shape={shape}
            data-tone={tone}
            data-move-method={moveMethod}
            data-fixed-distance={distancePx !== undefined ? "true" : undefined}
            aria-hidden="true"
        >
            {progressRange ? (
                <div className={styles.ticks}>
                    <span className={styles.startMarker}></span>
                    <span className={styles.endMarker}></span>
                </div>
            ) : showTicks ? (
                <div className={styles.ticks}>
                    {[0, 25, 50, 75, 100].map((tick) => (
                        <span key={tick}></span>
                    ))}
                </div>
            ) : null}

            <div ref={moverRef} className={[styles.mover, moverClassName].filter(Boolean).join(" ")}>
                <div className={[styles.element, elementClassName].filter(Boolean).join(" ")}></div>
            </div>
        </div>
    )
}