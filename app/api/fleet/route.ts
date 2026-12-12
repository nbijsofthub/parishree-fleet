import { getFleet } from "@/src/lib/data-source";
import { isFleetServiceType } from "@/src/config/site-config";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const type = searchParams.get("type") ?? "self-drive";
  const vehicleType = searchParams.get("vehicleType") ?? "all";

  if (!isFleetServiceType(type)) {
    return Response.json(
      { error: "Unsupported fleet service type." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const fleet = await getFleet(type);
    const filteredFleet =
      vehicleType === "all"
        ? fleet
        : fleet.filter((vehicle) => {
            const filter = vehicleType.toLowerCase();
            return (
              vehicle.segment.toLowerCase().includes(filter) ||
              vehicle.powertrain.toLowerCase().includes(filter)
            );
          });
    return Response.json(filteredFleet, {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
      }
    });
  } catch (error) {
    console.error("Failed to load fleet data.", error);
    return Response.json(
      { error: "Fleet data could not be loaded." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
