"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, MapPin, TriangleAlert } from "lucide-react";
import { lookupZip, serviceArea } from "@/lib/company";
import { useApp } from "./AppProvider";

/** Next weekday at least two days out, which is our standard inspection lead time. */
export function nextInspectionDate(from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + 2);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d;
}

export function ServiceArea() {
  const { openBooking, openChat, setZipCheck, zipCheck } = useApp();
  const [zip, setZip] = useState("");
  const [error, setError] = useState("");

  const check = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip)) {
      setError("Enter a 5-digit ZIP code.");
      return;
    }
    setError("");
    setZipCheck({ zip, town: lookupZip(zip) });
  };

  const next = nextInspectionDate().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <section className="section section--dark" id="area" aria-labelledby="area-title">
      <div className="container split split--center">
        <div>
          <h2 id="area-title" className="light">
            Do we cover your neighborhood?
          </h2>
          <p className="muted-light">
            Crews are based in north Denver and cover the metro from Boulder to Castle Rock.
          </p>

          <form className="zip-form" onSubmit={check} noValidate>
            <label htmlFor="zip-input" className="sr-only">
              ZIP code
            </label>
            <MapPin size={20} aria-hidden="true" className="zip-form__icon" />
            <input
              id="zip-input"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="Enter your ZIP code"
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
              aria-invalid={!!error}
              aria-describedby={error ? "zip-error" : undefined}
            />
            <button className="btn btn--primary" type="submit">
              Check ZIP
            </button>
          </form>
          {error && (
            <p className="field-error field-error--light" id="zip-error">
              {error}
            </p>
          )}

          <div aria-live="polite">
            {zipCheck && !error && (
              <div className={`zip-result${zipCheck.town ? " is-good" : " is-out"}`}>
                {zipCheck.town ? (
                  <>
                    <CircleCheck size={22} aria-hidden="true" />
                    <div>
                      <p>
                        <strong>Yes, we serve {zipCheck.town}.</strong> The next open inspection is {next}.
                      </p>
                      <button
                        className="btn btn--primary btn--sm"
                        onClick={() => openBooking({ zip: zipCheck.zip })}
                      >
                        Book that slot
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <TriangleAlert size={22} aria-hidden="true" />
                    <div>
                      <p>
                        <strong>{zipCheck.zip} is outside our usual area.</strong> We still take larger and commercial
                        jobs nearby, so send us the details.
                      </p>
                      <button
                        className="btn btn--outline-light btn--sm"
                        onClick={() => openChat(`I'm in ZIP ${zipCheck.zip}. Can you still help with my roof?`)}
                      >
                        Ask if we can help
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <ul className="town-list" aria-label="Towns we serve">
          {serviceArea.map((a) => (
            <li key={a.town} className={zipCheck?.town === a.town ? "is-match" : undefined}>
              {a.town}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
