"use client";

import { useState, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import { DemoCheckbox } from "./DemoControls";

import styles from "./CombinedTransformDemo.module.css";
import { trackEvent } from "@/lib/analytics";
import { DEMO_IDS } from "./demo-analytics";

const DEMO_ID = DEMO_IDS.combinedTransform;
const DEFAULT_TRANSFORMS = {
    translate: true,
    rotate: true,
    scale: true,
}

type TransformKey = keyof typeof DEFAULT_TRANSFORMS;

const TRANSFORM_OPTIONS = [
    {
        key: "translate",
        label: "位移",
        value: "translateX(200px)",
        previewValue: "translateX(var(--travel-distance))"
    },
    {
        key: "rotate",
        label: "旋转",
        value: "rotate(180deg)",
    },
    {
        key: "scale",
        label: "缩放",
        value: "scale(1.5)"
    }
] as const;

export default function CombinedTransformDemo() {

    const [transforms, setTransforms] = useState(DEFAULT_TRANSFORMS);

    const activeTransforms = TRANSFORM_OPTIONS.filter((option) => transforms[option.key]);

    const transformValues = activeTransforms.map((option) => option.value);
    // 使用换行符和 8 个空格进行缩进，使生成的 CSS 代码更易阅读。
    const transformCode = transformValues.join("\n        ");

    const previewTransform = activeTransforms
    .map((option) =>
        "previewValue" in option
            ? option.previewValue
            : option.value
    )
    .join(" ") || "none";

    const animationStyle = {
        "--target-transform": previewTransform,
        "--start-offset": transforms.translate ? "calc(var(--travel-distance) / -2)" : "0px",
    } as CSSProperties;

    const cssCode = transformValues.length > 0
    ? `50% {
    transform:
        ${transformCode};
}`
    : `50% {
    transform: none;
}`;

    function handleTransformChange(
        key: TransformKey,
        checked: boolean,
    ) {
        setTransforms((prev) => ({
            ...prev,
            [key]: checked,
        }))

        trackEvent("parameterChange", `${DEMO_ID}_${key}_${checked ? "on" : "off"}`)
    }

    function handleReset() {
        setTransforms(DEFAULT_TRANSFORMS);
    }

    return (
        <ArticleDemo
            number={3}
            demoId={DEMO_ID}
            title="组合运动实验"
            description="开启或关闭不同的变换方式，观察元素运动效果的变化。演示中的位移距离经过缩短，以适应展示区域。"
            code={cssCode}
            onReset={handleReset}
            controls={
                <div className={styles.controls}>
                    {TRANSFORM_OPTIONS.map((option) => (
                        <DemoCheckbox
                            key={option.key}
                            label={option.label}
                            checked={transforms[option.key]}
                            onCheckedChange={(checked) =>
                                handleTransformChange(option.key, checked)
                            }
                        />
                    ))}
                </div>
            }
        >
            <div className={styles.stage}>
                <div
                    key={previewTransform}
                    className={styles.box}
                    style={animationStyle}
                    aria-hidden="true"
                >
                    ↑
                </div>
            </div>
        </ArticleDemo>
    )
}