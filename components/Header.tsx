"use client";

import { useEffect, useState } from "react";
import { CloudHail, Menu, Phone, X } from "lucide-react";
import { company } from "@/lib/company";
import { useApp } from "./AppProvider";

const NAV = [
  { id: "services", label: "Services" },
  { id: "estimate", label: "Pricing" },
  { id: "materials", label: "Materials" },
  { id: "projects", label: "Projects" },
  { id: "insurance", label: "Insurance" },
  { id: "reviews", label: "Reviews" },
  { id: "faq", label: "FAQ" },
];

const BANNER_KEY = "np-storm-banner-2026-11";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`logo${inverted ? " logo--inverted" : ""}`}>
      <svg viewBox="0 0 32 22" aria-hidden="true" className="logo__mark">
        <path d="M2 19 L16 5 L30 19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter" />
        <rect x="21" y="3" width="4" height="8" fill="var(--ladder)" />
      </svg>
      <span className="logo__word">Northpeak</span>
    </span>
  );
}

export function Header() {
  const { openBooking } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [banner, setBanner] = useState(false);

  useEffect(() => {
    try {
      setBanner(localStorage.getItem(BANNER_KEY) !== "dismissed");
    } catch {
      setBanner(true);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for whichever section is in the upper part of the viewport
  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const dismissBanner = () => {
    setBanner(false);
    try {
      localStorage.setItem(BANNER_KEY, "dismissed");
    } catch {}
  };

  return (
    <>
      {banner && (
        <div className="storm-banner" role="region" aria-label="Storm notice">
          <div className="container storm-banner__inner">
            <CloudHail size={18} aria-hidden="true" />
            <p>
              Hail hit Aurora, Centennial and Parker on November 28. Storm inspections are free this week, usually
              within 48 hours.
            </p>
            <button
              className="storm-banner__cta"
              onClick={() => openBooking({ service: "storm", urgency: "this-week" })}
            >
              Book a storm inspection
            </button>
            <button className="icon-btn storm-banner__close" onClick={dismissBanner} aria-label="Dismiss storm notice">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container site-header__inner">
          <a href="#top" className="site-header__brand" aria-label={`${company.name} home`}>
            <Logo />
          </a>

          <nav className={`site-nav${menuOpen ? " is-open" : ""}`} aria-label="Main">
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    aria-current={active === n.id ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="site-nav__mobile-extra">
              <a className="btn btn--ghost" href={company.phoneHref}>
                <Phone size={18} aria-hidden="true" /> {company.phone}
              </a>
            </div>
          </nav>

          <div className="site-header__actions">
            <a className="site-header__phone" href={company.phoneHref}>
              <Phone size={16} aria-hidden="true" />
              <span>{company.phone}</span>
            </a>
            <button className="btn btn--primary btn--sm" onClick={() => openBooking()}>
              Book free inspection
            </button>
            <button
              className="icon-btn site-header__menu"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
