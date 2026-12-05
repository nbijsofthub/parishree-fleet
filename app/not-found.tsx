import type { Metadata } from "next";
import { buildPageSEO } from "@/src/lib/seo";
import SchemaMarkup from "@/app/components/schema-markup";
import Breadcrumbs from "@/app/components/breadcrumbs";

export const metadata: Metadata = buildPageSEO({
  path: "/404",
  type: "home",
  title: "Page Not Found | PariShree Tours & Travels",
  description: "The page you're looking for doesn't exist. Explore our car rental services in Pune.",
  noIndex: true
});

export default function NotFoundPage() {
  return (
    <>
      <SchemaMarkup
        includeWebPage
        pagePath="/404"
        pageTitle="Page Not Found"
        pageDescription="The page you're looking for doesn't exist. Explore our car rental services in Pune."
        includeBreadcrumbs
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "404", url: "/404" }
        ]}
      />
      <section className="page-hero">
        <span className="eyebrow">Page Not Found</span>
        <h1>404</h1>
        <p>We can’t find the page you’re looking for.</p>
      </section>
      <Breadcrumbs
        items={[
          { name: "Home", url: "/" },
          { name: "404", url: "/404" }
        ]}
      />
      <section className="page-content" style={{ textAlign: "center", padding: "40px 20px" }}>
        <a href="/" className="btn-primary" style={{ display: "inline-block", marginTop: "20px" }}>
          Return to Homepage
        </a>
      </section>
    </>
  );
}
