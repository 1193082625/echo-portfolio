"use client";

import { useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import BallStage from "./BallStage";
import DemoComparison from "./DemoComparison";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";

const START_HEIGHT = 120;
const LANDING_MS = 600;
const EARLY_SQUASH_MS = 120;
const SQUASH_PEAK_AFTER_MS = 20;
const SQUASH_DURATION_MS = 60;

const END_MS = LANDING_MS + SQUASH_DURATION_MS;
const SLOW_PLAYBACK_RATE = 0.5;
const FRAME_TIMES_MS = [500, 620, 640] as const;

function getSquash(timeMs: number, startMs: number) {
    const elapsed = timeMs - startMs;

    if (elapsed <= 0 || elapsed >= SQUASH_DURATION_MS) {
        return 0;
    }

    if (elapsed <= SQUASH_PEAK_AFTER_MS) {
        return elapsed / SQUASH_PEAK_AFTER_MS;
    }

    return (
        (SQUASH_DURATION_MS - elapsed) /
        (SQUASH_DURATION_MS - SQUASH_PEAK_AFTER_MS)
    );
}

export default function LandingSquashComparisonDemo() {
    const [timeMs, setTimeMs] = useState(500);

    const frameRef = useRef<number | null>(null);

    const progress = Math.min(timeMs / LANDING_MS, 1);
    const height = START_HEIGHT * (1 - progress ** 2);

    const earlySquash = getSquash(timeMs, LANDING_MS - EARLY_SQUASH_MS);
    const contactSquash = getSquash(timeMs, LANDING_MS);

    const rightScaleX = 1 + 0.16 * contactSquash;
    const rightScaleY = 1 - 0.2 * contactSquash;

    const cssCode = [
        "transform-origin: center bottom;",
        `transform: scale(${Number(rightScaleX.toFixed(3))}, ${Number(rightScaleY.toFixed(3))});`,
    ].join("\n");


    useEffect(() => {
        return () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
            }
        };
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

    function playSlowly() {
        seekTo(0);
        const startedAt = performance.now();

        function tick(now: number) {
            const elapsed = Math.round((now - startedAt) * SLOW_PLAYBACK_RATE);
            const nextTimeMs = Math.min(elapsed, END_MS);

            setTimeMs(nextTimeMs);
            frameRef.current =
                nextTimeMs < END_MS ? requestAnimationFrame(tick) : null;
        }

        frameRef.current = requestAnimationFrame(tick);
    }

    return (
        <ArticleDemo
            number={3}
            demoId={DEMO_IDS.landingSquashComparison}
            title="触地与形变"
            code={cssCode}
            codeTitle="右侧小球 · 实时 CSS"
            codeLanguage="css"
            description="两颗球的底边始终等高，仅改变形变发生的时间。"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton onClick={playSlowly}>慢放</DemoActionButton>

                        {FRAME_TIMES_MS.map((frameMs) => (
                            <DemoActionButton
                                key={frameMs}
                                aria-pressed={timeMs === frameMs}
                                onClick={() => seekTo(frameMs)}
                            >
                                {frameMs} ms
                            </DemoActionButton>
                        ))}
                    </DemoActions>

                    <DemoRangeControl
                        title="动画时间"
                        unit=" ms"
                        rangeValue={timeMs}
                        min="0"
                        max={String(END_MS)}
                        step="1"
                        onRangeChange={seekTo}
                    />
                </>
            }
        >
            <DemoComparison
                leftLabel={`提前 ${EARLY_SQUASH_MS} ms`}
                rightLabel="触地后压缩"
                labelPosition="top"
                left={
                    <BallStage
                        height={height}
                        scaleX={1 + 0.16 * earlySquash}
                        scaleY={1 - 0.2 * earlySquash}
                    />
                }
                right={
                    <BallStage
                        height={height}
                        scaleX={rightScaleX}
                        scaleY={rightScaleY}
                    />
                }
            />
        </ArticleDemo>
    );
}
