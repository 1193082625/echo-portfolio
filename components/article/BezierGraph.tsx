/**
 * 专门负责 SVG 图形
 * - 坐标轴
 * - 网格
 * - 贝塞尔曲线
 * - 控制点
 * - 拖拽
 * - 进度辅助线
 */

 "use client";

 import { type PointerEvent, useRef } from "react";
 import {BEZIER_LIMITS, getEasingProgress, type BezierCurve} from "@/lib/easing";
 import styles from "./BezierGraph.module.css";

 interface BezierGraphProps {
    curve: BezierCurve; // 当前贝塞尔曲线参数
    timeProgress?: number; // 当前时间进度，用于显示曲线上的运动点
    onCurveChange?: (curve: BezierCurve) => void; // 用户拖拽控制点后通知父组件
 }

 /**
  * 记录偏移量为 鼠标按下位置 - 圆心
  * 如果直接将鼠标位置赋值给圆心，开始拖动时圆形就会突然跳动
  */
 interface DragState {
    name: "P1" | "P2"; // 当前拖动的是哪个控制点
    pointerId: number; // 当前操作的指针ID
    offsetX: number; // 指针与控制点圆心的水平偏移
    offsetY: number; // 指针与控制点圆心的垂直偏移
 }

 const VIEWBOX_WIDTH = 600;
 const VIEWBOX_HEIGHT = 600;

 const PADDING = {
    top: 40,
    right: 60,
    bottom: 80,
    left: 80,
} as const;

const GRAPH_WIDTH = VIEWBOX_WIDTH - PADDING.left - PADDING.right;

const GRAPH_HEIGHT = VIEWBOX_HEIGHT - PADDING.top - PADDING.bottom;

const {
    x: {min: MIN_X, max: MAX_X},
    y: {min: MIN_Y, max: MAX_Y},
    precision: PRECISION,
} = BEZIER_LIMITS

const X_TICKS = [0, 0.25, 0.5, 0.75, 1];
const Y_TICKS = [-0.5, 0, 0.5, 1, 1.5, 2];

function toSvgX(x: number): number {
    return PADDING.left + x * GRAPH_WIDTH;
}

function toSvgY(y: number): number {
    // MAX_Y - MIN_Y  计算坐标范围
    // MAX_Y - y 反转 Y 轴方向
    // (MAX_Y - y) / (MAX_Y - MIN_Y) 转换为绘图区域中的比例
    return PADDING.top + ((MAX_Y - y) / (MAX_Y - MIN_Y)) * GRAPH_HEIGHT;
}

function fromSvgX(x: number): number {
    return (x - PADDING.left) / GRAPH_WIDTH;
}

function fromSvgY(y: number): number {
    return (MAX_Y - ((y - PADDING.top) / GRAPH_HEIGHT) * (MAX_Y - MIN_Y));
}

function clamp(
    value: number,
    min: number,
    max: number,
): number {
    return Math.min(max, Math.max(min, value));
}

function getSvgPoint(
    svg: SVGSVGElement,
    clientX: number,
    clientY: number,
) {
    // CTM 是 Current Transformation Matrix 的缩写，即当前变换矩阵。
    // 它可以描述 SVG 坐标到浏览器视口坐标之间的转换关系。
    const matrix = svg.getScreenCTM();

    if (!matrix) return null;

    // 用于表示空间中的一个点
    const point = new DOMPoint(clientX, clientY);

    // matrixTransform 表示使用 逆变换矩阵 将当前坐标转换到 SVG 坐标系中
    // svg.getScreenCTM()?.inverse(); 逆向转换，这个方法能够处理 SVG 的缩放、位置和坐标变换，无需手动计算显示比例
    return point.matrixTransform(matrix.inverse());
}

export default function BezierGraph({
    curve,
    timeProgress,
    onCurveChange,
}: BezierGraphProps) {
    const [x1, y1, x2, y2] = curve;

    const dragRef = useRef<DragState | null>(null);

    const p0 = {
        x: toSvgX(0),
        y: toSvgY(0),
    }

    const p1 = {
        x: toSvgX(x1),
        y: toSvgY(y1),
    }

    const p2 = {
        x: toSvgX(x2),
        y: toSvgY(y2)
    }

    const p3 = {
        x: toSvgX(1),
        y: toSvgY(1),
    }

    /**
     * M: 移动画笔； L：绘制直线； H：绘制水平线； V：绘制垂直线； Q： 绘制二次贝塞尔曲线； C：绘制三次贝塞尔曲线； A：绘制椭圆弧； Z：绘制闭合路径
     */
    const curvePath = [
        `M ${p0.x} ${p0.y}`,
        `C ${p1.x} ${p1.y},`,
        `${p2.x} ${p2.y},`,
        `${p3.x} ${p3.y}`,
    ].join(" ");

    // 定义控制点数据
    const controlPoints = [
        {
            name: 'P1',
            point: p1,
            className: styles.pointOne,
        },
        {
            name: "P2",
            point: p2,
            className: styles.pointTwo,
        }
    ] as const;

    const progressPoint = timeProgress !== undefined ? {
        x: toSvgX(timeProgress),
        y: toSvgY(getEasingProgress(timeProgress, curve))
    } : null;

    const handlePointerDown = (
        event: PointerEvent<SVGCircleElement>,
        name: DragState["name"],
        point: {x: number; y: number},
    ) => {
        if (!onCurveChange || dragRef.current) return;

        // 过滤鼠标按键，只允许鼠标主按键、触摸或笔尖正常按下时启动拖拽，避免右键点击误触发
        if (event.button !== 0) return;

        // 通过ownerSVGElement可以找到它所属的 SVG 画布
        const svg = event.currentTarget.ownerSVGElement;

        if (!svg) return;

        const pointer = getSvgPoint(svg, event.clientX, event.clientY);

        if (!pointer) return;

        // 捕获指针，即使拖动过程中指针离开圆形，仍然可以继续接收移动事件
        event.currentTarget.setPointerCapture(event.pointerId);

        dragRef.current = {
            name,
            pointerId: event.pointerId,
            offsetX: pointer.x - point.x,
            offsetY: pointer.y - point.y,
        }
    }

    const handlePointerMove = (
        event: PointerEvent<SVGCircleElement>
    ) => {
        const drag = dragRef.current;

        if (!drag || !onCurveChange) return;

        if (drag.pointerId !== event.pointerId) return;

        const svg = event.currentTarget.ownerSVGElement;

        if (!svg) return;

        const pointer = getSvgPoint(svg, event.clientX, event.clientY);

        if (!pointer) return;

        // 计算控制点圆心在 SVG 中的位置
        const svgX = pointer.x - drag.offsetX;
        const svgY = pointer.y - drag.offsetY;

        // 转换为数学坐标并限制范围
        const x = clamp(fromSvgX(svgX), MIN_X, MAX_X);
        const y = clamp(fromSvgY(svgY), MIN_Y, MAX_Y);

        // 保留两位小数
        const nextX = Number(x.toFixed(PRECISION));
        const nextY = Number(y.toFixed(PRECISION));

        const nextCurve: BezierCurve = drag.name === "P1" ? [nextX, nextY, x2, y2] : [x1, y1, nextX, nextY];

        onCurveChange(nextCurve);
    }

    const handlePointerEnd = (
        event: PointerEvent<SVGCircleElement>
    ) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        dragRef.current = null;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    return (
        <svg
            className={styles.graph}
            viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
            role="img"
            aria-label="三次贝塞尔缓动曲线"
        >
            {/* 背景网格 */}
            <g className={styles.grid}>
                {/* 垂直网格 */}
                {X_TICKS.map((x) => (
                    <line
                        key={`vertical_${x}`}
                        x1={toSvgX(x)}
                        y1={toSvgY(MIN_Y)}
                        x2={toSvgX(x)}
                        y2={toSvgY(MAX_Y)}
                    />
                ))}

                {/* 水平网格 */}
                {Y_TICKS.map((y) => (
                    <line
                        key={`horizontal_${y}`}
                        x1={toSvgX(0)}
                        y1={toSvgY(y)}
                        x2={toSvgX(1)}
                        y2={toSvgY(y)}
                    />
                ))}
            </g>

            {/* 坐标轴 */}
            <g className={styles.axis}>
                {/* X 轴 */}
                {/* 这里的 x2={toSvgX(1)+16} 是让横坐标轴向右额外延伸一点 */}
                <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(1)+16}
                    y2={toSvgY(0)}
                />

                {/* Y 轴 */}
                <line
                    x1={toSvgX(0)}
                    y1={toSvgY(MIN_Y)}
                    x2={toSvgX(0)}
                    y2={toSvgY(MAX_Y)}
                />
            </g>

            {/* 刻度文字 */}
            <g className={styles.tickLabel}>
                {/* Y 轴所有刻度 x={toSvgX(0) - 14} 表示文字和 Y 轴 之间预留 14 个 SVG 坐标单位 */}
                {Y_TICKS.map((y) => (
                    <text
                        key={`label-y-${y}`}
                        x={toSvgX(0) - 14}
                        y={toSvgY(y)}
                        textAnchor="end"
                        dominantBaseline="middle"
                    >{y}</text>
                ))}

                {/* textAnchor 控制文字的水平对齐 */}
                {/* dominantBaseline 控制文字的基线对齐方式 */}
                <text x={toSvgX(0)} y={toSvgY(0) + 26} textAnchor="start">0</text>

                <text x={toSvgX(1)} y={toSvgY(0) + 26} textAnchor="end">1</text>
            </g>

            {/* 坐标轴标题 */}
            <g className={styles.axisTitle}>
                <text
                    x={PADDING.left + GRAPH_WIDTH / 2}
                    y={VIEWBOX_HEIGHT - 24}
                    textAnchor="middle"
                >时间进度</text>

                <text
                    transform={`translate(18, ${PADDING.top + GRAPH_HEIGHT / 2}) rotate(-90)`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                >属性变化进度</text>
            </g>

            {/* 匀速运动参考线 */}
            <line className={styles.referenceLine} x1={p0.x} y1={p0.y} x2={p3.x} y2={p3.y} />

            {/* 控制点辅助线 */}
            <g className={styles.controlLines}>
                <line
                    x1={p0.x}
                    y1={p0.y}
                    x2={p1.x}
                    y2={p1.y}
                />

                <line
                    x1={p3.x}
                    y1={p3.y}
                    x2={p2.x}
                    y2={p2.y}
                />
            </g>

            {/* 三次贝塞尔曲线 */}
            <path className={styles.curve} d={curvePath} />

            {/* 当前时间进度 */}
            {progressPoint && (
                <g className={styles.progress}>
                    {/* 水平方向辅助线 */}
                    <line x1={p0.x} y1={progressPoint.y} x2={progressPoint.x} y2={progressPoint.y} />

                    {/* 垂直方向辅助线 */}
                    <line x1={progressPoint.x} y1={p0.y} x2={progressPoint.x} y2={progressPoint.y} />

                    <circle cx={progressPoint.x} cy={progressPoint.y} r={10} />
                </g>
            )}

            {/* 贝塞尔曲线控制点 */}
            {controlPoints.map(({name, point, className}) => (
                <g key={name} className={className} transform={`translate(${point.x} ${point.y})`}>
                    {/* 可见控制点 */}
                    <circle className={styles.controlPoint} cx={0} cy={0} r={11} />
                    {/* 控制点名称 */}
                    <text className={styles.controlLabel} x={15} y={-13}>{name}</text>
                    {/* 透明拖拽区域 将事件绑定到透明交互区域上，让它位于控制点的上层，优先接收指针事件 pointer = click + touch */}
                    {onCurveChange && (
                        <circle
                            className={styles.hitArea}
                            cx={0}
                            cy={0}
                            r={11}
                            onPointerDown={(event) => handlePointerDown(event, name, point)}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerEnd}
                            onPointerCancel={handlePointerEnd}
                            onLostPointerCapture={handlePointerEnd}
                        />
                    )}
                </g>
            ))}
        </svg>
    )
}