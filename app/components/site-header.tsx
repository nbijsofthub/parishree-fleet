"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/app/components/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/quotation", label: "Quotation" }
];

export function SiteHeader({ companyName }: { companyName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className={`navbar${menuOpen ? " menu-open" : ""}`} aria-label="Main navigation">
      <Link href="/" className="logo">
        <img src="/assets/images/parishree-logo.svg" alt="" width={40} height={40} />
        <span>{companyName}</span>
      </Link>
      <button
        className="nav-menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-links"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>
      <ul className="nav-links" id="primary-links">
        {links.map(({ href, label }) => {
          const isActive =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                className={isActive ? "active" : undefined}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <ThemeToggle />
      <Link href="/signin" className="btn-secondary">Sign In <span aria-hidden="true">↗</span></Link>
    </nav>
  );
}
