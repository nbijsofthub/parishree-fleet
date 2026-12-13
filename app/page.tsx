import type { Metadata } from "next";
import { HomeExperience } from "@/app/components/home-experience";
import SchemaMarkup from "@/app/components/schema-markup";
import { getFleet } from "@/src/lib/data-source";
import { getGoogleRating } from "@/src/lib/google-rating";
import { getTomorrowInIndia } from "@/src/lib/date-utils";
import { buildPageSEO, SITE_NAME } from "@/src/lib/seo";

const homeTitle = `Car Rentals in Pune | ${SITE_NAME}`;
const homeDescription =
  `Book car rentals in Pune with ${SITE_NAME} for airport transfers, city rides, outstation trips, and hourly rentals with professional drivers.`;

export const metadata: Metadata = buildPageSEO({
  path: "/",
  type: "home",
  title: homeTitle,
  description: homeDescription
});

export default async function HomePage() {
  const fleetByType = {
    airport: await getFleet("airport"),
    city: await getFleet("city"),
    outstation: await getFleet("outstation"),
    intercity: await getFleet("intercity")
  };

  return (
    <>
      <SchemaMarkup
        includeWebPage
        pagePath="/"
        pageTitle={homeTitle}
        pageDescription={homeDescription}
      />
      <HomeExperience
        fleetByType={fleetByType}
        googleRating={await getGoogleRating()}
        initialTomorrow={getTomorrowInIndia()}
      />
    </>
  );
}
