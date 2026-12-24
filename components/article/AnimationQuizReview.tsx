"use client";

import { useAnimationQuiz } from "./AnimationQuizContext";
import { QUIZ_QUESTIONS, type QuizAnswer } from "./animation-quiz";
import styles from "./AnimationQuizReview.module.css";

function getAnswerFeedback(
    answer: QuizAnswer,
    expectedAnswer: QuizAnswer,
)  {
    if (answer === "不确定") {
        return "（待验证）";
    }

    if (answer === expectedAnswer) {
        return " ✓";
    }

    return "（看看另一种做法）";
}

export default function AnimationQuizReview() {
    const {recordedAnswers} = useAnimationQuiz();

    if (recordedAnswers === null) {
        return (
            <p className={styles.review}>
                还没做选择？可以先
                <a href="#animation-quiz">回到开篇</a>。
            </p>
        )
    }

    const reviewText = QUIZ_QUESTIONS.map((question, index) => {
        const answer = recordedAnswers[index];
        const feedback = getAnswerFeedback(answer, question.answer);

        return `${question.title} · ${answer}${feedback}`;
    }).join("，");

    return (
        <p className={styles.review}>你刚才的选择：{reviewText}。</p>
    )
}