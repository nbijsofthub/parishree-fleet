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
            title="Map showing Pune"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.116098!2d73.722!3d18.5246!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2bf2e67461101:0x828d43bf9d9ee343!2sPune!5e0!3m2!1sen!2sin!4v1700000000000"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}
