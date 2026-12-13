import type { Metadata } from "next";
import { buildPageSEO } from "@/src/lib/seo";
import SchemaMarkup from "@/app/components/schema-markup";
import Breadcrumbs from "@/app/components/breadcrumbs";

export const metadata: Metadata = buildPageSEO({
  path: "/services",
  type: "services"
});

const services = [
  {
    icon: "01",
    title: "Airport Transfers",
    description:
      "Seamless pickup and drop at all major terminals including Pune Airport, Mumbai Airport, and Shirdi Airport.",
    locations: [
      "Chhatrapati Shivaji Maharaj International Airport",
      "Pune International Airport",
      "Shirdi Airport",
      "Pune Railway Station"
    ]
  },
  {
    icon: "02",
    title: "Corporate Travel",
    description: "Driven sedans and SUVs for business needs across corporate offices and IT parks.",
    locations: ["Corporate Office", "IT Office", "Hotel Fleet Services"]
  },
  {
    icon: "03",
    title: "Outstation Trips",
    description: "Comfortable long-distance travel with experienced drivers across Maharashtra."
  },
  {
    icon: "04",
    title: "Hourly / Daily Rentals",
    description: "Flexible rental plans to suit your schedule with verified vehicles."
  }
];

export default function ServicesPage() {
  return (
    <>
      <SchemaMarkup
        includeWebPage
        pagePath="/services"
        pageTitle="Car Rental Services"
        pageDescription="Explore car rental services: airport transfers, corporate travel, outstation trips, and hourly rentals across Pune and Maharashtra."
        includeService
        serviceType="Car Rental"
        serviceName="Car Rental Services in Pune"
        serviceDescription="PariShree car rentals with professional drivers for airport transfers, city rides, outstation trips, and hourly rentals across Maharashtra."
        includeBreadcrumbs
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Services", url: "/services" }
        ]}
      />
      <section className="page-hero">
        <span className="eyebrow">How can we help?</span>
        <h1>There’s a ride for<br />every kind of day.</h1>
        <p>From the first airport pickup to a weekend out of town, we make getting there the easy part.</p>
      </section>
      <Breadcrumbs
        items={[
          { name: "Home", url: "/" },
          { name: "Services", url: "/services" }
        ]}
      />
      <section className="page-content">
        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.title}>
              <div className="service-icon" aria-hidden="true">{service.icon}</div>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              {service.locations && (
                <ul>
                  {service.locations.map((location) => (
                    <li key={location}>{location}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
