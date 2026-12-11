import { articles, articlePath } from "@/data/articles";
import { services } from "@/data/services";
import { serviceAreas } from "@/data/serviceAreas";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap() {
  const paths = [
    "/", "/services", "/service-areas", "/about", "/gallery", "/free-estimate",
    "/contact", "/privacy", "/terms", "/articles",
    ...services.map(({ slug }) => `/services/${slug}`),
    ...serviceAreas.map(({ slug }) => `/service-areas/${slug}`),
  ];
  return [
    ...paths.map((path) => ({ url: absoluteUrl(path) })),
    ...articles.map((article) => ({
      url: absoluteUrl(articlePath(article)),
      lastModified: article.published,
    })),
  ];
}
