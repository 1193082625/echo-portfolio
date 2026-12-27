import ArticleDemo from "./ArticleDemo";
import DemoComparison from "./DemoComparison";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./RotationComparisonDemo.module.css";

interface RotationCardProps {
    dimension: "2D" | "3D";
}

function RotationCard({ dimension }: RotationCardProps) {
    return (
        <div
            className={styles.scene}
            data-dimension={dimension}
        >
            <div className={styles.card}>
                {dimension}
            </div>
        </div>
    );
}

export default function RotationComparisonDemo() {
    return (
        <ArticleDemo
            number={11}
            demoId={DEMO_IDS.rotationComparison}
            title="二维旋转与三维旋转对比"
            description="二维旋转与三维旋转具有不同的视觉表现。"
        >
            <DemoComparison
                left={
                    <>
                        <RotationCard dimension="2D" />
                        <strong className={styles.title}>
                            平面旋转
                        </strong>
                    </>
                }
                right={
                    <>
                        <RotationCard dimension="3D" />
                        <strong className={styles.title}>
                            空间旋转
                        </strong>
                    </>
                }
                leftLabel="rotate()"
                rightLabel="rotateY()"
            />
        </ArticleDemo>
    );
}