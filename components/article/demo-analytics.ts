export const DEMO_IDS = {
    // CSS 动画 03：动画的实现机制
    animationQuiz: "animation_quiz",
    favoriteStar: "favorite_star",
    starTransition: "star_transition",
    starAnimation: "star_animation",
    animationTimeline: "animation_timeline",
    favoriteState: "favorite_state",
    animationReverse: "animation_reverse",
    cardHover: "card_hover",
    formShake: "form_shake",
    loadingDots: "loading_dots",
    cartFeedback: "cart_feedback",

    // CSS 动画 04：从关键帧到空间变换
    transformComparison: "transform_comparison",
    keyframeState: "keyframe_state",
    combinedTransform: "combined_transform",
    translateLab: "translate_lab",
    rotateLab: "rotate_lab",
    scaleLab: "scale_lab",
    skewLab: "skew_lab",
    transformOriginComparison: "transform_origin_comparison",
    transformOriginLab: "transform_origin_lab",
    transformOrder: "transform_order",
    cardEnter: "card_enter",
    rotationComparison: "rotation_comparison",

    // CSS 动画 06：从小球回弹到液态下拉刷新
    bounceTimeline: "bounce_timeline",
    dropHeightComparison: "drop_height_comparison",
    landingSquashComparison: "landing_squash_comparison",
    liquidPullRefresh: "liquid_pull_refresh",
    pullRefreshTimeline: "pull_refresh_timeline",

    // CSS 动画 07：动画性能优化
    frameDrop: "frame_drop",
    positionPerformance: "position_performance",
    shadowTransition: "shadow_transition",
    collapsePerformance: "collapse_performance",
} as const;

export type DemoId = (typeof DEMO_IDS)[keyof typeof DEMO_IDS];