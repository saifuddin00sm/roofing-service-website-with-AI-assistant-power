"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { MaterialId, ServiceId } from "@/lib/company";
import type { EstimateResult } from "@/lib/estimate";

export interface BookingPrefill {
  service?: ServiceId;
  urgency?: "emergency" | "this-week" | "flexible";
  zip?: string;
  notes?: string;
}

interface Toast {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
}

interface AppState {
  bookingOpen: boolean;
  bookingPrefill: BookingPrefill;
  openBooking: (prefill?: BookingPrefill) => void;
  closeBooking: () => void;

  chatOpen: boolean;
  chatDraft: string | null;
  openChat: (message?: string) => void;
  closeChat: () => void;
  consumeChatDraft: () => string | null;

  visualizer: { material: MaterialId; colorIndex: number };
  setVisualizer: (v: { material: MaterialId; colorIndex: number }) => void;

  estimate: EstimateResult | null;
  setEstimate: (e: EstimateResult | null) => void;

  zipCheck: { zip: string; town: string | null } | null;
  setZipCheck: (z: { zip: string; town: string | null } | null) => void;

  toasts: Toast[];
  toast: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState<string | null>(null);
  const [visualizer, setVisualizer] = useState<{ material: MaterialId; colorIndex: number }>({
    material: "impact",
    colorIndex: 1,
  });
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [zipCheck, setZipCheck] = useState<{ zip: string; town: string | null } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (message: string, tone: Toast["tone"] = "info") => {
      const id = ++toastId.current;
      setToasts((t) => [...t.slice(-2), { id, message, tone }]);
      setTimeout(() => dismissToast(id), 5000);
    },
    [dismissToast]
  );

  const openBooking = useCallback((prefill: BookingPrefill = {}) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  }, []);

  const openChat = useCallback((message?: string) => {
    if (message) setChatDraft(message);
    setChatOpen(true);
  }, []);

  const consumeChatDraft = useCallback(() => {
    const d = chatDraft;
    setChatDraft(null);
    return d;
  }, [chatDraft]);

  const value = useMemo<AppState>(
    () => ({
      bookingOpen,
      bookingPrefill,
      openBooking,
      closeBooking: () => setBookingOpen(false),
      chatOpen,
      chatDraft,
      openChat,
      closeChat: () => setChatOpen(false),
      consumeChatDraft,
      visualizer,
      setVisualizer,
      estimate,
      setEstimate,
      zipCheck,
      setZipCheck,
      toasts,
      toast,
      dismissToast,
    }),
    [bookingOpen, bookingPrefill, openBooking, chatOpen, chatDraft, openChat, consumeChatDraft, visualizer, estimate, zipCheck, toasts, toast, dismissToast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

export function scrollToId(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
