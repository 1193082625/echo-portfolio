"use client";

import { useState } from "react";
import { PULL_REFRESH_TIMING, REQUEST_SCENARIOS, type RequestOption } from "./pull-refresh-timing";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import styles from "./PullRefreshTimelineDemo.module.css";

const REQUEST_PRESETS = [
    { label: "快速", option: "快速 · 450 ms" },
    { label: "正常", option: "正常 · 1.1 s" },
    { label: "慢速", option: "慢速 · 2.6 s" },
] as const satisfies readonly { label: string; option: RequestOption }[];

export default function PullRefreshTimelineDemo() {
    const [requestMs, setRequestMs] = useState<number>(
        REQUEST_SCENARIOS["正常 · 1.1 s"].durationMs,
    );

    const {
        bridgeRetractMs,
        listSettleMs,
        resultHoldMs,
        listCloseMs,
    } = PULL_REFRESH_TIMING;

    const resultEnd = requestMs + resultHoldMs;
    const totalMs = resultEnd + listCloseMs;

    const phases = [
        { label: "液滴收缩", start: 0, end: bridgeRetractMs },
        { label: "列表回位", start: 0, end: listSettleMs },
        { label: "请求与加载图标", start: 0, end: requestMs },
        { label: "结果反馈", start: requestMs, end: resultEnd },
        { label: "列表收起", start: resultEnd, end: totalMs },
    ];

    return (
        <ArticleDemo
            number={5}
            demoId={DEMO_IDS.pullRefreshTimeline}
            title="松手后的动画时间轴"
            controls={
                <>
                    <DemoActions>
                        {REQUEST_PRESETS.map(({ label, option }) => {
                            const durationMs = REQUEST_SCENARIOS[option].durationMs;

                            return (
                                <DemoActionButton
                                    key={option}
                                    aria-pressed={requestMs === durationMs}
                                    onClick={() => setRequestMs(durationMs)}
                                >
                                    {label}
                                </DemoActionButton>
                            );
                        })}
                    </DemoActions>

                    <DemoRangeControl
                        title="请求耗时"
                        unit=" ms"
                        rangeValue={requestMs}
                        min="400"
                        max="2600"
                        step="10"
                        onRangeChange={setRequestMs}
                    />
                </>
            }
        >
            <div className={styles.axis}>
                <span>0 ms</span>
                <span>{totalMs} ms</span>
            </div>

            <ul className={styles.phases}>
                {phases.map(({ label, start, end }) => (
                    <li key={label}>
                        <div className={styles.phaseLabel}>
                            <span>{label}</span>
                            <span>{start}–{end} ms</span>
                        </div>
                        <div className={styles.track} aria-hidden="true">
                            <span
                                className={styles.bar}
                                style={{
                                    left: `${(start / totalMs) * 100}%`,
                                    width: `${((end - start) / totalMs) * 100}%`,
                                }}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </ArticleDemo>
    );

}
