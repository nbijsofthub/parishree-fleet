import { getFleet } from "@/src/lib/data-source";
import { isFleetServiceType } from "@/src/config/site-config";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const type = searchParams.get("type") ?? "self-drive";
  const vehicleType = searchParams.get("vehicleType") ?? "all";

  if (!isFleetServiceType(type)) {
    return Response.json({ error: "Unsupported fleet service type." }, { status: 400 });
  }

  try {
    const fleet = await getFleet(type);
    const filteredFleet =
      vehicleType === "all"
        ? fleet
        : fleet.filter((vehicle) =>
            vehicle.segment.toLowerCase().includes(vehicleType.toLowerCase())
          );
    return Response.json(filteredFleet);
  } catch (error) {
    console.error("Failed to load fleet data.", error);
    return Response.json({ error: "Fleet data could not be loaded." }, { status: 500 });
  }
}
