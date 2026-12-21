import Link from "next/link";
import { notFound } from "next/navigation";
import { business } from "@/data/business";
import { articles, articlePath, getArticle } from "@/data/articles";
import { getService } from "@/data/services";
import { articleJsonLd, breadcrumbJsonLd, createMetadata } from "@/lib/seo";
import JsonLd from "@/components/ui/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return createMetadata({
    title: article.title,
    description: article.description,
    path: articlePath(article),
    type: "article",
    publishedTime: article.published,
  });
}

export default async function ArticlePage({ params }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Tree care guides", path: "/articles" },
    { name: article.title, path: articlePath(article) },
  ];
  const otherGuides = articles.filter(({ slug }) => slug !== article.slug);
  const publishedLabel = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(article.published));

  return (
    <article>
      <JsonLd data={articleJsonLd(article, articlePath(article))} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <header className="page-hero">
        <div className="shell article-width">
          <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/articles">Tree care guides</Link><span aria-hidden="true">/</span><span aria-current="page">{article.title}</span></nav>
          <h1>{article.title}</h1>
          <p>{article.description}</p>
          <p className="article-byline">{business.name} · <time dateTime={article.published}>{publishedLabel}</time></p>
        </div>
      </header>
      <div className="shell article-width article-body">
        <p className="large-copy">{article.intro}</p>
        {article.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
            {section.resources && <p className="article-resource-links">{section.resources.map((key) => {
              const guide = getArticle(key);
              const service = getService(key);
              if (guide) return <Link key={key} href={articlePath(guide)}>{guide.title}</Link>;
              return service && <Link key={key} href={`/services/${service.slug}`}>{service.name} services</Link>;
            })}</p>}
          </section>
        ))}
        <section>
          <h2>Frequently asked questions</h2>
          <div className="faq-list">{article.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>
        <section>
          <h2>Sources and further reading</h2>
          <ul>{article.sources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
        </section>
        <section className="article-contact section-cream">
          <h2>{article.cta}</h2>
          <Link className="button button-primary" href={article.ctaHref || "/contact"}>{article.ctaLabel || "Contact CutPro"}</Link>
        </section>
        <nav aria-label="Related tree care guides">
          <h2>More tree care guidance</h2>
          <ul>{otherGuides.map((guide) => <li key={guide.slug}><Link href={articlePath(guide)}>{guide.title}</Link></li>)}</ul>
        </nav>
      </div>
    </article>
  );
}
