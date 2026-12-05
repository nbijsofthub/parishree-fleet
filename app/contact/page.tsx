import type { Metadata } from "next";
import { getCompanyConfig } from "@/src/lib/data-source";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const company = await getCompanyConfig();

  return (
    <>
      <section className="page-hero">
        <span className="eyebrow">We’re just a call away</span>
        <h1>Let’s get you<br />where you need to be.</h1>
        <p>Questions, a special request, or ready to plan your next trip? Our team would love to hear from you.</p>
      </section>
      <section className="page-content">
        <div className="contact-grid">
          <article className="contact-card">
            <h2>Corporate Office</h2>
            <p>{company.companyAddress}</p>
            <p><a href={`tel:${company.companyMobileNo}`}>{company.companyMobileNo}</a></p>
            <p><a href={`tel:${company.supportContact}`}>{company.supportContact}</a></p>
            <p><a href={`mailto:${company.companyEmail}`}>{company.companyEmail}</a></p>
          </article>
          <article className="contact-card">
            <h2>{company.salesOffice.name}</h2>
            <p>{company.salesOffice.address}</p>
            <p><a href={`tel:${company.salesOffice.mobile}`}>{company.salesOffice.mobile}</a></p>
            <p><a href={`mailto:${company.salesOffice.email}`}>{company.salesOffice.email}</a></p>
          </article>
          <article className="contact-card">
            <h2>{company.supportOffice.name}</h2>
            <p>{company.supportOffice.address}</p>
            <p><a href={`tel:${company.supportOffice.mobile}`}>{company.supportOffice.mobile}</a></p>
            <p><a href={`mailto:${company.supportOffice.email}`}>{company.supportOffice.email}</a></p>
          </article>
        </div>
        <div className="map-wrap">
          <iframe
            title="Map showing # Star - Bhekrai Nagar, Fursungi"
            src="https://maps.google.com/maps?q=%23+Star+-+Bhekrai+Nagar%2C+Fursungi%2C+Pune%2C+Maharashtra%2C+India&output=embed"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}
