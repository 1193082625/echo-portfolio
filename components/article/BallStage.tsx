import styles from "./BallStage.module.css";

type BallStageProps = {
    height: number;
    scaleX?: number;
    scaleY?: number;
    readout?: string;
};

export default function BallStage({
    height,
    scaleX = 1,
    scaleY = 1,
    readout,
}: BallStageProps) {
    return (
        <div className={styles.stage}>
            <div
                className={styles.position}
                style={{ transform: `translateY(${-height}px)` }}
                aria-hidden="true"
            >
                <div
                    className={styles.ball}
                    style={{ transform: `scale(${scaleX}, ${scaleY})` }}
                />
            </div>
            <span className={styles.readout}>
                {readout ?? `离地 ${Number(height.toFixed(1))} px`}
            </span>
        </div>
    );
}
