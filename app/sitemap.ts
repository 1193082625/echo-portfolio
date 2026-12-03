import type { MetadataRoute } from "next";
import { getArticle, listArticleSlugs } from "@/lib/articles";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const articleEntries = listArticleSlugs()
    .map((slug) => getArticle(slug))
    .filter((article): article is NonNullable<typeof article> => article !== null)
    .sort((a, b) => b.meta.date.localeCompare(a.meta.date))
    .map((article) => ({
      url: absoluteUrl(`/articles/${article.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/articles"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articleEntries,
  ];
}
