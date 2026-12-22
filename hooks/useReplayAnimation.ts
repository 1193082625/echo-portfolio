"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type AnimationPhase = "idle" | "resetting" | "playing";

export function useReplayAnimation() {
    const [phase, setPhase] = useState<AnimationPhase>("idle");

    const frameRef = useRef<number | null>(null);

    const active = phase === "playing";

    const cancelPendingFrame = useCallback(() => {
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null
        }
    }, []);

    const play = useCallback(() => {
        if (frameRef.current !== null) return false;

        setPhase("resetting");

        frameRef.current = requestAnimationFrame(() => {
            frameRef.current = requestAnimationFrame(() => {
                setPhase("playing");
                frameRef.current = null;
            })
        });

        return true;
    }, []);

    const reset = useCallback(() => {
        cancelPendingFrame();
        setPhase("idle");
    }, [cancelPendingFrame]);

    useEffect(() => {
        return () => {
            cancelPendingFrame();
        }
    }, [cancelPendingFrame]);

    return {
        active, // 当前是否以终点作为目标位置
        play, // 从起点重新播放
        reset, // 取消待执行任务并复位
    }
}