"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Building2, Check, ClipboardCheck, CloudHail, Droplets, House, Waves } from "lucide-react";
import { services, type ServiceId } from "@/lib/company";
import { useApp } from "./AppProvider";

const ICONS: Record<ServiceId, typeof House> = {
  replacement: House,
  repair: Droplets,
  storm: CloudHail,
  inspection: ClipboardCheck,
  gutters: Waves,
  commercial: Building2,
};

export function Services() {
  const { openBooking, openChat } = useApp();
  const [activeId, setActiveId] = useState<ServiceId>("replacement");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = services.find((s) => s.id === activeId)!;

  // Arrow-key navigation between tabs, per the WAI-ARIA tabs pattern
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!delta && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? services.length - 1 : (index + delta + services.length) % services.length;
    setActiveId(services[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="container">
        <header className="section-head">
          <h2 id="services-title">What we do</h2>
          <p>
            One crew for the whole exterior envelope, from a single cracked pipe boot to a 20,000 sq ft warehouse.
          </p>
        </header>

        <div className="services">
          <div className="services__tabs" role="tablist" aria-label="Services" aria-orientation="vertical">
            {services.map((s, i) => {
              const Icon = ICONS[s.id];
              const selected = s.id === activeId;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${s.id}`}
                  tabIndex={selected ? 0 : -1}
                  className="services__tab"
                  onClick={() => setActiveId(s.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  <Icon size={22} aria-hidden="true" />
                  <span>
                    <strong>{s.name}</strong>
                    <small>{s.short}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="services__panel"
            role="tabpanel"
            id={`panel-${active.id}`}
            aria-labelledby={`tab-${active.id}`}
            key={active.id}
          >
            <h3>{active.name}</h3>
            <p className="services__desc">{active.description}</p>
            <div className="services__facts">
              <div>
                <span>Starting at</span>
                <strong>{active.priceFrom}</strong>
              </div>
              <div>
                <span>Typical timeline</span>
                <strong>{active.timeline}</strong>
              </div>
            </div>
            <h4>Included</h4>
            <ul className="check-list">
              {active.includes.map((item) => (
                <li key={item}>
                  <Check size={18} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="services__actions">
              <button
                className="btn btn--primary"
                onClick={() =>
                  openBooking({ service: active.id, urgency: active.id === "repair" ? "this-week" : undefined })
                }
              >
                Book {active.id === "inspection" ? "an inspection" : "a free estimate"}
              </button>
              <button
                className="btn btn--ghost"
                onClick={() => openChat(`I have a question about ${active.name.toLowerCase()}.`)}
              >
                Ask Ridge about {active.name.toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
