"use client";

import { EASING_NAMES, type EasingName } from "@/lib/easing";
import controlStyles from "./DemoControls.module.css";
import { ComponentProps, ReactNode } from "react";

type DemoControlsProps = {
    durationMs: number;
    easing: string;
    onDurationChange: (value: number) => void;
    onEasingChange: (value: string) => void;
}

export function DemoResetButton({
    onReset,
    label = "恢复默认参数"
}: {
    onReset: () => void;
    label?: string;
}) {
    return (
        <button type="button" className={controlStyles.reset} onClick={onReset}>{label}</button>
    )
}

export function DemoRangeControl({
    title,
    unit,
    rangeValue,
    min,
    max,
    step,
    precision,
    tone,
    output,
    onRangeChange
}: {
    title: string;
    unit?: string;
    rangeValue: number;
    min: string;
    max: string;
    step: string;
    precision?: number;
    tone?: "blue" | "orange";
    output?: ReactNode;
    onRangeChange: (value: number) => void
}) {
    const displayValue = precision !== undefined ? rangeValue.toFixed(precision) : rangeValue;

    return (
        <label className={controlStyles.control} data-tone={tone}>
            <span>
                {title}
                <output>{ output ?? <>{displayValue}{unit}</> }</output>
            </span>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={rangeValue}
            onChange={(event) => onRangeChange(Number(event.target.value))}
          />
        </label>
    )
}

export function DemoEasingSelect({
    title,
    value,
    onEasingChange,
}: {
    title: string;
    value: EasingName | "custom";
    onEasingChange: (value: EasingName) => void;
}) {
    return (
        <label className={controlStyles.selectControl}>
            <span>{title}</span>

            <select value={value} onChange={(event) => {
                const selected = event.target.value;

                const name = EASING_NAMES.find((item) => item === selected);
                if(name) {
                    onEasingChange(name);
                }
            }}>
                {value === "custom" && (
                    <option value="custom" disabled>自定义</option>
                )}

                {EASING_NAMES.map((name) => (
                    <option key={name} value={name}>{name}</option>
                ))}
            </select>
        </label>
    )
}

// ComponentProps<"button"> 可以复用原生按钮的属性类型, 包括：onClick、disabled、aria-expanded、aria-controls、aria-label
// Omit 则排除了由公共组件统一管理的 type 和 className
export function DemoActionButton({
    children,
    ...props
}: Omit<ComponentProps<"button">, "className" | "type">) {
    return (
        <button {...props} type="button" className={controlStyles.action}>{children}</button>
    )
}

export default function DemoControls({
    durationMs,
    easing,
    onDurationChange,
    onEasingChange,
}: DemoControlsProps) {
    const easingOptions = ["linear", "ease-out", "ease-in-out"];

    return (
        <>
            <label className={controlStyles.control}>
                <span>过渡时长 <output>{durationMs}ms</output></span>
                <input type="range" min={0} max={600} step={10} value={durationMs} onChange={(event) => onDurationChange(Number(event.target.value))} />
            </label>
            <div className={controlStyles.easing}>
                <span>缓动函数</span>
                <div>
                    {easingOptions.map((item) => (
                        <button
                            key={item}
                            type="button"
                            className={easing === item ? controlStyles.easingActive : ""}
                            onClick={() => onEasingChange(item)}
                            aria-pressed={easing === item}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>
        </>
    )
}