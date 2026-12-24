"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { QuizAnswer } from "./animation-quiz";

// 定义共享数据的类型
interface AnimationQuizContextValue {
    recordedAnswers: QuizAnswer[] | null; // 获取已经记录的答案
    recordAnswers: (answers: QuizAnswer[]) => void; // 记录新的答案
    clearAnswers: () => void;
}

// 创建上下文
const AnimationQuizContext = createContext<AnimationQuizContextValue | null>(null);

// 创建 Provider
export function AnimationQuizProvider({
    children,
}: {
    children: ReactNode
}) {
    const [recordedAnswers, setRecordedAnswers] = useState<QuizAnswer[] | null>(null);

    function recordAnswers(answers: QuizAnswer[]) {
        setRecordedAnswers([...answers]);
    }

    function clearAnswers() {
        setRecordedAnswers(null);
    }

    return (
        <AnimationQuizContext.Provider
            value={{
                recordedAnswers,
                recordAnswers,
                clearAnswers,
            }}
        >
            {children}
        </AnimationQuizContext.Provider>
    );
}

// 封装自定义 Hook
export function useAnimationQuiz() {
    // 负责读取距离当前组件最近的对应 Provider 提供的数据
    const context = useContext(AnimationQuizContext);

    if (context === null) {
        throw new Error("useAnimationQuiz 必须在 AnimationQuizProvider 内部使用");
    }

    return context;
}