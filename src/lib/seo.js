import { business } from "@/data/business";

export function absoluteUrl(path = "/") {
  return new URL(path, business.canonicalUrl).toString();
}

export const socialImage = {
  path: "/social/tree-service.jpg",
  width: 1024,
  height: 683,
  alt: "Workers clearing a cut tree beside a wood chipper",
};

export function businessEntityId() {
  return absoluteUrl("/#business");
}

export function createMetadata({ title, description, path = "/", type = "website", publishedTime }) {
  const fullTitle = title.includes(business.name)
    ? title
    : `${title} | ${business.name}`;
  const canonical = absoluteUrl(path);
  const { path: imagePath, ...imageAttributes } = socialImage;
  const image = { url: absoluteUrl(imagePath), ...imageAttributes };

  return {
    title:
      path === "/" || title.includes(business.name)
        ? { absolute: fullTitle }
        : title,
    description,
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: business.name,
      locale: "en_US",
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function localBusinessJsonLd(settings = {}) {
  const hours = settings.business_hours || business.hours;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": businessEntityId(),
    name: business.name,
    url: absoluteUrl(),
    image: absoluteUrl(socialImage.path),
    ...(business.phoneE164 ? { telephone: business.phoneE164 } : {}),
    description: business.summary,
    areaServed: business.areaServed.map((name) => ({
      "@type": "AdministrativeArea",
      name,
    })),
    ...(business.address ? { address: business.address } : {}),
    ...(hours ? { openingHours: hours } : {}),
    ...(business.socialLinks.length ? { sameAs: business.socialLinks } : {}),
  };
}

export function articleJsonLd(article, path) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    image: absoluteUrl(socialImage.path),
    author: { "@type": "Organization", name: business.name, url: absoluteUrl() },
    publisher: { "@id": businessEntityId() },
  };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
