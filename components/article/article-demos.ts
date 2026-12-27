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

// 文章：让元素动起来，应该选择 transition 还是 animation？
import AnimationQuizDemo from "./AnimationQuizDemo";
import AnimationQuizReview from "./AnimationQuizReview";
import FavoriteStarDemo from "./FavoriteStarDemo";
import StarTransitionDemo from "./StarTransitionDemo";
import StarAnimationDemo from "./StarAnimationDemo";
import AnimationTimelineDemo from "./AnimationTimelineDemo";
import FavoriteStateDemo from "./FavoriteStateDemo";
import AnimationReverseDemo from "./AnimationReverseDemo";
import CardHoverDemo from "./CardHoverDemo";
import FormShakeDemo from "./FormShakeDemo";
import LoadingDotsDemo from "./LoadingDotsDemo";
import CartFeedbackDemo from "./CartFeedbackDemo";

// 文章：从关键帧到空间变换
import TransformComparisonDemo from "./TransformComparisonDemo";
import KeyframeStateDemo from "./KeyframeStateDemo";
import CombinedTransformDemo from "./CombinedTransformDemo";
import TranslateLabDemo from "./TranslateLabDemo";
import RotateLabDemo from "./RotateLabDemo";
import ScaleLabDemo from "./ScaleLabDemo";
import SkewLabDemo from "./SkewLabDemo";
import TransformOriginComparisonDemo from "./TransformOriginComparisonDemo";
import TransformOriginLabDemo from "./TransformOriginLabDemo";
import TransformOrderDemo from "./TransformOrderDemo";
import CardEnterDemo from "./CardEnterDemo";
import RotationComparisonDemo from "./RotationComparisonDemo";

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

  AnimationQuizDemo,
  AnimationQuizReview,
  FavoriteStarDemo,
  StarTransitionDemo,
  StarAnimationDemo,
  AnimationTimelineDemo,
  FavoriteStateDemo,
  AnimationReverseDemo,
  CardHoverDemo,
  FormShakeDemo,
  LoadingDotsDemo,
  CartFeedbackDemo,

  TransformComparisonDemo,
  KeyframeStateDemo,
  CombinedTransformDemo,
  TranslateLabDemo,
  RotateLabDemo,
  ScaleLabDemo,
  SkewLabDemo,
  TransformOriginComparisonDemo,
  TransformOriginLabDemo,
  TransformOrderDemo,
  CardEnterDemo,
  RotationComparisonDemo,
} as const;

export type ArticleDemoName = keyof typeof ARTICLE_DEMOS;
