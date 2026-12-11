import Link from "next/link";
import { articles, articlePath } from "@/data/articles";
import { breadcrumbJsonLd, createMetadata } from "@/lib/seo";
import JsonLd from "@/components/ui/JsonLd";

const title = "Tree Care Guides for Bakersfield";
const description = "Practical guides from CutPro Tree Service on pruning timing, tree hazards, and deciding when to ask for professional help in Bakersfield and Kern County.";

export const metadata = createMetadata({ title, description, path: "/articles" });

export default function ArticlesPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Tree care guides", path: "/articles" }];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <header className="page-hero">
        <div className="shell">
          <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Tree care guides</span></nav>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <section className="section section-tight" aria-label="Published tree care guides">
        <div className="shell related-grid article-cards">
          {articles.map((article) => (
            <Link key={article.slug} href={articlePath(article)}>
              <span>{article.title}</span>
              <small>{article.description}</small>
              <strong>Read the guide <span aria-hidden="true">→</span></strong>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
