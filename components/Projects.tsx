"use client";

import { useState, type CSSProperties } from "react";
import { getMaterial, projects, type Project } from "@/lib/company";
import { RoofScene } from "./RoofScene";

const FILTERS: { id: Project["category"] | "all"; label: string }[] = [
  { id: "all", label: "All projects" },
  { id: "storm", label: "Storm damage" },
  { id: "replacement", label: "Replacements" },
  { id: "repair", label: "Repairs" },
  { id: "commercial", label: "Commercial" },
];

export function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [selectedId, setSelectedId] = useState(projects[0].id);
  const [split, setSplit] = useState(50);

  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  const selected = projects.find((p) => p.id === selectedId)!;
  const material = getMaterial(selected.material);
  const color = material.colors[selected.colorIndex];
  const before =
    selected.kind === "commercial"
      ? { texture: "membrane" as const, color: "#8F948F" }
      : { texture: "shingle" as const, color: "#7A776F" };

  const choose = (id: string) => {
    setSelectedId(id);
    setSplit(50);
  };

  return (
    <section className="section section--mist" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <header className="section-head">
          <h2 id="projects-title">Recent projects</h2>
          <p>Drag the handle to compare each roof before and after our crew finished.</p>
        </header>

        <div className="filter-row" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`chip chip--light${filter === f.id ? " is-active" : ""}`}
              aria-pressed={filter === f.id}
              onClick={() => {
                setFilter(f.id);
                const first = f.id === "all" ? projects[0] : projects.find((p) => p.category === f.id);
                if (first) choose(first.id);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="projects">
          <div className="compare-slider" style={{ "--split": `${split}%` } as CSSProperties}>
            <RoofScene
              texture={before.texture}
              color={before.color}
              kind={selected.kind}
              damaged
              title={`Before: damaged roof on the ${selected.title.toLowerCase()} project`}
              className="compare-slider__img"
            />
            <div className="compare-slider__after">
              <RoofScene
                texture={material.texture}
                color={color.hex}
                kind={selected.kind}
                title={`After: new ${material.name.toLowerCase()} roof`}
                className="compare-slider__img"
              />
            </div>
            <span className="compare-slider__tag compare-slider__tag--before">Before</span>
            <span className="compare-slider__tag compare-slider__tag--after">After</span>
            <span className="compare-slider__handle" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Before and after comparison. Move right to see more of the original roof."
            />
          </div>

          <ul className="project-list">
            {visible.map((p) => (
              <li key={p.id}>
                <button
                  className={`project-card${p.id === selectedId ? " is-active" : ""}`}
                  aria-pressed={p.id === selectedId}
                  onClick={() => choose(p.id)}
                >
                  <strong>{p.title}</strong>
                  <span className="project-card__meta">
                    {p.town}, {p.year}
                    {p.insurance && <span className="tag tag--good">Insurance claim</span>}
                  </span>
                  {p.id === selectedId && (
                    <span className="project-card__detail">
                      {p.scope} <em>Completed in {p.duration}.</em>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
