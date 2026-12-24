"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isAdminPath, trackEvent } from "@/lib/analytics";

/**
 * 
 * 同一个 Demo 在一次组件挂载期间：
    - 曝光只统计一次。
    - 首次交互只统计一次。
    - 反复滚动不重复统计。
    - 连续点击不重复统计首次交互。
 */
export function useDemoAnalytics(demoId?: string) {
    const pathname = usePathname();

    const demoRef = useRef<HTMLElement>(null);

    const exposedRef = useRef(false);
    const interactedRef = useRef(false);

    const enabled = Boolean(demoId) && !isAdminPath(pathname);

    // 组件曝光
    const trackExposure = useCallback(() => {
        if (!enabled || exposedRef.current) return;

        exposedRef.current = true;

        trackEvent("demoExposed", demoId);
    }, [demoId, enabled]);

    const trackInteraction = useCallback(() => {
        if (!enabled || interactedRef.current) return;

        trackExposure();

        interactedRef.current = true;

        trackEvent("demoInteract", demoId);
    }, [demoId, enabled, trackExposure]);

    useEffect(() => {
        const element = demoRef.current;

        if (!element || !enabled || exposedRef.current) return;

        //  IntersectionObserver 交叉观察器 , 它可以帮助我们判断一个元素是否进入浏览器可视区域
        const observer = new IntersectionObserver(([entry]) => {
            // 观察器在初次观察以及可见比例下降时也可能执行回调
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
                trackExposure();
                observer.disconnect();
            }
        }, {
            threshold: 0.3, // 表示元素的可见面积比例跨过 30% 时触发观察器回调
        })

        // 开始观察元素
        observer.observe(element);

        return () => {
            // 停止观察
            observer.disconnect();
        }
    }, [enabled, trackExposure]);

    return {
        demoRef,
        trackInteraction,
    }
}