import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { getCompanyConfig } from "@/src/lib/data-source";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      "https://parishree-anc9dqdff0haecev.centralindia-01.azurewebsites.net"
  ),
  title: {
    default: "PariShree Tours & Travels",
    template: "%s | PariShree Tours & Travels"
  },
  description:
    "Comfortable chauffeur-driven car rentals in Pune for airport transfers, city rides, and outstation journeys.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "PariShree Tours & Travels",
    title: "PariShree Tours & Travels | Car Rentals in Pune",
    description:
      "Explore comfortable car rentals, airport transfers, city rides, and outstation journeys with trusted drivers.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PariShree Tours & Travels - chauffeur-driven car rentals in Pune"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "PariShree Tours & Travels | Car Rentals in Pune",
    description:
      "Comfortable chauffeur-driven car rentals in Pune for airport transfers, city rides, and outstation journeys.",
    images: ["/opengraph-image"]
  }
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const company = await getCompanyConfig();

  return (
    <html lang="en">
      <body>
        <SiteHeader companyName={company.companyName} />
        <main>{children}</main>
        <SiteFooter company={company} />
      </body>
    </html>
  );
}
