"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { faqs } from "@/lib/company";
import { useApp } from "./AppProvider";

export function Faq() {
  const { openChat } = useApp();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    if (!words.length) return faqs;
    return faqs.filter((f) => {
      const text = `${f.q} ${f.a}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [query]);

  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="container faq">
        <header className="section-head">
          <h2 id="faq-title">Common questions</h2>
          <p>Can&apos;t find your answer? Ridge, our AI assistant, can answer most questions instantly, day or night.</p>
        </header>

        <div className="faq__search">
          <Search size={18} aria-hidden="true" />
          <label htmlFor="faq-search" className="sr-only">
            Search questions
          </label>
          <input
            id="faq-search"
            type="search"
            placeholder="Search, for example “insurance” or “winter”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="icon-btn" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <p className="faq__count" aria-live="polite">
          {query ? `${results.length} of ${faqs.length} questions match` : `${faqs.length} questions`}
        </p>

        {results.length > 0 ? (
          <div className="faq__list">
            {results.map((f) => (
              <details key={f.q} className="faq__item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No questions match “{query}”.</p>
            <button className="btn btn--primary" onClick={() => openChat(query)}>
              Ask Ridge instead
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
