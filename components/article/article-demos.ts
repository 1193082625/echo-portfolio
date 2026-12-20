import ButtonFeedbackDemo from "./ButtonFeedbackDemo";
import HoverAnimationDemo from "./HoverAnimationDemo";
import ToggleStateDemo from "./ToggleStateDemo";
import AccordionAnimationDemo from "./AccordionAnimationDemo";
import LikeAnimationDemo from "./LikeAnimationDemo";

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
} as const;

export type ArticleDemoName = keyof typeof ARTICLE_DEMOS;
