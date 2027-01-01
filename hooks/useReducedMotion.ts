"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

// 订阅变化，并在卸载时取消监听
function subscribe(onChange: () => void) {
    const mediaQuery = window.matchMedia(QUERY);

    mediaQuery.addEventListener("change", onChange);

    return () => {
        mediaQuery.removeEventListener("change", onChange);
    };
}

// 获取浏览器当前的动态效果偏好
function getSnapshot() {
    return window.matchMedia(QUERY).matches;
}

// 提供服务端渲染及首次水合使用的值
function getServerSnapshot() {
    return true;
}

export function useReducedMotion() {
    return useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );
}