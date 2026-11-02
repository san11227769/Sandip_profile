"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import type { PortfolioSiteCopy } from "@/lib/portfolio-defaults";

export function SiteHeader({
  copy,
}: {
  copy: PortfolioSiteCopy;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = [
    { label: copy.headerAboutLabel, href: "/#about" },
    { label: copy.headerServicesLabel, href: "/#services" },
    { label: copy.headerProjectsLabel, href: "/#projects" },
    { label: copy.headerWhyLabel, href: "/#why-me" },
    { label: copy.headerProcessLabel, href: "/#process" },
  ];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          href="/"
          className="brand"
          aria-label={copy.homeLinkAriaLabel}
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-mark">{copy.brandMark}</span>
          <span className="brand-copy">
            <strong>{copy.brandName}</strong>
            <small>{copy.brandRole}</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label={copy.headerNavAriaLabel}>
          {navigation.map((item) => (
            <Link href={item.href} key={item.label}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/#contact" className="button button-primary header-cta">
          {copy.headerContactLabel} <ArrowRight size={16} aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? copy.menuCloseLabel : copy.menuOpenLabel}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {menuOpen && (
        <nav
          className="mobile-nav"
          id="mobile-navigation"
          aria-label={copy.mobileNavAriaLabel}
        >
          {navigation.map((item) => (
            <Link
              href={item.href}
              key={item.label}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#contact"
            className="mobile-contact-link"
            onClick={() => setMenuOpen(false)}
          >
            {copy.headerContactLabel} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      )}
    </header>
  );
}
