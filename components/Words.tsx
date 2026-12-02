/* WORDS — 文章列表沿用 Services 的图文内容卡 */
import FeatureCard from "@/components/FeatureCard";
import SectionHeading from "@/components/SectionHeading";
import { articles } from "@/lib/data";

interface WordsProps {
  limit?: number;
  showMore?: boolean;
  animate?: boolean;
}

const newestFirst = [...articles].sort((a, b) => b.date.localeCompare(a.date));

export default function Words({ limit, showMore = false, animate = true }: WordsProps) {
  const visibleArticles = limit ? newestFirst.slice(0, limit) : newestFirst;

  return (
    <section className="section-services" id="words">
      <SectionHeading
        title="WORDS"
        leftImage="/assets/img/sea-sunset.jpg"
        rightImage="/assets/img/me-3.jpg"
        actionHref={showMore ? "/articles" : undefined}
        actionLabel={showMore ? "MORE / 更多" : undefined}
        animate={animate}
      />
      {visibleArticles.map((article, index) => (
        <FeatureCard
          key={article.url}
          kicker={article.tag}
          title={article.title}
          number={`(0${index + 1})`}
          description={article.excerpt}
          tags={[article.date, article.read]}
          image={article.cover}
          imageAlt={article.title}
          href={article.url}
          animate={animate}
        />
      ))}
      <noscript><p className="noscript-note">文章列表需要启用 JavaScript 查看。</p></noscript>
    </section>
  );
}
