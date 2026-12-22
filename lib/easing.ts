// 这里使用元组，可以明确限制元素数量和每个位置的类型
export type BezierCurve = readonly [
    x1: number,
    y1: number,
    x2: number,
    y2: number,
]

// 定义预设缓动函数
export const EASING_PRESETS = {
    linear: [0, 0, 1, 1],
    ease: [0.25, 0.1, 0.25, 1],
    "ease-in": [0.42, 0, 1, 1],
    "ease-out": [0, 0, 0.58, 1],
    "ease-in-out": [0.42, 0, 0.58, 1],
} as const satisfies Record<string, BezierCurve>;

// 定义缓动函数名称类型
export type EasingName = keyof typeof EASING_PRESETS;

export const EASING_NAMES = Object.keys(EASING_PRESETS) as EasingName[]

// 实现单个坐标的计算函数
function cubicBezierCoordinate(
    t: number,
    p1: number,
    p2: number,
): number {
    const remaining = 1 - t;

    // 三次贝塞尔曲线的数学公式： \[B(t)=3(1-t)^2tP_1+3(1-t)t^2P_2+t^3\]
    // remaining ** 2 表示平方 ； t ** 3 表示立方
    return (
        3 * remaining ** 2 * t * p1 + 
        3 * remaining * t ** 2 * p2 +
        t ** 3
    );
}

// 使用二分查找反求曲线参数
export function getEasingProgress(
    timeProgress: number,
    curve: BezierCurve,
): number {
    const [x1, y1, x2, y2] = curve;

    // 处理时间进度的两个端点
    if (timeProgress <= 0) return 0;
    if (timeProgress >= 1) return 1;

    // 二分查找的初始范围
    let low = 0;
    let high = 1;

    // 经过 30 次计算，参数 t 的搜索范围已经非常小，足以满足我们当前实验的显示精度
    // 使用固定次数还可以避免因为浮点数无法精确相等而陷入死循环
    for (let i=0; i<30; i++) {
        const t = (low + high) / 2;

        const x = cubicBezierCoordinate(t, x1, x2);

        if (x < timeProgress) {
            low = t;
        } else {
            high = t;
        }
    }
    
    // 得到最终的曲线参数
    const t = (low + high) / 2;

    // 根据曲线参数计算实际运动进度
    return cubicBezierCoordinate(t, y1, y2);
}

export const BEZIER_LIMITS = {
    x: {
        min: 0,
        max: 1,
    },
    y: {
        min: -0.5,
        max: 2,
    },
    step: 0.01,
    precision: 2,
} as const;

// 预设自动识别函数
export function getEasingName(
    curve: BezierCurve
): EasingName | "custom" {
    // 查找第一个符合条件的元素
    const matchedName = EASING_NAMES.find((name) => {
        const preset = EASING_PRESETS[name];

        return preset.every((value, index) => {
            return value === curve[index];
        })
    })

    return matchedName ?? "custom";
}

// 实现 CSS 格式化函数
export function formatCubicBezier(curve: BezierCurve): string {
    return `cubic-bezier(${curve.join(", ")})`;
}

// 计算曲线可能达到的最小值和最大值
export function getBezierProgressRange(curve: BezierCurve) {
    const [, y1, , y2] = curve;
    let min = 0;
    let max = 1;

    const samples = 100;

    for (let i=0; i<samples; i++) {
        const t = i / samples;
        const y = cubicBezierCoordinate(t, y1, y2);
        min = Math.min(min, y);
        max = Math.max(max, y);
    }

    return {min, max};
}