import type { Metadata } from "next";
import { HomeExperience } from "@/app/components/home-experience";
import { getFleet } from "@/src/lib/data-source";

export const metadata: Metadata = {
  title: "PariShree Tours & Travels | Car Rentals in Pune",
  description:
    "Plan a comfortable journey with trusted drivers. Explore airport transfers, city rides, and outstation car rentals from PariShree Tours & Travels.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "PariShree Tours & Travels",
    title: "PariShree Tours & Travels | Car Rentals in Pune",
    description:
      "Plan a comfortable journey with trusted drivers. Explore airport transfers, city rides, and outstation car rentals.",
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
      "Plan a comfortable journey with trusted drivers. Explore airport transfers, city rides, and outstation car rentals."
  }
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
