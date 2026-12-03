"use client";

import { Phone, Star } from "lucide-react";
import { company, getMaterial, pitchedMaterials } from "@/lib/company";
import { RoofScene } from "./RoofScene";
import { scrollToId, useApp } from "./AppProvider";

export function Hero() {
  const { openBooking, visualizer, setVisualizer } = useApp();
  const material = getMaterial(visualizer.material);
  const color = material.colors[visualizer.colorIndex] ?? material.colors[0];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            Denver roofs, repaired and replaced right.
          </h1>
          <p className="hero__lede">
            Free inspections within 48 hours, insurance claims handled start to finish, and a 25-year workmanship
            warranty on every replacement.
          </p>
          <div className="hero__actions">
            <button className="btn btn--primary btn--lg" onClick={() => openBooking()}>
              Book a free inspection
            </button>
            <button className="btn btn--outline-light btn--lg" onClick={() => scrollToId("estimate")}>
              Estimate my roof cost
            </button>
          </div>
          <a className="hero__emergency" href={company.emergencyPhoneHref}>
            <Phone size={16} aria-hidden="true" />
            Leaking right now? Our emergency line is open 24/7: <strong>{company.emergencyPhone}</strong>
          </a>

          <dl className="hero__proof">
            <div>
              <dt>
                <Star size={14} aria-hidden="true" fill="currentColor" /> {company.stats.rating}
              </dt>
              <dd>{company.stats.reviews} Google reviews</dd>
            </div>
            <div>
              <dt>{company.stats.roofs.toLocaleString()}+</dt>
              <dd>roofs since {company.founded}</dd>
            </div>
            <div>
              <dt>25 yr</dt>
              <dd>workmanship warranty</dd>
            </div>
          </dl>
        </div>

        <figure className="visualizer" aria-labelledby="visualizer-caption">
          <div className="visualizer__stage">
            <RoofScene
              texture={material.texture}
              color={color.hex}
              title={`House with a ${color.name.toLowerCase()} ${material.name.toLowerCase()} roof`}
              className="visualizer__svg"
            />
          </div>
          <figcaption id="visualizer-caption" className="visualizer__controls">
            <div className="visualizer__head">
              <h2 className="visualizer__title">Try a roof on this house</h2>
              <dl className="visualizer__meta">
                <div>
                  <dt>Lifespan</dt>
                  <dd>{material.lifespan}</dd>
                </div>
                <div>
                  <dt>Hail rating</dt>
                  <dd>{material.hail}</dd>
                </div>
                <div>
                  <dt>Installed, per square</dt>
                  <dd>
                    ${material.costPerSquare[0]}–${material.costPerSquare[1]}
                  </dd>
                </div>
              </dl>
            </div>

            <fieldset className="visualizer__group">
              <legend className="sr-only">Material</legend>
              <div className="chip-row">
                {pitchedMaterials.map((m) => (
                  <label key={m.id} className={`chip${m.id === material.id ? " is-active" : ""}`}>
                    <input
                      type="radio"
                      name="vis-material"
                      value={m.id}
                      checked={m.id === material.id}
                      onChange={() => setVisualizer({ material: m.id, colorIndex: 0 })}
                    />
                    {m.name.replace(" shingle", "")}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="visualizer__group visualizer__colors">
              <legend>
                Color: <strong>{color.name}</strong>
              </legend>
              <div className="swatch-row">
                {material.colors.map((c, i) => (
                  <label key={c.name} className="swatch" title={c.name}>
                    <input
                      type="radio"
                      name="vis-color"
                      checked={i === visualizer.colorIndex}
                      onChange={() => setVisualizer({ material: material.id, colorIndex: i })}
                    />
                    <span style={{ background: c.hex }} aria-hidden="true" />
                    <span className="sr-only">{c.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
