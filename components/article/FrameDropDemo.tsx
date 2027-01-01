"use client";

import { useEffect, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import MotionTrack from "./MotionTrack";
import trackStyles from "./MotionTrackComparison.module.css";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DEMO_IDS } from "./demo-analytics";

const DEMO_ID = DEMO_IDS.frameDrop;
const DURATION = 2000;

function getProgress(elapsed: number) {
    const cycle = (elapsed / DURATION) % 2;

    // 前半程向右运动，后半程向左运动
    return cycle <= 1 ? cycle : 2 - cycle;
}

export default function FrameDropDemo() {
    const [refreshRate, setRefreshRate] = useState(60);
    const [droppedFrames, setDroppedFrames] = useState(8);
    const [elapsed, setElapsed] = useState(0);
    
    const reducedMotion = useReducedMotion();

    const [manualPaused, setManualPaused] = useState<boolean | null>(null);

    const paused = manualPaused ?? reducedMotion;

    const frameInterval = 1000 / refreshRate;
    const updateInterval = frameInterval * (droppedFrames + 1);

    // 当前模拟帧编号
    const currentFrame = Math.floor(elapsed * refreshRate / 1000);

    // 实验组每隔多少帧更新一次
    const frameStep = droppedFrames + 1;

    // 实验组最近一次成功显示的帧编号
    const displayFrame = currentFrame - (currentFrame % frameStep);

    // 根据各自的帧编号计算运动进度
    const normalProgress = getProgress(currentFrame * frameInterval);

    const droppedProgress = getProgress(displayFrame * frameInterval);

    useEffect(() => {
        if (paused) return;

        let frameId: number;
        let previousTime: number | null = null;

        function tick(timestamp: number) {
            if (previousTime !== null) {
                const delta = timestamp - previousTime;
                setElapsed((prev) => prev + delta);
            }
            
            previousTime = timestamp;

            frameId = requestAnimationFrame(tick);
        }

        frameId = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frameId);
        };
    }, [paused]);

    return (
        <ArticleDemo
            number={1}
            demoId={DEMO_ID}
            title="小球运动与掉帧模拟"
            description="调整刷新率和连续漏帧数，观察小球运动的变化。"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton
                            onClick={() => setManualPaused(!paused)}
                        >
                            {paused ? (elapsed === 0 ? "播放" : "继续") : "暂停"}
                        </DemoActionButton>
                    </DemoActions>

                    <DemoRangeControl
                        title="模拟刷新率"
                        unit="Hz"
                        rangeValue={refreshRate}
                        min="30"
                        max="120"
                        step="15"
                        onRangeChange={setRefreshRate}
                    />
                    <DemoRangeControl
                        title="连续漏掉"
                        unit="帧"
                        rangeValue={droppedFrames}
                        min="0"
                        max="12"
                        step="1"
                        onRangeChange={setDroppedFrames}
                    />
                </>
            }
            footer={
                <span>
                    每帧间隔 {frameInterval.toFixed(2)} ms
                    · 漏帧时相邻更新间隔 {updateInterval.toFixed(1)} ms
                </span>
            }
        >
            <div className={trackStyles.comparison}>
                <div className={trackStyles.group}>
                    <span className={trackStyles.label}>
                        对照组 · 连续更新
                    </span>

                    <MotionTrack
                        progress={normalProgress}
                        shape="circle"
                        tone="blue"
                        showTicks
                    />
                </div>

                <div className={trackStyles.group}>
                    <span className={trackStyles.label}>
                        实验组 · 模拟掉帧
                    </span>

                    <MotionTrack
                        progress={droppedProgress}
                        shape="circle"
                        tone="blue"
                        showTicks
                    />
                </div>
            </div>
        </ArticleDemo>
    );
}