import FavoriteStar from "./FavoriteStar";
import StarOrbit from "./StarOrbit";
import styles from "./FavoriteStarControl.module.css";

interface FavoriteStarControlProps {
    favorite: boolean;
    pop: boolean;
    transition?: boolean;
    onToggle: () => void;
}

export default function FavoriteStarControl({
    favorite,
    pop,
    transition = true,
    onToggle,
}: FavoriteStarControlProps) {
    return (
        <div className={styles.demo}>
            <StarOrbit>
                <button
                    type="button"
                    className={styles.button}
                    aria-label="收藏"
                    aria-pressed={favorite}
                    onClick={onToggle}
                >
                    <FavoriteStar
                        favorite={favorite}
                        pop={pop}
                        className={transition ? styles.icon : undefined}
                    />
                </button>
            </StarOrbit>

            <span className={styles.status}>{favorite ? "已收藏" : "未收藏"}</span>
        </div>
    )
}