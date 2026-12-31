"use client";

import { useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import BallStage from "./BallStage";
import DemoComparison from "./DemoComparison";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";

const START_HEIGHT = 120;
const LANDING_MS = 600;
const SQUASH_PEAK_MS = 620;
const REBOUND_START_MS = 660;
const REBOUND_APEX_MS = 940;
const REBOUND_END_MS = 1220;
const REBOUND_HEIGHT = 48;

export default function BounceTimelineDemo() {
    const [timeMs, setTimeMs] = useState(0);
    const frameRef = useRef<number | null>(null);

    const progress = timeMs / LANDING_MS;

    const squash = Math.max(
        0,
        timeMs <= SQUASH_PEAK_MS
            ? (timeMs - LANDING_MS) / (SQUASH_PEAK_MS - LANDING_MS)
            : (REBOUND_START_MS - timeMs) / (REBOUND_START_MS - SQUASH_PEAK_MS),
    );

    const leftRebound = Math.max(
        0,
        timeMs <= REBOUND_APEX_MS
            ? (timeMs - LANDING_MS) / (REBOUND_APEX_MS - LANDING_MS)
            : (REBOUND_END_MS - timeMs) / (REBOUND_END_MS - REBOUND_APEX_MS),
    );

    const rightRebound =
        (timeMs - REBOUND_START_MS) / (REBOUND_END_MS - REBOUND_START_MS);

    const mechanicalHeight =
        timeMs <= LANDING_MS
            ? START_HEIGHT * (1 - progress)
            : REBOUND_HEIGHT * leftRebound;

    const naturalHeight =
        timeMs <= LANDING_MS
            ? START_HEIGHT * (1 - progress ** 2)
            : REBOUND_HEIGHT * Math.max(0, 4 * rightRebound * (1 - rightRebound));

    const rightScaleX = 1 + 0.16 * squash;
    const rightScaleY = 1 - 0.2 * squash;

    const cssCode = [
        `.fall { transform: translateY(${Number((-naturalHeight).toFixed(1))}px); }`,
        `.ball { transform-origin: center bottom; transform: scale(${Number(rightScaleX.toFixed(3))}, ${Number(rightScaleY.toFixed(3))}); }`,
    ].join("\n");

    useEffect(() => {
        return () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
            }
        }
    }, []);

    function stopPlayback() {
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }
    }

    function seekTo(nextTimeMs: number) {
        stopPlayback();
        setTimeMs(nextTimeMs);
    }

    function replay() {
        stopPlayback();
        setTimeMs(0);

        const startedAt = performance.now();

        function tick(now: number) {
            const elapsed = Math.min(Math.round(now - startedAt), REBOUND_END_MS);

            setTimeMs(elapsed);

            if (elapsed < REBOUND_END_MS) {
                frameRef.current = requestAnimationFrame(tick);
            } else {
                frameRef.current = null;
            }
        }

        frameRef.current = requestAnimationFrame(tick);
    }

    return (
        <ArticleDemo
            number={1}
            demoId={DEMO_IDS.bounceTimeline}
            title="小球弹跳"
            description="左右两球的初始高度与首次落地时间相同。"
            code={cssCode}
            codeTitle="右侧小球 · 实时 CSS"
            codeLanguage="css"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton onClick={replay}>重播</DemoActionButton>
                        <DemoActionButton onClick={() => seekTo(300)}>
                            下落 300 ms
                        </DemoActionButton>
                        <DemoActionButton onClick={() => seekTo(SQUASH_PEAK_MS)}>
                            受压 {SQUASH_PEAK_MS} ms
                        </DemoActionButton>
                        <DemoActionButton onClick={() => seekTo(REBOUND_APEX_MS)}>
                            回弹 {REBOUND_APEX_MS} ms
                        </DemoActionButton>
                    </DemoActions>

                    <DemoRangeControl
                        title="动画时间"
                        unit=" ms"
                        rangeValue={timeMs}
                        min="0"
                        max={String(REBOUND_END_MS)}
                        step="1"
                        onRangeChange={seekTo}
                    />
                </>
            }
        >
            <DemoComparison
                leftLabel="机械运动"
                rightLabel="模拟真实运动"
                labelPosition="top"
                left={<BallStage height={mechanicalHeight} />}
                right={
                    <BallStage
                        height={naturalHeight}
                        scaleX={rightScaleX}
                        scaleY={rightScaleY}
                    />
                }
            />
        </ArticleDemo>
    );
}
