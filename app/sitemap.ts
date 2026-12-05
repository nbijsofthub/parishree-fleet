import type { MetadataRoute } from "next";
import { buildUrl } from "@/src/lib/seo";

export const dynamic = "force-dynamic";

const publicPages = ["/", "/services", "/about", "/contact", "/quotation"];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({ url: buildUrl(path) }));
}
