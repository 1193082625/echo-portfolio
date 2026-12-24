"use client";

import { useState } from "react";
import ArticleDemo from "./ArticleDemo";
import { QUIZ_OPTIONS, QUIZ_QUESTIONS, type QuizAnswer } from "./animation-quiz";
import { DEMO_IDS } from "./demo-analytics";

import styles from "./AnimationQuizDemo.module.css";
import controlStyles from "./DemoControls.module.css";

import { DemoActionButton } from "./DemoControls";
import { useAnimationQuiz } from "./AnimationQuizContext";

function createInitialAnswers(): QuizAnswer[] {
    return QUIZ_QUESTIONS.map(() => "不确定");
}

export default function AnimationQuizDemo() {
    // 如果直接使用 useState(QUIZ_QUESTIONS.map(() => "不确定")); 组件每次重新渲染都会执行 map
    // 使用数组管理答案
    const [answers, setAnswers] = useState<QuizAnswer[]>(
        // React的惰性初始化，只在初始化状态时调用这个函数。
        createInitialAnswers
    )

    const {recordedAnswers, recordAnswers, clearAnswers} = useAnimationQuiz();

    // 单独修改数组中的某一项
    function handleAnswerChange(index: number, value: QuizAnswer) {
        setAnswers((prev) => prev.map((answer, i) => i === index ? value : answer))
    }

    function handleRecord() {
        recordAnswers(answers);
    }

    function handleReset() {
        setAnswers(createInitialAnswers());
        clearAnswers();
    }

    // 判断答案是否发生变化
    const isRecorded = recordedAnswers !== null && answers.every((answer, index) => answer === recordedAnswers[index]);

    return (
        <ArticleDemo
        number={1}
        demoId={DEMO_IDS.animationQuiz}
        title="你会选择哪种动画实现方式？"
        onReset={handleReset}
        resetLabel="重新选择"
        controls={
            <div className={styles.actions}>
                <DemoActionButton onClick={handleRecord} disabled={isRecorded}>{isRecorded ? "已记录" : "记录选择"}</DemoActionButton>
                <span className={styles.message} aria-live="polite">
                    {isRecorded ? "已记录本次选择。第 06 节可对照你的答案。" : ""}
                </span>
            </div>
        }>
            {QUIZ_QUESTIONS.map((question, index) => (
                <label key={question.id} id={index === 0 ? "animation-quiz" : undefined} className={`${controlStyles.selectControl} ${styles.row}`}>
                    <span className={styles.question}>
                        <strong>{question.title}</strong>
                        <small>{question.description}</small>
                    </span>

                    <select
                        value={answers[index]}
                        onChange={(event) => {
                            // 浏览器中返回的event.target.value 是 string，而函数要求传入 QuizAnswer，所以通过 find 从合法选项中查找对应值
                            const value = QUIZ_OPTIONS.find((option) => option === event.target.value);

                            if (value) {
                                handleAnswerChange(index, value);
                            }
                        }}
                    >
                        {QUIZ_OPTIONS.map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </label>
            ))}
        </ArticleDemo>
    )
}