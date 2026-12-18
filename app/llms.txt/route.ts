import { siteConfig } from "@/src/config/site-config";
import { SITE_NAME, SITE_URL, buildUrl } from "@/src/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const { company } = siteConfig;
  const content = [
    `# ${SITE_NAME}`,
    "",
    "> PariShree car rentals in Pune for airport transfers, city rides, and outstation journeys with professional drivers.",
    "",
    "## About",
    `${SITE_NAME} is a car rental service based in Pune, Maharashtra, India.`,
    "",
    "## Services",
    "- Airport and railway station transfers",
    "- Within-city rides",
    "- Short- and long-distance trips across India",
    "- One-way intercity transfers",
    "- Corporate travel and hourly or daily rentals",
    "",
    "## Fleet",
    "- Hatchbacks: Maruti Suzuki WagonR / Tour H3, Celerio, and Nexa Maruti Suzuki Ignis",
    "- Sedans: Maruti Suzuki Dzire, Hyundai Aura, Honda City, Honda Amaze, Tata Tigor EV, and MG Windsor EV",
    "- MPVs: Maruti Suzuki Ertiga, Kia Carens, VinFast Limogreen, Toyota Innova Crysta, and Innova HyCross",
    "- Electric: Tata Tigor EV, VinFast Limogreen, and MG Windsor",
    "- Mass passenger vehicles: Tempo Travellers, Tata Winger, and Force Urbania",
    "- 50+ verified vehicles are available for self-drive",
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
