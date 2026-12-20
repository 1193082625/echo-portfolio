"use client";

import controlStyles from "./DemoControls.module.css";

type DemoControlsProps = {
    durationMs: number;
    easing: string;
    onDurationChange: (value: number) => void;
    onEasingChange: (value: string) => void;
}

export function DemoResetButton({onReset}: {onReset: () => void}) {
    return (
        <button type="button" className={controlStyles.reset} onClick={onReset}>恢复默认参数</button>
    )
}

export function DemoRangeControl({
    title,
    unit,
    rangeValue,
    min,
    max,
    step,
    onRangeChange
}: {
    title: string;
    unit?: string;
    rangeValue: number;
    min: string;
    max: string;
    step: string;
    onRangeChange: (value: number) => void
}) {
    return (
        <label className={controlStyles.control}>
          <span> {title} <output>{rangeValue}{unit ? unit : null}</output></span>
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