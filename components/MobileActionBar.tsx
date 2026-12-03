"use client";

import { CalendarCheck, Phone } from "lucide-react";
import { company } from "@/lib/company";
import { useApp } from "./AppProvider";

/** Thumb-reachable call and book buttons on small screens. */
export function MobileActionBar() {
  const { openBooking } = useApp();
  return (
    <div className="mobile-bar">
      <a className="btn btn--ghost-light" href={company.phoneHref}>
        <Phone size={18} aria-hidden="true" /> Call
      </a>
      <button className="btn btn--primary" onClick={() => openBooking()}>
        <CalendarCheck size={18} aria-hidden="true" /> Book inspection
      </button>
    </div>
  );
}
