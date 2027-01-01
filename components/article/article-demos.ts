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

// 文章：如何用 CSS 打造立体空间感？
import Transform3DLabDemo from "./Transform3DLabDemo";
import PerspectiveLabDemo from "./PerspectiveLabDemo";
import PerspectiveOriginDemo from "./PerspectiveOriginDemo";
import Preserve3DLabDemo from "./Preserve3DLabDemo";
import BackfaceVisibilityDemo from "./BackfaceVisibilityDemo";
import FlipCardDemo from "./FlipCardDemo";
import CubeExplosionDemo from "./CubeExplosionDemo";
import RotatingCubeDemo from "./RotatingCubeDemo";
import Intro3DShowcase from "./Intro3DShowcase";
import BounceComparisonDemo from "./BounceComparisonDemo";
import { STANDALONE_3D_DEMOS } from "./standalone-3d-demos";
import { STANDALONE_PULL_REFRESH } from "./standalone-pull-refresh";
import withStandaloneDemoCode from "./withStandaloneDemoCode";

// 【CSS动画-06｜运动真实感与多动画编排】从小球弹跳到液态下拉刷新
import BounceTimelineDemo from "./BounceTimelineDemo";
import DropHeightComparisonDemo from "./DropHeightComparisonDemo";
import LandingSquashComparisonDemo from "./LandingSquashComparisonDemo";
import LiquidPullRefreshDemo from "./LiquidPullRefreshDemo";
import PullRefreshTimelineDemo from "./PullRefreshTimelineDemo";

// 【CSS动画-07｜性能优化】为什么你的 CSS 动画会卡顿？
import FrameDropDemo from "./FrameDropDemo";
import PositionPerformanceDemo from "./PositionPerformanceDemo";
import ShadowTransitionDemo from "./ShadowTransitionDemo";
import CollapsePerformanceDemo from "./CollapsePerformanceDemo";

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

  Transform3DLabDemo: withStandaloneDemoCode(Transform3DLabDemo, STANDALONE_3D_DEMOS.Transform3DLabDemo),
  PerspectiveLabDemo: withStandaloneDemoCode(PerspectiveLabDemo, STANDALONE_3D_DEMOS.PerspectiveLabDemo),
  PerspectiveOriginDemo: withStandaloneDemoCode(PerspectiveOriginDemo, STANDALONE_3D_DEMOS.PerspectiveOriginDemo),
  Preserve3DLabDemo: withStandaloneDemoCode(Preserve3DLabDemo, STANDALONE_3D_DEMOS.Preserve3DLabDemo),
  BackfaceVisibilityDemo: withStandaloneDemoCode(BackfaceVisibilityDemo, STANDALONE_3D_DEMOS.BackfaceVisibilityDemo),
  FlipCardDemo: withStandaloneDemoCode(FlipCardDemo, STANDALONE_3D_DEMOS.FlipCardDemo),
  CubeExplosionDemo: withStandaloneDemoCode(CubeExplosionDemo, STANDALONE_3D_DEMOS.CubeExplosionDemo),
  RotatingCubeDemo: withStandaloneDemoCode(RotatingCubeDemo, STANDALONE_3D_DEMOS.RotatingCubeDemo),
  Intro3DShowcase: withStandaloneDemoCode(Intro3DShowcase, STANDALONE_3D_DEMOS.Intro3DShowcase),
  BounceComparisonDemo,
  BounceComparisonWithCodeDemo: withStandaloneDemoCode(BounceComparisonDemo, STANDALONE_3D_DEMOS.BounceComparisonDemo),

  BounceTimelineDemo,
  DropHeightComparisonDemo,
  LandingSquashComparisonDemo,
  LiquidPullRefreshDemo: withStandaloneDemoCode(LiquidPullRefreshDemo, STANDALONE_PULL_REFRESH),
  PullRefreshTimelineDemo,

  FrameDropDemo,
  PositionPerformanceDemo,
  ShadowTransitionDemo,
  CollapsePerformanceDemo,
} as const;

export type ArticleDemoName = keyof typeof ARTICLE_DEMOS;
