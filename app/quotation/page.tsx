import type { Metadata } from "next";
import { QuotationForm } from "@/app/components/quotation-form";
import { buildPageSEO } from "@/src/lib/seo";
import SchemaMarkup from "@/app/components/schema-markup";
import Breadcrumbs from "@/app/components/breadcrumbs";

export const metadata: Metadata = buildPageSEO({
  path: "/quotation",
  type: "quotation"
});

export default function QuotationPage() {
  return (
    <>
      <SchemaMarkup
        includeWebPage
        pagePath="/quotation"
        pageTitle="Request a Quotation"
        pageDescription="Request a quotation for car rental services including airport transfers, outstation trips, city rides, and hourly rentals in Pune."
        includeBreadcrumbs
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Quotation", url: "/quotation" }
        ]}
      />
      <QuotationForm />
    </>
  );
}
