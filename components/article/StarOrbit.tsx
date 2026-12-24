import type { ReactNode } from "react";
import styles from "./StarOrbit.module.css";

interface StarOrbitProps {
    children: ReactNode;
}

export default function StarOrbit({
    children,
}: StarOrbitProps) {
    return (
        <div className={styles.orbit}>
            {children}
        </div>
    );
}