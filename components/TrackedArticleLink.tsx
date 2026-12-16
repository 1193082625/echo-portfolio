"use client";

import { useRef, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

type Direction = "previous" | "next";

interface TrackedArticleLinkProps {
    href: string;
    sourceSlug: string;
    targetSlug: string;
    direction: Direction;
    children: ReactNode;
}

export default function TrackedArticleLink({
    href,
    sourceSlug,
    targetSlug,
    direction,
    children,
}: TrackedArticleLinkProps) {
    const tracked = useRef(false);

    function handleClick() {
        // 防止连续点击在同一次页面停留中重复记录
        if (tracked.current) return;

        tracked.current = true;

        trackEvent(
            "relatedArticleClick",
            `${sourceSlug}:${direction}:${targetSlug}`, // 稳定，可分析的标签
        )
    }

    return (
        <a href={href} onClick={handleClick}>
            {children}
        </a>
    )
}