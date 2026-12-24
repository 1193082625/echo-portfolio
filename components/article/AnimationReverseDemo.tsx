"use client";


import { useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoResetButton, DemoSelect } from "./DemoControls";
import MotionTrack from "./MotionTrack";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./AnimationReverseDemo.module.css";
import { trackEvent } from "@/lib/analytics";
import { getAnimationReverseCss } from "./animation-mechanism-examples";

const DISTANCE = 100;
const DURATION_OPTIONS = ["1000", "2000", "3000"] as const;
const REVERSE_PROGRESS = 0.4;
const DEFAULT_DURATION: Duration = "1000";

type Direction = "idle" | "forward" | "backward";
type Duration = (typeof DURATION_OPTIONS)[number];
type AutoPhase = "idle" | "resetting" | "running";

function getTranslateX(element: HTMLElement) {
    const transform = getComputedStyle(element).transform;

    if (transform === "none") return 0;

    // 获取水平方向的位移
    return new DOMMatrix(transform).e;
}

export default function AnimationReverseDemo() {
    // 小球的运动方向
    const [direction, setDirection] = useState<Direction>("idle");
    const [duration, setDuration] = useState<Duration>(DEFAULT_DURATION);
    // 自动反向实验的执行阶段
    // 这里的 autoPhase 回到 idle，代表自动反向指令已经执行完毕，两颗小球仍然会由 CSS 继续完成返回运动。
    // 绿色小球使用了 transition，如果使用 setDirection("idle") 复位，直接将目标位置改成 0 时，它可能会慢慢移动回去。
    const [autoPhase, setAutoPhase] = useState<AutoPhase>("idle");

    const durationMs = Number(duration);

    const cssCode = getAnimationReverseCss(
        durationMs,
        DISTANCE
    );

    // 两个实际执行运动的 DOM 元素
    const transitionRef = useRef<HTMLDivElement>(null);
    const animationRef = useRef<HTMLDivElement>(null);

    // 两个显示位移数据的 DOM 元素
    const transitionValueRef = useRef<HTMLSpanElement>(null);
    const animationValueRef = useRef<HTMLSpanElement>(null);

    const progress = direction === "forward" ? 1 : 0;

    function handleToggle() {
        setAutoPhase("idle");

        setDirection((prev) => prev === "forward" ? "backward" : "forward");
    }

    function handleReset() {
        setAutoPhase("idle");
        setDirection("idle");
    }

    function handleAuto() {
        if (autoPhase !== "idle") return;

        setDirection("idle");
        setAutoPhase("resetting");
    }

    function handleDurationChange(value: Duration) {
        handleReset();

        setDuration(value);

        trackEvent(
            "parameterChange",
            `${DEMO_IDS.animationReverse}_duration`,
            Number(value)
        );
    }

    function handleRestoreDefaults() {
        handleReset();
        setDuration(DEFAULT_DURATION);
    }

    // 复位后启动，等待起点样式生效，启动正向运动
    useEffect(() => {
        if (autoPhase !== "resetting") return;

        let frameId: number;

        // 通过两次 requestAnimationFrame，给浏览器留出处理复位状态的机会。
        frameId = requestAnimationFrame(() => {
            frameId = requestAnimationFrame(() => {
                setDirection("forward");
                setAutoPhase("running");
            })
        })

        return () => {
            cancelAnimationFrame(frameId);
        }
    }, [autoPhase]);

    // 自动反向，在 40% 时切换运动方向
    useEffect(() => {
        if (autoPhase !== "running") return;

        const timerId = window.setTimeout(() => {
            setDirection("backward");
            setAutoPhase("idle");
        }, durationMs * REVERSE_PROGRESS);

        return () => {
            window.clearTimeout(timerId);
        }
    }, [autoPhase, durationMs]);

    // 实时采样，读取并展示两颗小球的位置
    useEffect(() => {
        const transitionElement = transitionRef.current;
        const animationElement = animationRef.current;

        const transitionValue = transitionValueRef.current;
        const animationValue = animationValueRef.current;

        if (
            !transitionElement ||
            !animationElement ||
            !transitionValue ||
            !animationValue
        ) {
            return;
        }

        let frameId: number | null = null;

        function readPosition() {
            // 读取两颗小球的实际位移
            const transitionX = getTranslateX(transitionElement!);
            const animationX = getTranslateX(animationElement!);

            // 更新位移文字
            transitionValue!.textContent = `${Math.round(transitionX)}px`;
            animationValue!.textContent = `${Math.round(animationX)}px`;

            // 获取两个元素上的动画
            // getAnimations() 是浏览器原生提供的方法，它可以获取当前元素相关的动画对象，包括 CSS Transitions 、 CSS Animations、 Web Animations API 创建的动画
            const animations = [
                ...transitionElement!.getAnimations(),
                ...animationElement!.getAnimations(),
            ]


            // 判断是否仍有动画正在运行
            const isRunning = animations.some(
                (animation) => animation.playState === "running"
            );

            if (isRunning) {
                frameId = requestAnimationFrame(readPosition);
            }
        }


        // 首次读取位置
        readPosition();

        // 清理未完成的动画帧
        return () => {
            if (frameId !== null) {
                cancelAnimationFrame(frameId);
            }
        };
    }, [direction, durationMs]); // 每次切换方向，都需要重新启动位置采样

    return (
        <ArticleDemo
            number={7}
            demoId={DEMO_IDS.animationReverse}
            title="动画中断之后，如何反向运动？"
            description="在小球移动过程中再次点击手动切换，观察两颗小球反向时的区别。"
            code={cssCode}
            onReset={handleRestoreDefaults}
            controls={
                <div className={styles.controls}>
                    <DemoActionButton
                        onClick={handleAuto}
                        disabled={autoPhase !== "idle"}
                    >
                        40% 自动反向
                    </DemoActionButton>
            
                    <DemoActionButton onClick={handleToggle}>
                        手动切换
                    </DemoActionButton>
            
                    <DemoResetButton
                        label="位置复位"
                        onReset={handleReset}
                    />
                </div>
            }
            footer={
                <div className={styles.note}>
                    <span>
                        位移 {DISTANCE}px，缓动函数 linear。
                        观察橙色滑块反向的瞬间。
                    </span>
            
                    <span>
                        实际位置随屏幕刷新采样，反向时可能相差一帧。
                    </span>
                </div>
            }
        >
            <div className={styles.tracks} data-direction={direction}>
                <div className={styles.toolbar}>
                    <DemoSelect
                        title="单程时长（ms）"
                        value={duration}
                        options={DURATION_OPTIONS}
                        onValueChange={handleDurationChange}
                    />
                </div>
                <div className={styles.row}>
                    <strong>transition</strong>
                    <MotionTrack
                        progress={progress}
                        distancePx={DISTANCE}
                        durationMs={durationMs}
                        easing="linear"
                        shape="circle"
                        tone="green"
                        moverRef={transitionRef}
                        moverClassName={styles.transitionMover}
                    />
                    <span className={styles.value} ref={transitionValueRef}></span>
                </div>
                

                <div className={styles.row}>
                    <strong>animation</strong>
                    <MotionTrack
                        progress={progress}
                        distancePx={DISTANCE}
                        durationMs={durationMs}
                        easing="linear"
                        shape="circle"
                        tone="orange"
                        moverClassName={styles.animationMover}
                        moverRef={animationRef}
                    />
                    <span className={styles.value} ref={animationValueRef}></span>
                </div>
            </div>
        </ArticleDemo>
    )
}