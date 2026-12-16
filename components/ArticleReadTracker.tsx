"use client";

import { useEffect } from 'react'
import { trackEvent } from '@/lib/analytics';

// 页面阅读到 75% 时才记录
const COMPLETE_RATIO = 0.75;

export default function ArticleReadTracker({slug}: {slug: string}) {
    useEffect(() => {
        const storageKey = `echo:article-complete:${slug}`;

        // 同一篇文章在同一次浏览器会话中只记录一次
        if (window.sessionStorage.getItem(storageKey)) return;

        let sent = false;
        let frameId: number | null = null;

        const stopListening = () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frameId !== null) window.cancelAnimationFrame(frameId);
        }

        const checkProgress = () => {
            frameId = null;
            if (sent) return;

            const documentHeight = document.documentElement.scrollHeight;
            const visibleBottom = window.scrollY + window.innerHeight;
            const process = visibleBottom / documentHeight;

            if (process < COMPLETE_RATIO) return;

            sent = true;
            window.sessionStorage.setItem(storageKey, "1")
            trackEvent("articleComplete", slug, 75);
            stopListening();
        }

        const onScroll = () => {
            if (sent || frameId !== null) return;
            frameId = window.requestAnimationFrame(checkProgress);
        }

        window.addEventListener("scroll", onScroll, {passive: true})
        window.addEventListener("rasize", onScroll);
        checkProgress();

        return stopListening;
    }, [slug]);

    return null;
}