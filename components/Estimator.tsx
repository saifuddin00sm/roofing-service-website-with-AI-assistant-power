"use client";

import { useEffect, useMemo, useState } from "react";
import { materials, type MaterialId } from "@/lib/company";
import {
  complexityOptions,
  estimateRoof,
  pitchOptions,
  usd,
  type Complexity,
  type EstimateInput,
  type Pitch,
} from "@/lib/estimate";
import { scrollToId, useApp } from "./AppProvider";

export function Estimator() {
  const { visualizer, setEstimate, openBooking, openChat } = useApp();
  const [input, setInput] = useState<EstimateInput>({
    homeSqft: 2000,
    stories: 2,
    pitch: "medium",
    material: visualizer.material,
    layers: 1,
    complexity: "moderate",
    gutters: false,
  });

  // Follow the hero visualizer when the visitor picks a different material there
  useEffect(() => {
    setInput((i) => ({ ...i, material: visualizer.material }));
  }, [visualizer.material]);

  const result = useMemo(() => estimateRoof(input), [input]);

  useEffect(() => {
    setEstimate(result);
  }, [result, setEstimate]);

  const set = <K extends keyof EstimateInput>(key: K, value: EstimateInput[K]) =>
    setInput((i) => ({ ...i, [key]: value }));

  // Scale the range bar against the most expensive material so options are comparable
  const scaleMax = useMemo(() => {
    const top = estimateRoof({ ...input, material: "metal" }).high;
    return Math.max(top, result.high) * 1.05;
  }, [input, result.high]);

  return (
    <section className="section section--dark" id="estimate" aria-labelledby="estimate-title">
      <div className="container">
        <header className="section-head section-head--light">
          <h2 id="estimate-title">What will a new roof cost?</h2>
          <p>
            A range based on Denver-metro installed pricing. Your written quote comes after a free inspection, and it
            won&apos;t include surprise line items.
          </p>
        </header>

        <div className="estimator">
          <form className="estimator__form" onSubmit={(e) => e.preventDefault()}>
            <div className="field">
              <label htmlFor="est-sqft">
                Home size <output htmlFor="est-sqft">{input.homeSqft.toLocaleString()} sq ft</output>
              </label>
              <input
                id="est-sqft"
                type="range"
                min={800}
                max={6000}
                step={50}
                value={input.homeSqft}
                onChange={(e) => set("homeSqft", Number(e.target.value))}
              />
            </div>

            <fieldset className="field">
              <legend>Stories</legend>
              <div className="segmented">
                {([1, 2, 3] as const).map((n) => (
                  <label key={n} className={input.stories === n ? "is-active" : ""}>
                    <input type="radio" name="stories" checked={input.stories === n} onChange={() => set("stories", n)} />
                    {n}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="field">
              <legend>Roof steepness</legend>
              <div className="option-grid">
                {pitchOptions.map((p) => (
                  <label key={p.id} className={`option${input.pitch === p.id ? " is-active" : ""}`}>
                    <input
                      type="radio"
                      name="pitch"
                      checked={input.pitch === p.id}
                      onChange={() => set("pitch", p.id as Pitch)}
                    />
                    <PitchIcon pitch={p.id} />
                    <strong>{p.label}</strong>
                    <small>{p.hint}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="field-row">
              <div className="field">
                <label htmlFor="est-material">Material</label>
                <select
                  id="est-material"
                  value={input.material}
                  onChange={(e) => set("material", e.target.value as MaterialId)}
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="est-layers">Existing layers to remove</label>
                <select
                  id="est-layers"
                  value={input.layers}
                  onChange={(e) => set("layers", Number(e.target.value) as 1 | 2 | 3)}
                >
                  <option value={1}>1 layer</option>
                  <option value={2}>2 layers</option>
                  <option value={3}>3 layers</option>
                </select>
              </div>
            </div>

            <fieldset className="field">
              <legend>Roof shape</legend>
              <div className="segmented segmented--wide">
                {complexityOptions.map((c) => (
                  <label key={c.id} className={input.complexity === c.id ? "is-active" : ""} title={c.hint}>
                    <input
                      type="radio"
                      name="complexity"
                      checked={input.complexity === c.id}
                      onChange={() => set("complexity", c.id as Complexity)}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
              <small className="field__hint">{complexityOptions.find((c) => c.id === input.complexity)!.hint}</small>
            </fieldset>

            <label className="toggle">
              <input type="checkbox" checked={input.gutters} onChange={(e) => set("gutters", e.target.checked)} />
              <span className="toggle__track" aria-hidden="true" />
              Replace gutters too
            </label>
          </form>

          <div className="estimator__result" aria-live="polite">
            <p className="estimator__label">Estimated installed cost</p>
            <p className="estimator__range">
              {usd(result.low)}
              <span> to </span>
              {usd(result.high)}
            </p>
            <div className="range-bar" aria-hidden="true">
              <span
                style={{
                  left: `${(result.low / scaleMax) * 100}%`,
                  width: `${((result.high - result.low) / scaleMax) * 100}%`,
                }}
              />
            </div>
            <p className="estimator__squares">
              About <strong>{result.squares} squares</strong> ({result.roofSqft.toLocaleString()} sq ft of roof surface)
            </p>

            <table className="breakdown">
              <caption className="sr-only">Cost breakdown</caption>
              <tbody>
                {result.breakdown.map((b) => (
                  <tr key={b.label}>
                    <th scope="row">{b.label}</th>
                    <td>{b.low === b.high ? usd(b.low) : `${usd(b.low)} – ${usd(b.high)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="estimator__note">
              Storm damage? If insurance approves your claim, you typically pay only your deductible.
            </p>

            <div className="estimator__actions">
              <button
                className="btn btn--primary"
                onClick={() =>
                  openBooking({
                    service: "replacement",
                    notes: `Estimator: ~${result.squares} squares, ${materials.find((m) => m.id === input.material)!.name}, ${usd(result.low)}–${usd(result.high)}`,
                  })
                }
              >
                Get an exact quote
              </button>
              <button className="btn btn--outline-light" onClick={() => scrollToId("financing")}>
                See monthly payments
              </button>
              <button
                className="btn btn--link-light"
                onClick={() => openChat("Can you explain my roof estimate and what could change the price?")}
              >
                Ask Ridge about this estimate
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PitchIcon({ pitch }: { pitch: Pitch }) {
  const rise = { low: 6, medium: 10, steep: 15, "very-steep": 20 }[pitch];
  return (
    <svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true" className="option__icon">
      <path d={`M2 22 L20 ${22 - rise} L38 22`} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
