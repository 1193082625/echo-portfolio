import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./TransformComparisonDemo.module.css";

export default function TransformComparisonDemo() {
    return (
        <ArticleDemo
            number={1}
            demoId={DEMO_IDS.transformComparison}
            title="空间变换对比"
            description="相同的动画时长和缓动函数，不同的空间变化方式。"
        >
            <div className={styles.comparison}>
                <div className={styles.group}>
                    <div className={styles.stage}>
                        <div className={`${styles.box} ${styles.single}`} aria-hidden="true">
                            ↑
                        </div>
                    </div>

                    <div className={styles.caption}>
                        <strong>单一运动</strong>
                        <span>位移</span>
                    </div>
                </div>
                <div className={styles.group}>
                    <div className={styles.stage}>
                        <div className={`${styles.box} ${styles.combined}`} aria-hidden="true">
                            ↑
                        </div>
                    </div>

                    <div className={styles.caption}>
                        <strong>组合运动</strong>
                        <span>位移 + 旋转 + 缩放</span>
                    </div>
                </div>
            </div>
        </ArticleDemo>
    )
}