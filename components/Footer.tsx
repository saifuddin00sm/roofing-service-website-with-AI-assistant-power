"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { company, services } from "@/lib/company";
import { useApp } from "./AppProvider";
import { Logo } from "./Header";

export function Footer() {
  const { openBooking, openChat } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Not sure what your roof needs?</h2>
            <p>Start with a free inspection. You&apos;ll get photos and an honest answer, even if that answer is “nothing yet.”</p>
          </div>
          <div className="cta-band__actions">
            <button className="btn btn--dark btn--lg" onClick={() => openBooking({ service: "inspection" })}>
              Book a free inspection
            </button>
            <button className="btn btn--outline-dark btn--lg" onClick={() => openChat()}>
              Chat with Ridge
            </button>
          </div>
        </div>
      </div>

      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo inverted />
          <p>
            {company.legalName}. Family-owned and roofing the Denver metro since {company.founded}.
          </p>
          <p className="site-footer__license">
            {company.license}
            <br />
            {company.insurance}
          </p>
        </div>

        <nav aria-label="Services">
          <h3>Services</h3>
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <button className="link-btn" onClick={() => openBooking({ service: s.id })}>
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3>Contact</h3>
          <ul className="contact-list">
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={company.phoneHref}>{company.phone}</a>
            </li>
            <li>
              <Phone size={16} aria-hidden="true" />
              <span>
                24/7 emergency: <a href={company.emergencyPhoneHref}>{company.emergencyPhone}</a>
              </span>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>{company.address}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3>Office hours</h3>
          <table className="hours">
            <tbody>
              {company.hours.map((h) => (
                <tr key={h.days}>
                  <th scope="row">{h.days}</th>
                  <td>{h.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="container site-footer__base">
        <p>
          © {year} {company.legalName}
        </p>
        <p>Ridge is an AI assistant. Answers are informational; your written quote is the final word on price.</p>
      </div>
    </footer>
  );
}
