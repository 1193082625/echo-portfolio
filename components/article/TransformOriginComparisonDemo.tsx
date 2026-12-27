import ArticleDemo from "./ArticleDemo";
import DemoComparison from "./DemoComparison";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./TransformOriginComparisonDemo.module.css";

function Pendulum({ origin }: { origin: "center" | "top" }) {
    return (
        <>
            <div className={styles.scene} aria-hidden="true">
                <div className={styles.rod} data-origin={origin} />
                <div className={styles.pin} />
            </div>
            <strong>{origin === "center" ? "默认原点" : "顶部原点"}</strong>
        </>
    );
}

export default function TransformOriginComparisonDemo() {
    return (
        <ArticleDemo
            number={8}
            demoId={DEMO_IDS.transformOriginComparison}
            title="变换原点对比"
            description="两个钟摆使用相同的旋转动画。左侧摆杆围绕中心转动，右侧摆杆的顶端始终固定在圆点上。"
        >
            <DemoComparison
                left={<Pendulum origin="center" />}
                right={<Pendulum origin="top" />}
                leftLabel="center center"
                rightLabel="center top"
            />
        </ArticleDemo>
    );
}
