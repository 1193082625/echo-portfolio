export const QUIZ_OPTIONS = [
    "不确定",
    "transition",
    "animation",
] as const;

// (typeof QUIZ_OPTIONS)[number] 的作用是从数组中提取所有元素的类型，相当于手动写：type QuizAnswer = "不确定" | "transition" | "animation";
export type QuizAnswer = (typeof QUIZ_OPTIONS)[number];

export const QUIZ_QUESTIONS = [
    {
        id: "hover",
        title: "卡片悬停",
        description: "移入时上移 6px，阴影加深，移出时恢复。",
        answer: "transition",
    },
    {
        id: "shake",
        title: "表单抖动",
        description: "提交错误的验证码，输入框左右抖动三次。",
        answer: "animation",
    },
    {
        id: "loading",
        title: "循环加载",
        description: "请求期间，三个小球依次跳动。",
        answer: "animation",
    },
] as const; // 加上 as const 之后，推断出来的类型会保留每一个具体的字符串值，并且具有只读属性