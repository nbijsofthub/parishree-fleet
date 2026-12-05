import type { Metadata } from "next";

export const metadata: Metadata = { title: "Services" };

const services = [
  {
    icon: "01",
    title: "Airport Transfers",
    description: "Seamless pickup and drop at all major terminals.",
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
    description: "Driven sedans and SUVs for business needs.",
    locations: ["Corporate Office", "IT Office", "Hotel Fleet Services"]
  },
  {
    icon: "03",
    title: "Outstation Trips",
    description: "Comfortable long-distance travel with experienced drivers."
  },
  {
    icon: "04",
    title: "Hourly / Daily Rentals",
    description: "Flexible rental plans to suit your schedule."
  }
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <span className="eyebrow">How can we help?</span>
        <h1>There’s a ride for<br />every kind of day.</h1>
        <p>From the first airport pickup to a weekend out of town, we make getting there the easy part.</p>
      </section>
      <section className="page-content">
        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.title}>
              <div className="service-icon" aria-hidden="true">{service.icon}</div>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              {service.locations && (
                <ul>
                  {service.locations.map((location) => <li key={location}>{location}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
