import type { Metadata } from "next";
import { siteConfig } from "@/src/config/site-config";

const { company } = siteConfig;

export const SITE_NAME = company.companyName;
const DEFAULT_SITE_URL =
  "https://parishree-anc9dqdff0haecev.centralindia-01.azurewebsites.net";
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
).origin;
export const DEFAULT_LOCALE = "en_IN";
export const DEFAULT_OG_IMAGE = "/opengraph-image";

export type SEOPageType = "home" | "services" | "about" | "contact" | "quotation" | "signin";

export interface SEOOptions {
  title?: string;
  description?: string;
  path?: string;
  type?: SEOPageType;
  noIndex?: boolean;
  canonical?: string;
  ogImage?: string;
  ogType?: "website" | "article";
}

export function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalizedPath, `${SITE_URL}/`).toString();
}

export function buildPageSEO(options: SEOOptions = {}): Metadata {
  const {
    title,
    description,
    path = "/",
    type = "home",
    noIndex = false,
    canonical,
    ogImage = DEFAULT_OG_IMAGE,
    ogType = "website"
  } = options;

  const pageTitle = title || getDefaultTitle(type);
  const pageDescription = description || getDefaultDescription(type);
  const pageUrl = buildUrl(path);
  const finalCanonical = canonical ?? pageUrl;

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: noIndex ? undefined : { canonical: finalCanonical },
    openGraph: {
      type: ogType,
      locale: DEFAULT_LOCALE,
      url: pageUrl,
      siteName: SITE_NAME,
      title: pageTitle,
      description: pageDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} - ${pageTitle}`
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [ogImage]
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1
      }
    }
  };
}

function getDefaultTitle(type: SEOPageType): string {
  const titles: Record<SEOPageType, string> = {
    home: `Car Rentals in Pune | ${SITE_NAME}`,
    services: `Airport, City & Outstation Car Rentals | ${SITE_NAME}`,
    about: `About ${SITE_NAME} | Car Rentals in Pune`,
    contact: `Contact ${SITE_NAME} | Car Rental in Pune`,
    quotation: `Get a Car Rental Quote | ${SITE_NAME}`,
    signin: `Sign In | ${SITE_NAME}`
  };
  return titles[type];
}

function getDefaultDescription(type: SEOPageType): string {
  const descriptions: Record<SEOPageType, string> = {
    home: `Book car rentals in Pune with ${SITE_NAME} for airport transfers, city rides, outstation trips, and hourly rentals with professional drivers.`,
    services: `Explore airport transfers, corporate travel, outstation trips, and hourly car rentals in Pune and Maharashtra with ${SITE_NAME}.`,
    about: `Learn about ${SITE_NAME}, a Pune car rental service for airport transfers, city rides, and outstation journeys across Maharashtra.`,
    contact: `Contact ${SITE_NAME} in Bhekrai Nagar, Pune for car rental bookings, airport transfers, and outstation travel.`,
    quotation: `Request a Pune car rental quote for airport transfers, city rides, outstation trips, or hourly and daily rentals.`,
    signin: `Sign in to your ${SITE_NAME} customer account to manage your bookings and travel details.`
  };
  return descriptions[type];
}

export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#localbusiness`,
    name: company.companyName,
    url: SITE_URL,
    telephone: company.companyMobileNo,
    email: company.companyEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.companyAddress,
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411028",
      addressCountry: "IN"
    },
    areaServed: [
      { "@type": "City", name: "Pune" },
      { "@type": "AdministrativeArea", name: "Maharashtra" }
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: company.companyMobileNo,
      contactType: "customer service",
      email: company.companyEmail
    }
  };
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: company.companyName,
    url: SITE_URL,
    email: company.companyEmail,
    telephone: company.companyMobileNo,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.companyAddress,
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411028",
      addressCountry: "IN"
    },
    ...(company.companyLogoUrl
      ? { logo: new URL(company.companyLogoUrl, `${SITE_URL}/`).toString() }
      : {})
  };
}

export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildUrl(item.url)
    }))
  };
}

export function getWebPageSchema(path: string, title: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${buildUrl(path)}#webpage`,
    url: buildUrl(path),
    name: title,
    description: description,
    isPartOf: {
      "@id": `${SITE_URL}/#website`
    }
  };
}

export function getWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: `Car rentals in Pune with ${SITE_NAME} and professional drivers.`,
    publisher: {
      "@id": `${SITE_URL}/#organization`
    }
  };
}

export function getServiceSchema(serviceType: string, serviceName: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: serviceType,
    provider: {
      "@id": `${SITE_URL}/#organization`
    },
    areaServed: [
      { "@type": "City", name: "Pune" },
      { "@type": "AdministrativeArea", name: "Maharashtra" }
    ],
    name: serviceName,
    description: description,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${serviceName} Packages`
    }
  };
}
