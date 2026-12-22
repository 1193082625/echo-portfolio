"use client";

import { useCallback, useEffect, useRef } from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

// 每次调用 Hook 都拥有独立状态
export function useDebouncedTrackEvent(
    eventName: AnalyticsEventName,
    label: string,
    delay: number = 300,
) {
    const timeRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timeRef.current !== null) {
                window.clearTimeout(timeRef.current);
                timeRef.current = null;
            }
        };
    }, [eventName, label, delay])

    // React 可以在依赖没有变化时，复用之前返回的函数引用；否则每次组件重新渲染时，都会创建新的函数对象，即使两个函数的内容完全相同，它们的引用也不同
    const debouncedTrack = useCallback((value?: number) => {
        if (timeRef.current !== null) {
            window.clearTimeout(timeRef.current);
        }

        timeRef.current = window.setTimeout(() => {
            timeRef.current = null;

            trackEvent(eventName, label, value);
        }, delay)
    }, [eventName, label, delay]);

    return debouncedTrack
}