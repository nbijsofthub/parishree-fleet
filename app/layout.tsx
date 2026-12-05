import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import { getCompanyConfig } from "@/src/lib/data-source";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PariShree Tours & Travels",
    template: "%s | PariShree Tours & Travels"
  },
  description: "Premium car rental and fleet services by PariShree Tours & Travels."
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
