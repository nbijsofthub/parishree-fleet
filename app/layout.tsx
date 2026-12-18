import type { Metadata } from "next";
import Script from "next/script";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import SchemaMarkup from "@/app/components/schema-markup";
import { SITE_NAME, SITE_URL } from "@/src/lib/seo";
import { getCompanyConfig } from "@/src/lib/data-source";
import "./globals.css";

export const dynamic = "force-dynamic";

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    `Comfortable car rentals in Pune with ${SITE_NAME} for airport transfers, city rides, and outstation journeys.`,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Car Rentals in Pune`,
    description:
      "Explore comfortable car rentals, airport transfers, city rides, and outstation journeys with trusted drivers.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - car rentals in Pune with professional drivers`
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Car Rentals in Pune`,
    description:
      `Comfortable car rentals in Pune with ${SITE_NAME} for airport transfers, city rides, and outstation journeys.`,
    images: ["/opengraph-image"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {})
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const company = await getCompanyConfig();

  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <Script id="theme-preference" strategy="beforeInteractive">
          {`(() => {
            let savedTheme;
            try {
              const storedTheme = window.localStorage.getItem("parishree-theme");
              if (storedTheme === "light" || storedTheme === "dark") savedTheme = storedTheme;
            } catch (error) {
              console.warn("Could not read the saved color theme.", error);
            }
            document.documentElement.dataset.theme =
              savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
          })();`}
        </Script>
        <SchemaMarkup
          includeOrganization
          includeLocalBusiness
          includeWebsite
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#164c3b" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={SITE_NAME} />
        <meta name="msapplication-TileColor" content="#164c3b" />
      </head>
      <body>
        <SiteHeader companyName={company.companyName} />
        <main>{children}</main>
        <SiteFooter company={company} />
      </body>
    </html>
  );
}
