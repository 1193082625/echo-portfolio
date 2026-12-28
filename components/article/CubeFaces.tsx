import { CUBE_FACES } from "./cube-faces";
import styles from "./CubeFaces.module.css";

type FaceName = (typeof CUBE_FACES)[number]["name"];

export default function CubeFaces({
    labels,
}: {
    labels?: Record<FaceName, string>;
}) {
    return (
        <>
            {CUBE_FACES.map(({ name, rotation }) => (
                <div
                    key={name}
                    className={styles.face}
                    data-face={name}
                    style={{
                        transform: `${rotation} translateZ(var(--face-distance))`,
                    }}
                >
                    {labels?.[name] ?? name}
                </div>
            ))}
        </>
    );
}