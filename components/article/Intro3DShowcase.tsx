import CubeFaces from "./CubeFaces";
import styles from "./Intro3DShowcase.module.css";
import spinStyles from "./CubeSpin.module.css";

export default function Intro3DShowcase() {
    return (
        <div className={styles.showcase}>
            <figure className={styles.item}>
                <div className={styles.stage} aria-hidden="true">
                    <div className={styles.flipCard}>
                        <span className={styles.flipFace}>B</span>
                        <span className={`${styles.flipFace} ${styles.flipBack}`}>A</span>
                    </div>
                </div>
                <figcaption>卡片翻转</figcaption>
            </figure>

            <figure className={styles.item}>
                <div className={styles.stage} aria-hidden="true">
                    <div className={`${styles.cube} ${spinStyles.spin}`}>
                        <CubeFaces />
                    </div>
                </div>
                <figcaption>立方体旋转</figcaption>
            </figure>

            <figure className={styles.item}>
                <div className={styles.stage} aria-hidden="true">
                    <div className={styles.carousel}>
                        {[1, 2, 3, 4, 5].map((number, index) => (
                            <span
                                key={number}
                                style={{
                                    transform: `rotateY(${index * 72}deg) translateZ(42px)`,
                                }}
                            >
                                {number}
                            </span>
                        ))}
                    </div>
                </div>
                <figcaption>立体轮播</figcaption>
            </figure>
        </div>
    );
}