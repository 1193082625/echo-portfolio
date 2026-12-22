import ButtonFeedbackDemo from "./ButtonFeedbackDemo";
import HoverAnimationDemo from "./HoverAnimationDemo";
import ToggleStateDemo from "./ToggleStateDemo";
import AccordionAnimationDemo from "./AccordionAnimationDemo";
import LikeAnimationDemo from "./LikeAnimationDemo";

// 文章：为什么你的 CSS 动画看起来不够自然？
import DurationComparisonDemo from "./DurationComparisonDemo";
import EasingProgressDemo from "./EasingProgressDemo";
import BezierEditorDemo from "./BezierEditorDemo";
import AnimationPlaygroundDemo from "./AnimationPlaygroundDemo";

/**
 * Article demos are registered here once and then shared by the public article
 * renderer and the admin preview.
 */
export const ARTICLE_DEMOS = {
  ButtonFeedbackDemo,
  HoverAnimationDemo,
  ToggleStateDemo,
  AccordionAnimationDemo,
  LikeAnimationDemo,

  DurationComparisonDemo,
  EasingProgressDemo,
  BezierEditorDemo,
  AnimationPlaygroundDemo,
} as const;

export type ArticleDemoName = keyof typeof ARTICLE_DEMOS;
