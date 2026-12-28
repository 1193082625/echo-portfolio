import DemoComparison from "./DemoComparison";
import styles from "./BounceComparisonDemo.module.css";

export default function BounceComparisonDemo() {
    return (
        <DemoComparison
            leftLabel="机械运动"
            rightLabel="模拟真实运动"
            hideDivider={true}
            left={
                <div className={`${styles.stage} ${styles.mechanical}`} aria-hidden="true">
                    <div className={styles.ball} />
                </div>
            }
            right={
                <div className={`${styles.stage} ${styles.natural}`} aria-hidden="true">
                    <div className={styles.ball} />
                </div>
            }
        />
    );
}