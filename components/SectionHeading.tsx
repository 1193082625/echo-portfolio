interface SectionHeadingProps {
  title: string;
  leftImage: string;
  rightImage: string;
  actionHref?: string;
  actionLabel?: string;
  animate?: boolean;
}

/** 两侧拍立得 + 居中大标题，供内容分区复用。 */
export default function SectionHeading({
  title,
  leftImage,
  rightImage,
  actionHref,
  actionLabel,
  animate = true,
}: SectionHeadingProps) {
  return (
    <div className={animate ? "services-head reveal" : "services-head"}>
      <figure className="svc-pol svc-pol-left" aria-hidden="true">
        <img src={leftImage} alt="" />
      </figure>
      <div className="services-title-wrap">
        <h2 className="services-title">{title}</h2>
        {actionHref && actionLabel ? (
          <a className="services-title-action" href={actionHref}>
            {actionLabel} <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
      <figure className="svc-pol svc-pol-right" aria-hidden="true">
        <img src={rightImage} alt="" />
      </figure>
    </div>
  );
}
