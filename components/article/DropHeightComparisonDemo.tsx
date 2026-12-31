"use client";

import { useEffect, useRef, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import BallStage from "./BallStage";
import DemoComparison from "./DemoComparison";
import {
    DemoActionButton,
    DemoActions,
    DemoRangeControl,
} from "./DemoControls";

const BASE_HEIGHT = 120;
const FIXED_DURATION_MS = 600;
const HEIGHT_OPTIONS = [120, 30, 7.5] as const;
const SLOW_PLAYBACK_RATE = 0.5;

function getRemainingHeight(
    startHeight: number,
    timeMs: number,
    durationMs: number,
) {
    const progress = Math.min(timeMs / durationMs, 1);
    return startHeight * (1 - progress ** 2);
}

export default function DropHeightComparisonDemo() {
    const [height, setHeight] = useState<number>(BASE_HEIGHT);
    const [timeMs, setTimeMs] = useState(0);

    const frameRef = useRef<number | null>(null);

    const gravityDurationMs =
        FIXED_DURATION_MS * Math.sqrt(height / BASE_HEIGHT);

    const cssCode = `animation-duration: ${Math.round(gravityDurationMs)}ms;`;

    const fixedHeight = getRemainingHeight(height, timeMs, FIXED_DURATION_MS);
    const gravityHeight = getRemainingHeight(height, timeMs, gravityDurationMs);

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

    function playSlowly() {
        stopPlayback();
        setTimeMs(0);

        let startedAt: number | null = null;

        function tick(now: number) {
            startedAt ??= now;
            const elapsed = Math.round((now - startedAt) * SLOW_PLAYBACK_RATE);
            const nextTimeMs = Math.min(elapsed, FIXED_DURATION_MS);

            setTimeMs(nextTimeMs);

            if (nextTimeMs < FIXED_DURATION_MS) {
                frameRef.current = requestAnimationFrame(tick);
            } else {
                frameRef.current = null;
            }
        }

        frameRef.current = requestAnimationFrame(tick);
    }

    function selectHeight(nextHeight: number) {
        stopPlayback();

        setHeight(nextHeight);
        setTimeMs(0);
    }

    return (
        <ArticleDemo
            number={2}
            demoId={DEMO_IDS.dropHeightComparison}
            title="从不同高度落下"
            onReset={() => selectHeight(BASE_HEIGHT)}
            resetLabel="重置默认参数"
            code={cssCode}
            codeTitle="右侧小球 · 实时 CSS"
            codeLanguage="css"
            description="左侧始终用 600 ms 落地，右侧保持相同的重力加速度。"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton onClick={playSlowly}>慢放</DemoActionButton>
                        {HEIGHT_OPTIONS.map((option) => (
                            <DemoActionButton
                                key={option}
                                aria-pressed={height === option}
                                onClick={() => selectHeight(option)}
                            >
                                {option} px
                            </DemoActionButton>
                        ))}
                    </DemoActions>

                    <DemoRangeControl
                        title="下落时间"
                        unit=" ms"
                        rangeValue={timeMs}
                        min="0"
                        max={String(FIXED_DURATION_MS)}
                        step="1"
                        onRangeChange={(nextTimeMs) => {
                            stopPlayback();
                            setTimeMs(nextTimeMs);
                        }}
                    />
                </>
            }
        >
            <DemoComparison
                leftLabel="固定用时"
                rightLabel="随高度调整"
                labelPosition="top"
                left={<BallStage height={fixedHeight} />}
                right={
                    <BallStage
                        height={gravityHeight}
                        readout={timeMs >= gravityDurationMs ? `已落地 · ${Math.round(gravityDurationMs)} ms` : undefined}
                    />
                }
            />
        </ArticleDemo>
    );
}
