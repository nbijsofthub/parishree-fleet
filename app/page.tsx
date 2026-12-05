import type { Metadata } from "next";
import { HomeExperience } from "@/app/components/home-experience";
import { getFleet } from "@/src/lib/data-source";

export const metadata: Metadata = {
  title: "Premium Car Rental Services",
  description: "Browse car rentals and fleet services from PariShree Tours & Travels."
};

export default async function HomePage() {
  const fleetByType = {
    airport: await getFleet("airport"),
    city: await getFleet("city"),
    outstation: await getFleet("outstation"),
    intercity: await getFleet("intercity")
  };

  return <HomeExperience fleetByType={fleetByType} />;
}
