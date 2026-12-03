"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { company, testimonials } from "@/lib/company";

const DISTRIBUTION = [
  { stars: 5, pct: 91 },
  { stars: 4, pct: 6 },
  { stars: 3, pct: 2 },
  { stars: 2, pct: 0 },
  { stars: 1, pct: 1 },
];

export function Testimonials() {
  const track = useRef<HTMLUListElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 20), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="section" id="reviews" aria-labelledby="reviews-title">
      <div className="container reviews">
        <div className="reviews__summary">
          <h2 id="reviews-title">What homeowners say</h2>
          <p className="reviews__score">
            {company.stats.rating}
            <span>out of 5</span>
          </p>
          <Stars rating={5} />
          <p className="reviews__count">From {company.stats.reviews} verified Google reviews</p>
          <ul className="reviews__dist" aria-label="Rating distribution">
            {DISTRIBUTION.map((d) => (
              <li key={d.stars}>
                <span>{d.stars} star</span>
                <span className="reviews__bar" aria-hidden="true">
                  <span style={{ width: `${d.pct}%` }} />
                </span>
                <span>{d.pct}%</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="reviews__carousel">
          <ul className="reviews__track" ref={track} tabIndex={0} aria-label="Customer reviews, scrollable">
            {testimonials.map((t) => (
              <li key={t.name} className="review">
                <Stars rating={t.rating} />
                <blockquote>
                  <p>{t.text}</p>
                </blockquote>
                <p className="review__who">
                  <strong>{t.name}</strong>
                  <span>
                    {t.town}, {t.project.toLowerCase()}
                  </span>
                </p>
              </li>
            ))}
          </ul>
          <div className="reviews__nav">
            <button className="icon-btn icon-btn--outline" onClick={() => scroll(-1)} aria-label="Previous reviews">
              <ChevronLeft size={20} />
            </button>
            <button className="icon-btn icon-btn--outline" onClick={() => scroll(1)} aria-label="Next reviews">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={16} fill={i < rating ? "currentColor" : "none"} aria-hidden="true" />
      ))}
    </span>
  );
}
