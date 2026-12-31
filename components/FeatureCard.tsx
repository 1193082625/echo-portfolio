import type { ReactNode } from "react";

interface FeatureCardProps {
  kicker: string;
  title: ReactNode;
  number: string;
  description: string;
  tags: string[];
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  href?: string;
  animate?: boolean;
}

/** Services 与文章列表共用的图文内容卡；传入 href 时整张卡可跳转。 */
export default function FeatureCard({
  kicker,
  title,
  number,
  description,
  tags,
  image,
  imageAlt,
  imageFit = "cover",
  href,
  animate = true,
}: FeatureCardProps) {
  const content = (
    <>
      <div className="svc-info">
        <div className="svc-title-row">
          <div>
            <span className="svc-kicker">{kicker}</span>
            <h3 className="svc-name">{title}</h3>
          </div>
          <span className="svc-no">{number}</span>
        </div>
        <p className="svc-desc">{description}</p>
        <div className="svc-pills">
          {tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </div>
      <figure className="svc-photo" data-image-fit={imageFit}>
        <img src={image} alt={imageAlt} loading="lazy" />
      </figure>
    </>
  );

  return href ? (
    <a className={`svc-card svc-card-link${animate ? " reveal" : ""}`} href={href} aria-label={`阅读：${kicker}`}>
      {content}
    </a>
  ) : (
    <article className={`svc-card${animate ? " reveal" : ""}`}>{content}</article>
  );
}
