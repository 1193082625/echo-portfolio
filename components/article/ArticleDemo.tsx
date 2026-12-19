import type { ReactNode } from "react";
import styles from './ArticleDemo.module.css';

interface ArticleDemoProps {
    number: number;
    title: string;
    description?: string;
    children: ReactNode;
    controls?: ReactNode;
    code?: ReactNode;
    footer?: ReactNode;
}

export default function ArticleDemo({
    number,
    title,
    description,
    children,
    controls,
    code,
    footer,
}: ArticleDemoProps) {
    return (
        <section className={styles.root}>
            <header className={styles.header}>
                <p className={styles.kicker}>DEMO {String(number).padStart(2, "0")}</p>
                <h3 className={styles.title}>{title}</h3>
                {description ? <p className={styles.description}>{description}</p> : null}
            </header>

            <div className={styles.stage}>{children}</div>

            {controls ? <div className={styles.controls}>{controls}</div> : null}
            {code ? <div className={styles.code}>{code}</div> : null}
            {footer ? <footer className={styles.footer}>{footer}</footer> : null}
        </section>
    )
}