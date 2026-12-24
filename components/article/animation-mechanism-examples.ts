// 提取公共弹跳关键帧
const FEEDBACK_KEYFRAMES = `@keyframes feedback {
    0%, 100% {
        transform: scale(1);
    }

    35% {
        transform: scale(1.35);
    }

    70% {
        transform: scale(0.9);
    }
}`;

// Demo 02：星星收藏
export const FAVORITE_STAR_CSS = `.star {
    color: #9ca3af;
    transition: color 300ms ease;
}

.star.is-favorite {
    color: #eab308;
    animation: feedback 500ms ease;
}

${FEEDBACK_KEYFRAMES}`;

// Demo 04：transition 与 animation 对比
export const STAR_ANIMATION_CSS = `/* transition：起点和终点相同 */
.star-transition {
    transform: scale(1);
    transition: transform 500ms ease;
}

.star-transition.active {
    transform: scale(1);
}

/* animation：可以定义中间过程 */
.star-animation.active {
    animation: feedback 500ms ease;
}

${FEEDBACK_KEYFRAMES}`;


// Demo 06：收藏状态与收藏动作
export const FAVORITE_STATE_CSS = `.star {
    color: #9ca3af;
}

/* 收藏状态：决定最终颜色 */
.star.is-favorite {
    color: #eab308;
}

/* 用户操作：允许颜色过渡 */
.star.user-action {
    transition: color 300ms ease;
}

/* 收藏动作：触发一次弹跳 */
.star.pop {
    animation: feedback 500ms ease;
}

${FEEDBACK_KEYFRAMES}`;

// Demo 07：反向运动动态代码
export function getAnimationReverseCss(
    durationMs: number,
    distance: number
) {
    return `/* transition */
.transition-ball {
    transform: translateX(0);
    transition: transform ${durationMs}ms linear;
}

.transition-ball.forward {
    transform: translateX(${distance}px);
}

/* animation */
.animation-ball.forward {
    animation: forward ${durationMs}ms linear forwards;
}

.animation-ball.backward {
    animation: backward ${durationMs}ms linear forwards;
}

@keyframes forward {
    from {
        transform: translateX(0);
    }

    to {
        transform: translateX(${distance}px);
    }
}

@keyframes backward {
    from {
        transform: translateX(${distance}px);
    }

    to {
        transform: translateX(0);
    }
}`;
}

// Demo 08：卡片悬停
export const CARD_HOVER_CSS = `.card {
    transition:
        transform 300ms ease,
        box-shadow 300ms ease;
}

@media (hover: hover) {
    .card:hover {
        transform: translateY(-6px);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
    }
}

/* 触屏设备通过点击切换状态 */
.card[data-lifted="true"] {
    transform: translateY(-6px);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
}

@media (prefers-reduced-motion: reduce) {
    .card {
        transition: none;
    }

    .card:hover,
    .card[data-lifted="true"] {
        transform: none;
    }
}`;

// Demo 09：验证码错误抖动
export const FORM_SHAKE_CSS = `.input.shake {
    animation: shake 180ms ease-in-out 3;
}

@keyframes shake {
    0%, 100% {
        transform: translateX(0);
    }

    25% {
        transform: translateX(-6px);
    }

    75% {
        transform: translateX(6px);
    }
}

@media (prefers-reduced-motion: reduce) {
    .input.shake {
        animation: none;
    }
}`;

// Demo 11：购物车反馈
export const CART_FEEDBACK_CSS = `.cart {
    color: #667085;
    transition: color 300ms ease;
}

/* 持续状态：购物车中有商品 */
.cart.is-full {
    color: #60a5fa;
}

/* 恢复状态时取消过渡 */
.cart.is-restoring {
    transition: none;
}

/* 数量角标跟随购物车颜色 */
.badge {
    display: inline-flex;
    background: currentColor;
}

.badge .count {
    color: #fff;
}

/* 一次性反馈：加入商品 */
.badge.pop {
    animation: feedback 500ms ease;
}

${FEEDBACK_KEYFRAMES}`;