import type { SVGProps } from "react";
import StarIcon from "@/components/icons/StarIcon";
import styles from "./FavoriteStar.module.css";
import feedbackStyles from "./DemoFeedback.module.css";

interface FavoriteStarProps extends SVGProps<SVGSVGElement> {
    favorite?: boolean
    pop?: boolean
}

export default function FavoriteStar({
    favorite = false,
    pop = false,
    className,
    ...props
}: FavoriteStarProps) {
    return (
        <StarIcon
            {...props}
            className={[
                styles.star,
                favorite && styles.favorite,
                pop && feedbackStyles.pop,
                className
            ].filter(Boolean).join(" ")}
        />
    )
}
