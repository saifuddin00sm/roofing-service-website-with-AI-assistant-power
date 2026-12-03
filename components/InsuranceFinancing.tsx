"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { claimChecklist, financingPlans } from "@/lib/company";
import { monthlyPayment, usd } from "@/lib/estimate";
import { useApp } from "./AppProvider";

const CHECKLIST_KEY = "np-claim-checklist";

export function InsuranceFinancing() {
  return (
    <section className="section section--mist" id="insurance" aria-labelledby="insurance-title">
      <div className="container split">
        <ClaimChecklist />
        <Financing />
      </div>
    </section>
  );
}

function ClaimChecklist() {
  const { openBooking, openChat } = useApp();
  const [done, setDone] = useState<boolean[]>(() => claimChecklist.map(() => false));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) ?? "null");
      if (Array.isArray(saved) && saved.length === claimChecklist.length) setDone(saved);
    } catch {}
  }, []);

  const update = (next: boolean[]) => {
    setDone(next);
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
    } catch {}
  };

  const count = done.filter(Boolean).length;

  return (
    <div className="panel">
      <h2 id="insurance-title">Filing a storm damage claim</h2>
      <p>
        Work through these in order. Your progress is saved in this browser, so you can come back after the adjuster
        visit.
      </p>
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${(count / claimChecklist.length) * 100}%` }} />
      </div>
      <p className="progress__label">
        {count} of {claimChecklist.length} steps done
      </p>
      <ol className="checklist">
        {claimChecklist.map((item, i) => (
          <li key={item}>
            <label className={done[i] ? "is-done" : undefined}>
              <input
                type="checkbox"
                checked={done[i]}
                onChange={(e) => update(done.map((d, j) => (j === i ? e.target.checked : d)))}
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ol>
      <div className="panel__actions">
        <button className="btn btn--primary" onClick={() => openBooking({ service: "storm", urgency: "this-week" })}>
          Book a free storm inspection
        </button>
        <button className="btn btn--ghost" onClick={() => openChat("How does the insurance claim process work with you?")}>
          Ask about claims
        </button>
        {count > 0 && (
          <button className="btn btn--link" onClick={() => update(claimChecklist.map(() => false))}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        )}
      </div>
    </div>
  );
}

function Financing() {
  const { estimate } = useApp();
  const [amount, setAmount] = useState(15000);
  const [planId, setPlanId] = useState<(typeof financingPlans)[number]["id"]>("five");
  const touched = useRef(false);

  // Start from the midpoint of the visitor's estimate until they move the slider themselves
  useEffect(() => {
    if (estimate && !touched.current) {
      setAmount(Math.min(60000, Math.round((estimate.low + estimate.high) / 2 / 500) * 500));
    }
  }, [estimate]);

  const plan = financingPlans.find((p) => p.id === planId)!;
  const monthly = monthlyPayment(amount, plan.apr, plan.months);
  const total = monthly * plan.months;

  return (
    <div className="panel panel--dark" id="financing" aria-labelledby="financing-title">
      <h2 id="financing-title">Monthly payment calculator</h2>
      <p>Prequalify in two minutes with a soft credit check that won&apos;t affect your score.</p>

      <div className="field">
        <label htmlFor="fin-amount">
          Project cost <output htmlFor="fin-amount">{usd(amount)}</output>
        </label>
        <input
          id="fin-amount"
          type="range"
          min={2000}
          max={60000}
          step={500}
          value={amount}
          onChange={(e) => {
            touched.current = true;
            setAmount(Number(e.target.value));
          }}
        />
      </div>

      <fieldset className="field">
        <legend>Plan</legend>
        <div className="plan-list">
          {financingPlans.map((p) => (
            <label key={p.id} className={`plan${p.id === planId ? " is-active" : ""}`}>
              <input type="radio" name="plan" checked={p.id === planId} onChange={() => setPlanId(p.id)} />
              <strong>{p.name}</strong>
              <small>{p.apr === 0 ? "0% APR if paid in full within 12 months" : `${p.apr}% APR, ${p.months} payments`}</small>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="payment" aria-live="polite">
        <p className="payment__amount">
          {usd(monthly)}
          <span>/month</span>
        </p>
        <p className="payment__total">
          {usd(total)} total over {plan.months} months
          {plan.apr > 0 && `, including ${usd(total - amount)} interest`}
        </p>
      </div>
      <p className="fine-print fine-print--light">
        Example only. Rates depend on credit approval and may differ from those shown.
      </p>
    </div>
  );
}
