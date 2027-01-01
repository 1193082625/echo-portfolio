"use client";

import { useId, useState } from "react";
import ArticleDemo from "./ArticleDemo";
import CollapsibleContent from "./CollapsibleContent";
import DemoComparison from "./DemoComparison";
import { DemoActionButton, DemoActions, DemoRangeControl } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import styles from "./CollapsePerformanceDemo.module.css";

export default function CollapsePerformanceDemo() {
    const id = useId();
    const [expanded, setExpanded] = useState(true);
    const [duration, setDuration] = useState(500);

    function panel(method: "grid" | "scaleY") {
        return (
            <div className={styles.panel}>
                <CollapsibleContent
                    id={`${id}-${method}`}
                    method={method}
                    expanded={expanded}
                    durationMs={duration}
                >
                    <div className={styles.content}>
                        <strong>展开内容</strong>
                        <span>观察下方横线的位置</span>
                    </div>
                </CollapsibleContent>
                <div className={styles.following}>下方内容</div>
            </div>
        );
    }

    return (
        <ArticleDemo
            number={4}
            demoId={DEMO_IDS.collapsePerformance}
            title="grid-template-rows 与 scaleY 折叠对比"
            description="同时收起两块内容，观察哪一侧的横线会跟着上移。"
            controls={
                <>
                    <DemoActions>
                        <DemoActionButton
                            aria-expanded={expanded}
                            aria-controls={`${id}-grid ${id}-scaleY`}
                            onClick={() => setExpanded(prev => !prev)}
                        >
                            {expanded ? "收起内容" : "展开内容"}
                        </DemoActionButton>
                    </DemoActions>
                    <DemoRangeControl title="过渡时长" unit="ms" rangeValue={duration}
                        min="0" max="1500" step="50" onRangeChange={setDuration} />
                </>
            }
            footer={<span>网格行收起后会释放空间，scaleY 缩放后仍然占据原来的高度。</span>}
        >
            <DemoComparison
                labelPosition="top"
                alignLabels
                leftLabel="grid-template-rows"
                rightLabel="scaleY"
                left={panel("grid")}
                right={panel("scaleY")}
            />
        </ArticleDemo>
    );
}
