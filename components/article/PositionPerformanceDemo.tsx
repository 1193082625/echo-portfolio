"use client";

import { useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import MotionTrack from "./MotionTrack";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DEMO_IDS } from "./demo-analytics";

const DEMO_ID = DEMO_IDS.positionPerformance;
const MOVE_METHODS = ["left", "transform"] as const;
const DEFAULT_DISTANCE = 240;
const DEFAULT_DURATION = 1200;
const MAX_DISTANCE = 650;
const DISTANCE_STEP = 10;

type MoveMethod = (typeof MOVE_METHODS)[number];

export default function PositionPerformanceDemo() {
    const [moveMethod, setMoveMethod] = useState<MoveMethod>("transform");

    const [requestedDistance, setRequestedDistance] = useState(DEFAULT_DISTANCE);
    const [maxDistance, setMaxDistance] = useState(MAX_DISTANCE);
    const distance = Math.min(requestedDistance, maxDistance);

    const [duration, setDuration] = useState(DEFAULT_DURATION);

    const containerRef = useRef<HTMLDivElement>(null);

    // 真实的 DOM 元素
    const moverRef = useRef<HTMLDivElement>(null);

    // 浏览器创建的动画实例
    const animationRef = useRef<Animation | null>(null);

    // 上一次动画的播放阶段
    const phaseRef = useRef(0);

    const reduceMotion = useReducedMotion();

    const [manualPaused, setManualPaused] = useState<boolean | null>(null);

    const paused = manualPaused ?? reduceMotion;

    const cssCode = moveMethod === "left"
    ? `left: ${distance}px;`
    : `transform: translateX(${distance}px);`;

    useEffect(() => {
        const container = containerRef.current;
        const mover = moverRef.current;
        const track = mover?.parentElement;
    
        if (!container || !mover || !track) return;
    
        const observer = new ResizeObserver(([entry]) => {
            const containerWidth = entry.contentRect.width;
    
            // 轨道中除位移距离之外占用的空间
            const reservedWidth = track.offsetWidth - mover.offsetWidth;
    
            // 当前容器能够容纳的最大位移距离
            const availableDistance = Math.max(
                0,
                containerWidth - reservedWidth
            );
    
            // 向下取整，保证与滑块步长一致
            const nextMaxDistance =
                Math.floor(availableDistance / DISTANCE_STEP)
                * DISTANCE_STEP;
    
            setMaxDistance(
                Math.min(MAX_DISTANCE, nextMaxDistance)
            );
        });
    
        observer.observe(container);
    
        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        const mover = moverRef.current;

        if (!mover) return;

        const keyframes: Keyframe[] = moveMethod === "left" ? [
            { left: "0px" },
            { left: `${distance}px` },
        ] : [
            { transform: "translateX(0px)" },
            { transform: `translateX(${distance}px)` },
        ]

        const animation = mover.animate(keyframes, {
            duration,
            easing: "linear",
            iterations: Infinity,
            direction: "alternate",
        })

        // 先暂停，恢复上一次的播放阶段
        animation.pause();
        animation.currentTime = phaseRef.current * duration;

        // 保存动画实例
        animationRef.current = animation;

        return () => {
            // 取消动画前，保存当前播放阶段
            const currentTime = Number(animation.currentTime ?? 0);

            phaseRef.current = (currentTime / duration) % 2;

            animation.cancel();
            animationRef.current = null;
        }
    }, [moveMethod, distance, duration]);

    useEffect(() => {
        const animation = animationRef.current;

        if (!animation) return;

        if (paused) {
            animation.pause();
        } else {
            animation.play();
        }
    }, [paused, moveMethod, distance, duration]);

    return (
        <ArticleDemo
            number={2}
            resetLabel="恢复实验参数"
            onReset={() => {
                setRequestedDistance(DEFAULT_DISTANCE);
                setDuration(DEFAULT_DURATION);
            }}
            footer={maxDistance < DEFAULT_DISTANCE && (
                <span>当前宽度最多可移动 {maxDistance}px，恢复参数后将按可用空间限制位移。</span>
            )}
            demoId={DEMO_ID}
            title="left 与 transform 位移对比"
            description="切换两种实现方式，观察方块的运动效果。它们看起来几乎相同，浏览器完成的工作也一样吗？"
            code={cssCode}
            codeLanguage="css"
            codeTitle="终点 CSS 属性"
            controls={
                <>
                    <DemoActions>
                        {MOVE_METHODS.map((method) => (
                            <DemoActionButton
                                key={method}
                                aria-pressed={moveMethod === method}
                                onClick={() => setMoveMethod(method)}
                            >
                                {method}
                            </DemoActionButton>
                        ))}
                        
                        <DemoActionButton
                            onClick={() => setManualPaused(!paused)}
                        >
                            {paused ? "播放" : "暂停"}
                        </DemoActionButton>
                    </DemoActions>


                    <DemoRangeControl
                        title="位移距离"
                        unit="px"
                        rangeValue={distance}
                        min={String(Math.min(50, maxDistance))}
                        max={String(maxDistance)}
                        step={String(DISTANCE_STEP)}
                        onRangeChange={setRequestedDistance}
                    />

                    <DemoRangeControl
                        title="单程时长"
                        unit="ms"
                        rangeValue={duration}
                        min="200"
                        max="3000"
                        step="100"
                        onRangeChange={setDuration}
                    />
                </>
            }
        >
            <div ref={containerRef}>
                <MotionTrack
                    moverRef={moverRef}
                    progress={0}
                    moveMethod={moveMethod}
                    distancePx={distance}
                    shape="square"
                    tone="blue"
                />
            </div>
        </ArticleDemo>
    )
}