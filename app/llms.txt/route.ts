import { siteConfig } from "@/src/config/site-config";
import { SITE_NAME, SITE_URL, buildUrl } from "@/src/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const { company } = siteConfig;
  const content = [
    `# ${SITE_NAME}`,
    "",
    "> Chauffeur-driven car rentals in Pune for airport transfers, city rides, and outstation journeys.",
    "",
    "## About",
    `${SITE_NAME} is a car rental service based in Pune, Maharashtra, India.`,
    "",
    "## Services",
    "- Airport and railway station transfers",
    "- Within-city rides",
    "- Outstation trips across Maharashtra",
    "- One-way intercity transfers",
    "- Corporate travel and hourly or daily rentals",
    "",
    "## Fleet",
    "- Hatchbacks: Maruti Suzuki WagonR, Celerio, Tour H3, and Tata Tiago",
    "- Sedans: Maruti Suzuki Dzire Tour S, Hyundai Aura, and Tata Tigor",
    "- MPVs and SUVs: Maruti Suzuki Ertiga Tour M, Toyota Innova Crysta, Innova Hycross, and Kia Carens",
    "- Electric: Tata Tiago EV and VinFast VF 6",
    "- Vehicle photos are for reference; exact trim and availability are confirmed on enquiry",
    "",
    "## Public pages",
    `- [Home](${buildUrl("/")})`,
    `- [Services](${buildUrl("/services")})`,
    `- [About](${buildUrl("/about")})`,
    `- [Contact](${buildUrl("/contact")})`,
    `- [Request a quotation](${buildUrl("/quotation")})`,
    "",
    "## Contact",
    `- Address: ${company.companyAddress}`,
    `- Phone: ${company.companyMobileNo}`,
    `- Support: ${company.supportContact}`,
    `- Email: ${company.companyEmail}`,
    "",
    "## Sitemap",
    `${SITE_URL}/sitemap.xml`,
    ""
  ].join("\n");

  return new Response(content, {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
