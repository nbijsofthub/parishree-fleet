import {
  getBreadcrumbSchema,
  getLocalBusinessSchema,
  getOrganizationSchema,
  getServiceSchema,
  getWebPageSchema,
  getWebsiteSchema
} from "@/src/lib/seo";

interface SchemaMarkupProps {
  breadcrumbs?: { name: string; url: string }[];
  serviceType?: string;
  serviceName?: string;
  serviceDescription?: string;
  pagePath?: string;
  pageTitle?: string;
  pageDescription?: string;
  includeOrganization?: boolean;
  includeLocalBusiness?: boolean;
  includeWebsite?: boolean;
  includeWebPage?: boolean;
  includeBreadcrumbs?: boolean;
  includeService?: boolean;
}

export default function SchemaMarkup({
  breadcrumbs,
  serviceType,
  serviceName,
  serviceDescription,
  pagePath = "/",
  pageTitle,
  pageDescription,
  includeOrganization = false,
  includeLocalBusiness = false,
  includeWebsite = false,
  includeWebPage = false,
  includeBreadcrumbs = false,
  includeService = false
}: SchemaMarkupProps) {
  const schemas: object[] = [];

  if (includeOrganization) {
    schemas.push(getOrganizationSchema());
  }
  if (includeLocalBusiness) {
    schemas.push(getLocalBusinessSchema());
  }
  if (includeWebsite) {
    schemas.push(getWebsiteSchema());
  }
  if (includeWebPage && pageTitle) {
    schemas.push(getWebPageSchema(pagePath, pageTitle, pageDescription || ""));
  }
  if (includeBreadcrumbs && breadcrumbs) {
    schemas.push(getBreadcrumbSchema(breadcrumbs));
  }
  if (includeService && serviceType && serviceName) {
    schemas.push(getServiceSchema(serviceType, serviceName, serviceDescription || ""));
  }

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c")
          }}
        />
      ))}
    </>
  );
}
