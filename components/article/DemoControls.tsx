"use client";

import { EASING_NAMES, type EasingName } from "@/lib/easing";
import controlStyles from "./DemoControls.module.css";
import { useId, type ComponentProps, type ReactNode } from "react";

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
    const inputId = useId();

    const displayValue = precision !== undefined ? rangeValue.toFixed(precision) : rangeValue;

    return (
        <div
            className={controlStyles.control}
            data-tone={tone}
        >
            <span>
                <label htmlFor={inputId}>
                    {title}
                </label>

                <output htmlFor={inputId}>
                    {output ?? (
                        <>
                            {displayValue}
                            {unit}
                        </>
                    )}
                </output>
            </span>

            <input
                id={inputId}
                type="range"
                min={min}
                max={max}
                step={step}
                value={rangeValue}
                onChange={(event) =>
                    onRangeChange(Number(event.target.value))
                }
            />
        </div>
    );
}

export function DemoCheckbox({
    label,
    checked,
    onCheckedChange,
}: {
    label: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}) {
    return (
        <label className={controlStyles.checkbox}>
            <input type="checkbox" checked={checked} onChange={(event) => onCheckedChange(event.currentTarget.checked)} />
            <span>{label}</span>
        </label>
    )
}

// T extends string 这里的 extends 表示约束，要求传入的类型必须属于字符串类型
export function DemoSelect<T extends string>({
    title,
    value,
    options,
    onValueChange,
}: {
    title: string;
    value: T;
    options: readonly T[];
    onValueChange: (value: T) => void;
}) {
    return (
        <label className={controlStyles.selectControl}>
            <span>{title}</span>

            <select
                value={value}
                onChange={(event) => {
                    const selected = options.find((option) => option === event.target.value);

                    if (selected !== undefined) {
                        onValueChange(selected);
                    }
                }}
            >
                {options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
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
    type="button",
    ...props
}: Omit<ComponentProps<"button">, "className">) {
    return (
        <button {...props} type={type} className={controlStyles.action}>{children}</button>
    )
}

export function DemoThemeButton({
    isLight,
    onToggle,
}: {
    isLight: boolean;
    onToggle: () => void;
}) {
    return (
        <DemoActionButton aria-pressed={isLight} onClick={onToggle}>主题切换</DemoActionButton>
    )
}

export function DemoActions({
    children
}: {
    children: ReactNode
}) {
    return (
        <div className={controlStyles.actions}>
            {children}
        </div>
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
            <DemoRangeControl
                title="过渡时长"
                unit="ms"
                rangeValue={durationMs}
                min="0"
                max="600"
                step="10"
                onRangeChange={onDurationChange}
            />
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