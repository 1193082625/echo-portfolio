"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import FavoriteStar from "./FavoriteStar";
import StarOrbit from "./StarOrbit";
import { DemoRangeControl, DemoSelect, DemoActionButton, DemoActions } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import { trackEvent } from "@/lib/analytics";
import { useDebouncedTrackEvent } from "@/hooks/useDebouncedTrackEvent";

import styles from "./AnimationTimelineDemo.module.css";

/**
 * 原始 HTML 中使用了浏览器原生提供的 Web Animations API，简称 WAAPI。
 * 例如：
 * const animation = element.animate(
        [
            { transform: "scale(1)" },
            { transform: "scale(1.35)" },
            { transform: "scale(1)" },
        ],
        {
            duration: 500,
        }
    );
    它会返回一个 Animation 对象，我们可以直接控制动画。
    animation.play();          // 播放
    animation.pause();         // 暂停
    animation.cancel();        // 取消
    animation.reverse();       // 反向播放
    animation.currentTime = 175; // 定位到第 175ms
    animation.playbackRate = 0.25; // 四分之一速度
    可以把它理解为给动画增加了一个类似视频播放器的控制器。
 */

const TOTAL_DURATION = 500;
const INITIAL_TIME = 175;
const TIME_MARKS = [0, 175, 300, 350, 500] as const;
const MODE_OPTIONS = ["组合效果", "只看颜色", "只看缩放"] as const;
const SLOW_FACTOR = 4;
const DEFAULT_MODE: AnimationMode = "组合效果";

type AnimationMode = (typeof MODE_OPTIONS)[number];
const MODE_IDS: Record<AnimationMode, string> = {
    "组合效果": "combined",
    "只看颜色": "color",
    "只看缩放": "scale",
}
type PlaybackState = "idle" | "playing" | "paused";

function rgbToHex(color: string) {
    // 假设 color 是 "rgb(224, 177, 29)"
    const match = color.match(
         /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/
    );

    if (!match) return color;

    // .slice(1, 4) => ["224", "177", "29"]
    // Number(value).toString(16) => e0 b1 1d
    // padStart() 补足两位
    return "#" + match.slice(1, 4).map((value) => Number(value).toString(16).padStart(2, "0")).join("");
}

export default function AnimationTimelineDemo() {
    const [currentTime, setCurrentTime] = useState(INITIAL_TIME);
    const [mode, setMode] = useState<AnimationMode>(DEFAULT_MODE);
    const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");

    const frameRef = useRef<number | null>(null);

    const starRef = useRef<SVGSVGElement>(null);

    const colorAnimationRef = useRef<Animation | null>(null);
    const scaleAnimationRef = useRef<Animation | null>(null);

    // 颜色和缩放比例
    const scaleValueRef = useRef<HTMLElement>(null);
    const colorValueRef = useRef<HTMLElement>(null);

    const progress = Math.round((currentTime / TOTAL_DURATION) * 100);

    const trackTime = useDebouncedTrackEvent(
        "parameterChange",
        `${DEMO_IDS.animationTimeline}_time`
    );

    const cancelPlayback = useCallback(() => {
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }
    }, []);

    useEffect(() => {
        const star = starRef.current;

        if (!star) return;

        // 创建颜色动画
        const colorAnimation = star.animate(
            [
                { color: "#9ca3af" },
                { color: "#eab308" },
            ],
            {
                duration: 300,
                easing: "ease",
                fill: "both", // fill: "both" 可以让动画在结束后继续保持最后一帧的效果，同时也允许它在开始前应用第一帧的效果。
            }
        );

        // 创建缩放动画
        const scaleAnimation = star.animate(
            [
                {
                    transform: "scale(1)",
                    offset: 0, // offset 表示关键帧在动画总时长中所处的位置，范围 0-1
                    easing: "ease",
                },
                {
                    transform: "scale(1.35)",
                    offset: 0.35,
                    easing: "ease",
                },
                {
                    transform: "scale(0.9)",
                    offset: 0.7,
                    easing: "ease",
                },
                {
                    transform: "scale(1)",
                    offset: 1,
                },
            ],
            {
                duration: TOTAL_DURATION,
                fill: "both"
            }
        )

        // 暂停自动播放。element.animate() 创建动画后默认会自动播放，需要先暂停
        colorAnimation.pause();
        scaleAnimation.pause();

        // 保存动画对象
        colorAnimationRef.current = colorAnimation;
        scaleAnimationRef.current = scaleAnimation;

        // 组件卸载时清理动画
        return () => {
            colorAnimation.cancel();
            scaleAnimation.cancel();

            colorAnimationRef.current = null;
            scaleAnimationRef.current = null;

            cancelPlayback();
        }
    }, [cancelPlayback]);

    useEffect(() => {
        const star = starRef.current;
        const colorAnimation = colorAnimationRef.current;
        const scaleAnimation = scaleAnimationRef.current;

        if (!star || !colorAnimation || !scaleAnimation) return;

        // 只看缩放时，颜色保持初始状态
        colorAnimation.currentTime = mode === "只看缩放" ? 0 : currentTime;

        // 只看颜色时，大小保持初始状态
        scaleAnimation.currentTime = mode === "只看颜色" ? 0 : currentTime;

        // 获取浏览器计算后的样式
        const computedStyle = getComputedStyle(star);

        // 读取当前缩放比例
        /**
         * DOMMatrix：读取 transform 变换矩阵
         * 在 CSS 中，我们写的是：transform: scale(1.35); 
         * 但是通过 getComputedStyle() 读取时，浏览器通常会返回："matrix(1.35, 0, 0, 1.35, 0, 0)"
         * 这是因为浏览器可以通过矩阵统一表达缩放、旋转、位移等变换。
         * 二维矩阵的格式：matrix(a, b, c, d, e, f)
         * 在没有旋转和倾斜的情况下，可以这样理解：matrix(X 轴缩放，影响 Y 坐标的交叉变换，影响 X 坐标的交叉变换，Y 轴缩放，X 轴位移，Y 轴位移）
         * 由于我们的星星目前只有等比例缩放，所以读取 matrix.a 就可以得到实际缩放比例。
         */
        const scale = computedStyle.transform === "none" ? 1 : new DOMMatrix(computedStyle.transform).a;

        // 读取当前颜色
        const color = rgbToHex(computedStyle.color);

        // 更新缩放比例
        if (scaleValueRef.current) {
            scaleValueRef.current.textContent = `${scale.toFixed(2)} ×`;
        }

        // 更新颜色
        if (colorValueRef.current) {
            colorValueRef.current.textContent = color;
        }
    }, [currentTime, mode]);

    function startPlayback(startTime: number) {
        // 取消上一次播放任务
        cancelPlayback();

        setPlaybackState("playing");
        setCurrentTime(startTime);

        // 它会返回一个高精度时间戳，适合测量动画执行时间。
        const startedAt = performance.now();

        function frame(now: number) {
            // 真实经过的时间
            const elapsed = Math.max(0, now - startedAt);

            // 四倍慢放后的动画时间 浏览器执行动画帧的时间间隔不一定刚好落在 500ms。所以需要限制最大值
            const nextTime = Math.min(
                TOTAL_DURATION,
                Math.floor(startTime + elapsed / SLOW_FACTOR)
            );

            setCurrentTime(nextTime);

            if (nextTime < TOTAL_DURATION) {
                // requestAnimationFrame 每次只安排一次回调 想要持续播放，就需要在当前帧结束时申请下一帧。
                frameRef.current = requestAnimationFrame(frame);
            } else {
                frameRef.current = null;
                setPlaybackState("idle");
            }
        }

        frameRef.current = requestAnimationFrame(frame);
    }

    function handlePauseToggle() {
        if (playbackState === "playing") {
            cancelPlayback();
            setPlaybackState("paused");
            return;
        }
    
        if (playbackState === "paused") {
            startPlayback(currentTime);
        }
    }

    function handleSeek(time: number) {
        cancelPlayback()
        setPlaybackState("idle");
        setCurrentTime(time);

        trackTime(time);
    }

    function handleModeChange(value: AnimationMode) {
        cancelPlayback();
        setPlaybackState("idle");
        setMode(value);

        trackEvent(
            "parameterChange",
            `${DEMO_IDS.animationTimeline}_mode_${MODE_IDS[value]}`
        );
    }

    function handleReset() {
        cancelPlayback();
    
        setPlaybackState("idle");
        setCurrentTime(INITIAL_TIME);
        setMode(DEFAULT_MODE);
    }

    return (
        <ArticleDemo
            number={5}
            demoId={DEMO_IDS.animationTimeline}
            title="逐帧观察收藏动画"
            description="拖动滑块，或点击时间点。比较 175ms 与 300ms 时的颜色和大小。"
            controls={
                <DemoActions>
                    <DemoActionButton onClick={() => startPlayback(0)}>慢放 4 倍</DemoActionButton>
                    <DemoActionButton onClick={handlePauseToggle} disabled={playbackState === "idle"}>{playbackState === "paused" ? "继续" : "暂停"}</DemoActionButton>
                </DemoActions>
            }
            onReset={handleReset}
        >
            {/* 观察模式 */}
            <div className={styles.toolbar}>
                <DemoSelect
                    title="观察模式"
                    value={mode}
                    options={MODE_OPTIONS}
                    onValueChange={handleModeChange}
                />
            </div>

            {/* 星星展示区域 */}
            <div className={styles.stage}>
                <StarOrbit>
                    <FavoriteStar ref={starRef} />
                </StarOrbit>
            </div>

            {/* 进度条 */}
            <DemoRangeControl
                title="动画进度"
                rangeValue={currentTime}
                min="0"
                max={String(TOTAL_DURATION)}
                step="1"
                output={`${progress}%`}
                onRangeChange={handleSeek}
            />

            {/* 添加关键时间节点 */}
            <div className={styles.marks}>
                {TIME_MARKS.map((time) => (
                    <button
                        key={time}
                        type="button"
                        className={styles.mark}
                        aria-pressed={currentTime === time}
                        onClick={() => handleSeek(time)}
                    >{time} ms</button>
                ))}
            </div>

            {/* 添加数据面板 */}
            <div className={styles.values}>
                <div className={styles.valueItem}>
                    <span>执行时间</span>
                    <strong>{currentTime}ms</strong>
                </div>

                <div className={styles.valueItem}>
                    <span>缩放比例</span>
                    {/* 缩放比例由 Ref 读取实际动画结果后更新 */}
                    <strong ref={scaleValueRef}></strong>
                </div>

                <div className={styles.valueItem}>
                    <span>当前颜色</span>
                    <strong ref={colorValueRef}></strong>
                </div>
            </div>
        </ArticleDemo>
    )
}