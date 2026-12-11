import { getCompanyConfig } from "@/src/lib/data-source";

export const dynamic = "force-static";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
};

export async function GET() {
  try {
    return Response.json(await getCompanyConfig(), { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("Failed to load company configuration.", error);
    return Response.json(
      { error: "Company configuration could not be loaded." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
