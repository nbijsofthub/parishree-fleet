import Link from "next/link";
import type { CompanyConfig } from "@/src/lib/data-source";

export function SiteFooter({ company }: { company: CompanyConfig }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <h4>{company.companyName}</h4>
          <p>Thoughtful journeys, dependable drivers, and comfortable rides—wherever the road takes you.</p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <Link href="/">Home</Link>
          <Link href="/services">Services</Link>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/quotation">Quotation</Link>
        </div>
        <div className="footer-col">
          <h4>Get in touch</h4>
          <p>{company.companyAddress}</p>
          <a href={`tel:${company.companyMobileNo}`}>{company.companyMobileNo}</a>
          <a href={`mailto:${company.companyEmail}`}>{company.companyEmail}</a>
        </div>
      </div>
      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} {company.companyName}. Made for the journeys that matter.
      </div>
      <div className="footer-credit">
        <span>Designed &amp; Developed by <a href="https://nbijsoft.com" target="_blank" rel="noopener noreferrer">NBijSoft</a></span>
      </div>
    </footer>
  );
}
