/* ARTICLES — 文章列表沿用原 Services 的图文内容卡 */
import FeatureCard from "@/components/FeatureCard";
import SectionHeading from "@/components/SectionHeading";
import { listPublicArticles } from "@/lib/articles";

interface WordsProps {
  limit?: number;
  showMore?: boolean;
  animate?: boolean;
}

export default function Words({ limit, showMore = false, animate = true }: WordsProps) {
  const newestFirst = listPublicArticles();
  const visibleArticles = limit ? newestFirst.slice(0, limit) : newestFirst;

  return (
    <section className="section-services" id="words">
      <SectionHeading
        title="ARTICLES"
        leftImage="/assets/img/sea-sunset.jpg"
        rightImage="/assets/img/me-3.jpg"
        actionHref={showMore ? "/articles" : undefined}
        actionLabel={showMore ? "MORE / 更多" : undefined}
        animate={animate}
      />
      {visibleArticles.map((article, index) => (
        <FeatureCard
          key={article.id}
          kicker={article.tag}
          title={article.title}
          number={`(0${index + 1})`}
          description={article.excerpt}
          tags={[article.date, article.read]}
          image={article.cover}
          imageAlt={article.title}
          imageFit="contain"
          href={`/articles/${article.slug}`}
          animate={animate}
        />
      ))}
      <noscript><p className="noscript-note">文章列表需要启用 JavaScript 查看。</p></noscript>
    </section>
  );
}
