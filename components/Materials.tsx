"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { materials, type Material } from "@/lib/company";
import { scrollToId, useApp } from "./AppProvider";

type SortKey = "cost" | "lifespan" | "name";

const lifespanMin = (m: Material) => parseInt(m.lifespan, 10);

export function Materials() {
  const { setVisualizer, visualizer } = useApp();
  const [sort, setSort] = useState<SortKey>("cost");
  const [hailOnly, setHailOnly] = useState(false);

  const rows = useMemo(() => {
    const list = hailOnly ? materials.filter((m) => m.hail.startsWith("Class 4")) : [...materials];
    return list.sort((a, b) =>
      sort === "cost"
        ? a.costPerSquare[0] - b.costPerSquare[0]
        : sort === "lifespan"
          ? lifespanMin(b) - lifespanMin(a)
          : a.name.localeCompare(b.name)
    );
  }, [sort, hailOnly]);

  const preview = (m: Material) => {
    setVisualizer({ material: m.id, colorIndex: 0 });
    scrollToId("top");
  };

  return (
    <section className="section" id="materials" aria-labelledby="materials-title">
      <div className="container">
        <header className="section-head">
          <h2 id="materials-title">Compare roofing materials</h2>
          <p>
            Hail is the deciding factor along the Front Range. Class 4 materials survive 2-inch hailstones in lab tests,
            and several Colorado insurers discount premiums for them.
          </p>
        </header>

        <div className="table-tools">
          <label className="field field--inline">
            <ArrowDownUp size={16} aria-hidden="true" />
            <span>Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="cost">Lowest cost</option>
              <option value="lifespan">Longest lifespan</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label className="toggle toggle--dark">
            <input type="checkbox" checked={hailOnly} onChange={(e) => setHailOnly(e.target.checked)} />
            <span className="toggle__track" aria-hidden="true" />
            Class 4 hail rated only
          </label>
        </div>

        <div className="table-wrap" tabIndex={0} role="region" aria-label="Materials comparison">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col">Material</th>
                <th scope="col">Installed per square</th>
                <th scope="col">Lifespan</th>
                <th scope="col">Wind</th>
                <th scope="col">Hail</th>
                <th scope="col">Best for</th>
                <th scope="col">
                  <span className="sr-only">Preview</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className={m.id === visualizer.material ? "is-current" : undefined}>
                  <th scope="row">
                    <span className="compare__swatches" aria-hidden="true">
                      {m.colors.slice(0, 3).map((c) => (
                        <span key={c.hex} style={{ background: c.hex }} />
                      ))}
                    </span>
                    {m.name}
                  </th>
                  <td>
                    ${m.costPerSquare[0].toLocaleString()}–${m.costPerSquare[1].toLocaleString()}
                  </td>
                  <td>{m.lifespan}</td>
                  <td>{m.wind}</td>
                  <td>
                    <span className={m.hail.startsWith("Class 4") ? "tag tag--good" : "tag"}>{m.hail}</span>
                  </td>
                  <td className="compare__best">{m.bestFor}</td>
                  <td>
                    {m.texture !== "membrane" && (
                      <button className="btn btn--ghost btn--sm" onClick={() => preview(m)}>
                        Preview<span className="sr-only"> {m.name} on the house</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine-print">
          A square is 100 sq ft of roof surface. Prices include labor, underlayment, flashing and ventilation, and
          reflect 2026 Denver-metro installs.
        </p>
      </div>
    </section>
  );
}
