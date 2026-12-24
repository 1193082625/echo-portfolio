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
} as const;

export type DemoId = (typeof DEMO_IDS)[keyof typeof DEMO_IDS];