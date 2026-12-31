"use client";

import { useEffect, useRef, useState, type PointerEvent, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./LiquidPullRefreshDemo.module.css";
import { DemoActionButton, DemoActions, DemoCheckbox, DemoSelect } from "./DemoControls";
import { PULL_REFRESH_TIMING, REQUEST_OPTIONS, REQUEST_SCENARIOS, type RequestOption } from "./pull-refresh-timing";

const REFRESH_THRESHOLD = 96;
const MAX_PULL = 144;

const ARTICLES = [
    { number: "05", title: "让元素在三维空间里运动" },
    { number: "04", title: "平移、旋转与缩放" },
    { number: "03", title: "如何选择动画的实现方式？" },
    { number: "02", title: "时间与缓动函数" },
];

function getBridgePath(pull: number) {
    if (pull < 24) {
        return `M 0 0 H 160 Q 80 ${pull * 1.55} 0 0 Z`;
    }

    const dropY = pull - 23;
    const neckHalfWidth = 18 - 14 * Math.min(1, pull / REFRESH_THRESHOLD);
    const neckTop = Math.min(32, dropY * 0.6);
    const neckBottom = Math.max(0, dropY - 17);
    const right = 80 + neckHalfWidth;
    const left = 80 - neckHalfWidth;

    return [
        "M 0 0 H 160",
        `C 106 1 ${right} ${neckTop * 0.25} ${right} ${neckTop}`,
        `C ${right} ${neckBottom} 98 ${dropY - 15} 98 ${dropY}`,
        `A 18 18 0 0 1 62 ${dropY}`,
        `C 62 ${dropY - 15} ${left} ${neckBottom} ${left} ${neckTop}`,
        `C ${left} ${neckTop * 0.25} 54 1 0 0 Z`,
    ].join(" ");
}

export default function LiquidPullRefreshDemo() {
    const [pull, setPull] = useState(0);
    const [articles, setArticles] = useState(ARTICLES);
    const [isDragging, setIsDragging] = useState(false);
    const [hasResistance, setHasResistance] = useState(true);
    const [hasLiquidConnection, setHasLiquidConnection] = useState(true);
    const [requestOption, setRequestOption] = useState<RequestOption>("正常 · 1.1 s");

    const [refreshStatus, setRefreshStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [releasedBridgePull, setReleasedBridgePull] = useState<number | null>(null);

    const bridgePull = releasedBridgePull ?? pull;
    const isBridgeRetracting = releasedBridgePull !== null;
    const isLoading = refreshStatus === "loading";
    const hasResult = refreshStatus === "success" || refreshStatus === "error";

    const refreshTimerRef = useRef<number | null>(null);
    const dragRef = useRef<{ pointerId: number; startY: number } | null>(null);
    const simulationFrameRef = useRef<number | null>(null);

    const pullValue = `${Number(pull.toFixed(2))}px`;
    const pullStyle: CSSProperties & {
        "--pull": string;
        "--bridge-retract-ms": string;
        "--list-settle-ms": string;
        "--list-close-ms": string;
    } = {
        "--pull": pullValue,
        "--bridge-retract-ms": `${PULL_REFRESH_TIMING.bridgeRetractMs}ms`,
        "--list-settle-ms": `${PULL_REFRESH_TIMING.listSettleMs}ms`,
        "--list-close-ms": `${PULL_REFRESH_TIMING.listCloseMs}ms`
    };

    const cssCode = [
        `--pull: ${pullValue};`,
        "transform: translateY(var(--pull));",
    ].join("\n");

    const refreshMessages = {
        idle: "按住列表向下拖动",
        loading: "刷新中…",
        success: "刷新成功",
        error: "刷新失败，可再次下拉",
    };

    const status = isDragging
        ? (pull >= REFRESH_THRESHOLD ? "松手刷新" : "继续向下拖动")
        : refreshMessages[refreshStatus];

    useEffect(() => {
        return () => {
            if (refreshTimerRef.current !== null) {
                window.clearTimeout(refreshTimerRef.current);
            }

            if (simulationFrameRef.current !== null) {
                window.cancelAnimationFrame(simulationFrameRef.current);
            }
        };
    }, []);


    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (simulationFrameRef.current !== null || refreshTimerRef.current !== null || dragRef.current || event.button !== 0) return;

        setReleasedBridgePull(null);

        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
            pointerId: event.pointerId,
            startY: event.clientY,
        };
        setRefreshStatus("idle");
        setIsDragging(true);
    }

    function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        setPull(getPull(event.clientY - drag.startY));
    }

    function startRefresh() {
        if (refreshTimerRef.current !== null) return;

        const { durationMs, succeeds } = REQUEST_SCENARIOS[requestOption];
        const { resultHoldMs, listCloseMs } = PULL_REFRESH_TIMING;

        setRefreshStatus("loading");
        setPull(68);

        refreshTimerRef.current = window.setTimeout(() => {
            setRefreshStatus(succeeds ? "success" : "error");
            if (succeeds) {
                setArticles((current) => [...current.slice(-1), ...current.slice(0, -1)]);
            }

            refreshTimerRef.current = window.setTimeout(() => {
                setPull(0);

                refreshTimerRef.current = window.setTimeout(() => {
                    refreshTimerRef.current = null;
                }, listCloseMs);
            }, resultHoldMs);
        }, durationMs);
    }

    function resetDemo() {
        if (refreshTimerRef.current !== null) {
            window.clearTimeout(refreshTimerRef.current);
            refreshTimerRef.current = null;
        }
        if (simulationFrameRef.current !== null) {
            window.cancelAnimationFrame(simulationFrameRef.current);
            simulationFrameRef.current = null;
        }

        dragRef.current = null;
        setPull(0);
        setIsDragging(false);
        setReleasedBridgePull(null);
        setRefreshStatus("idle");
        setHasResistance(true);
        setHasLiquidConnection(true);
        setRequestOption("正常 · 1.1 s");
        setArticles(ARTICLES);
    }

    function releasePull(releasedPull: number, released: boolean) {
        setReleasedBridgePull(releasedPull);
        setIsDragging(false);

        if (released && releasedPull >= REFRESH_THRESHOLD) {
            startRefresh();
            return;
        }

        setPull(0);
    }

    function finishDrag(
        event: PointerEvent<HTMLDivElement>,
        released: boolean,
    ) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        const releasedPull = getPull(event.clientY - drag.startY);

        dragRef.current = null;
        releasePull(releasedPull, released);
    }

    function getPull(rawDistance: number) {
        const distance = Math.max(0, rawDistance);
        const resistanceStart = 48;
        const resistedDistance =
            Math.min(distance, resistanceStart) +
            Math.max(0, distance - resistanceStart) * 0.55;

        return Math.min(MAX_PULL, hasResistance ? resistedDistance : distance);
    }

    function simulatePull(retract: boolean) {
        if (
            dragRef.current ||
            simulationFrameRef.current !== null ||
            refreshTimerRef.current !== null
        ) return;

        const peakPull = 120;
        const finalPull = retract ? 64 : peakPull;
        const pullDuration = 560;
        const holdDuration = 180;
        const retractDuration = retract ? 280 : 0;
        const retractStart = pullDuration + holdDuration;
        const endTime = retractStart + retractDuration;

        setRefreshStatus("idle");
        setReleasedBridgePull(null);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            releasePull(finalPull, true);
            return;
        }

        setPull(0);
        setIsDragging(true);

        const startedAt = performance.now();

        function tick(now: number) {
            const elapsed = now - startedAt;

            if (elapsed >= endTime) {
                simulationFrameRef.current = null;
                releasePull(finalPull, true);
                return;
            }

            if (elapsed < pullDuration) {
                setPull(peakPull * (elapsed / pullDuration));
            } else if (retract && elapsed >= retractStart) {
                const progress = (elapsed - retractStart) / retractDuration;
                setPull(peakPull + (finalPull - peakPull) * progress);
            } else {
                setPull(peakPull);
            }

            simulationFrameRef.current = requestAnimationFrame(tick);
        }

        simulationFrameRef.current = requestAnimationFrame(tick);
    }

    return (
        <ArticleDemo
            number={4}
            demoId={DEMO_IDS.liquidPullRefresh}
            title="液态下拉刷新"
            onReset={resetDemo}
            resetLabel="重置默认参数"
            code={cssCode}
            codeTitle="实时 CSS"
            codeLanguage="css"
            controls={
                <div className={styles.controlStack}>
                    <DemoActions>
                        <DemoActionButton onClick={() => simulatePull(false)}>
                            模拟下拉
                        </DemoActionButton>
                        <DemoActionButton onClick={() => simulatePull(true)}>
                            越过后撤回
                        </DemoActionButton>
                    </DemoActions>

                    <DemoActions>
                        <DemoCheckbox
                            label="液滴连接"
                            checked={hasLiquidConnection}
                            onCheckedChange={setHasLiquidConnection}
                        />
                        <DemoCheckbox
                            label="下拉阻力"
                            checked={hasResistance}
                            onCheckedChange={setHasResistance}
                        />
                    </DemoActions>

                    <DemoSelect
                        title="模拟请求"
                        options={REQUEST_OPTIONS}
                        value={requestOption}
                        onValueChange={setRequestOption}
                    />
                </div>
            }
        >
            <div className={styles.demo}>
                <div className={styles.preview}>
                    <header className={styles.header}>
                        <strong>前端美学派</strong>
                        <span>文章列表</span>
                    </header>

                    <div
                        data-dragging={isDragging}
                        data-closing={hasResult && pull === 0}
                        style={pullStyle}
                        className={styles.viewport}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={(event) => finishDrag(event, true)}
                        onPointerCancel={(event) => finishDrag(event, false)}
                        onLostPointerCapture={(event) => finishDrag(event, false)}
                    >
                        {hasLiquidConnection && bridgePull > 0 && (
                            <svg
                                className={styles.bridge}
                                viewBox="0 0 160 150"
                                data-retracting={isBridgeRetracting}
                                aria-hidden="true"
                            >
                                <path d={getBridgePath(bridgePull)} />
                            </svg>
                        )}

                        <div
                            className={styles.drop}
                            aria-hidden="true"
                        >
                            {isLoading ? (
                                <span className={styles.spinner} />
                            ) : hasResult ? (
                                <span>{refreshStatus === "success" ? "✓" : "!"}</span>
                            ) : (
                                <span
                                    className={styles.dropArrow}
                                    data-armed={pull >= REFRESH_THRESHOLD}
                                >
                                    ↓
                                </span>
                            )}
                        </div>

                        <ol
                            className={styles.list}
                        >
                            {articles.map(({ number, title }) => (
                                <li key={number}>
                                    <span className={styles.number}>{number}</span>
                                    {title}
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                <div className={styles.status}>
                    <span role="status">{status}</span>
                    <span>{Math.floor(pull)} / {REFRESH_THRESHOLD} px</span>
                </div>
            </div>
        </ArticleDemo>
    );
}
