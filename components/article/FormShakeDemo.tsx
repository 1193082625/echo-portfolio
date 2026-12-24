"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import { useReplayAnimation } from "@/hooks/useReplayAnimation";
import ArticleDemo from "./ArticleDemo";
import { DemoActionButton } from "./DemoControls";
import { DEMO_IDS } from "./demo-analytics";
import { FORM_SHAKE_CSS } from "./animation-mechanism-examples";

import styles from "./FormShakeDemo.module.css";

const CORRECT_CODE = "1234";

type ValidationStatus = "idle" | "error" | "success";

export default function FormShakeDemo() {
    const [code, setCode] = useState("");

    const [status, setStatus] = useState<ValidationStatus>("idle");

    const inputRef = useRef<HTMLInputElement>(null);

    const {active, play, reset} = useReplayAnimation();

    // 为每一个组件实例生成独立 ID，并支持服务端渲染与客户端水合的一致性
    const messageId = useId();

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        // 原生表单提交可能触发页面导航或刷新，所以在这里阻止浏览器默认提交行为，让 React 执行本地验证和动画逻辑
        event.preventDefault();

        if (code === CORRECT_CODE) {
            setStatus("success");
            reset();
            return;
        }

        setStatus("error");
        play();
    }

    function handleChange(value: string) {
        setCode(value);
        setStatus("idle");
        reset();
    }

    function handleReset() {
        handleChange("");
        inputRef.current?.focus();
    }

    const message = {
        idle: `测试用正确值为 ${CORRECT_CODE}`,
        error: "验证码有误，请重新输入",
        success: "验证通过"
    }[status];

    return (
        <ArticleDemo
            number={9}
            demoId={DEMO_IDS.formShake}
            title="验证码错误抖动"
            description="提交错误验证码，再输入 1234 试试。连续提交也能重新触发。"
            code={FORM_SHAKE_CSS}
            codeTitle="错误抖动关键帧"
            onReset={handleReset}
            resetLabel="清空输入"
        >
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    {/* inputMode="numeric" 提示移动设备优先展示数字键盘 */}
                    <input
                        ref={inputRef}
                        className={[styles.input, active && styles.shake].filter(Boolean).join(" ")}
                        type="text"
                        inputMode="numeric"
                        placeholder="输入验证码"
                        aria-label="验证码"
                        aria-invalid={status === "error"}
                        aria-describedby={messageId}
                        value={code}
                        onChange={(event) => handleChange(event.target.value)}
                    />

                    <DemoActionButton type="submit">提交</DemoActionButton>
                </div>

                <span id={messageId} className={styles.message} data-status={status} role="status">{message}</span>
            </form>
        </ArticleDemo>
    )
}