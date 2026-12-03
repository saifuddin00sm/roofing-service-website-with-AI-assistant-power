"use client";

import { CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { useApp } from "./AppProvider";

const ICONS = { info: Info, success: CircleCheck, error: TriangleAlert };

export function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="toaster" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => {
        const Icon = ICONS[t.tone];
        return (
          <div key={t.id} className={`toast toast--${t.tone}`} role={t.tone === "error" ? "alert" : "status"}>
            <Icon size={18} aria-hidden="true" />
            <p>{t.message}</p>
            <button className="icon-btn" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
