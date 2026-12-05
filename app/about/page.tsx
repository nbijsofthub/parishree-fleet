import type { Metadata } from "next";
import { AboutDetails } from "@/app/components/about-details";
import { getCompanyConfig } from "@/src/lib/data-source";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPage() {
  const company = await getCompanyConfig();

  return (
    <>
      <section className="page-hero">
        <span className="eyebrow">A little about us</span>
        <h1>Good journeys begin<br />with good people.</h1>
        <p>Travel should feel effortless. We bring together trusted drivers, thoughtfully chosen vehicles, and service that puts you first.</p>
      </section>
      <section className="page-content">
        <div className="about-card">
          <span className="badge">About {company.companyName}</span>
          <h1>Your trusted partner<br />on every journey.</h1>
          <p className="about-intro">At <strong>{company.companyName}</strong>, we provide seamless, dependable, and comfortable transportation solutions across the country—so you can focus on the moments that matter.</p>
          <div className="highlights-grid">
            <div className="highlight-box"><h2>500+</h2><span>Verified vehicles</span></div>
            <div className="highlight-box"><h2>50+</h2><span>Cities covered</span></div>
            <div className="highlight-box"><h2>99.4%</h2><span>On-time arrival</span></div>
          </div>
          <AboutDetails />
        </div>
      </section>
    </>
  );
}
