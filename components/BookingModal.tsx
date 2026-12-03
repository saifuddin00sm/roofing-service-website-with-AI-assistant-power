"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { CalendarPlus, Camera, Check, ChevronLeft, LoaderCircle, Phone, TriangleAlert, X } from "lucide-react";
import { company, lookupZip, services, timeSlots, urgencyOptions, type ServiceId } from "@/lib/company";
import { useApp } from "./AppProvider";

const STEPS = ["Service", "Property", "Schedule", "Contact"] as const;
const DRAFT_KEY = "np-booking-draft";
const MAX_PHOTOS = 6;
const SLOT_HOURS: [number, number][] = [
  [8, 10],
  [10, 12],
  [12, 14],
  [14, 16],
];

interface Form {
  service: ServiceId | "";
  urgency: string;
  address: string;
  zip: string;
  propertyType: string;
  roofAge: string;
  insuranceClaim: string;
  date: string;
  slot: string;
  name: string;
  phone: string;
  email: string;
  contactMethod: string;
  notes: string;
  consent: boolean;
  website: string;
}

const EMPTY: Form = {
  service: "",
  urgency: "",
  address: "",
  zip: "",
  propertyType: "Single-family home",
  roofAge: "Not sure",
  insuranceClaim: "Not sure",
  date: "",
  slot: "",
  name: "",
  phone: "",
  email: "",
  contactMethod: "Call",
  notes: "",
  consent: false,
  website: "",
};

type Errors = Partial<Record<keyof Form, string>>;

const FIELD_STEP: Partial<Record<keyof Form, number>> = {
  service: 0,
  urgency: 0,
  address: 1,
  zip: 1,
  date: 2,
  slot: 2,
  name: 3,
  phone: 3,
  email: 3,
  consent: 3,
};

function validateStep(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!f.service) e.service = "Choose what you need help with.";
    if (!f.urgency) e.urgency = "Choose how soon you need us.";
  }
  if (step === 1) {
    if (f.address.trim().length < 5) e.address = "Enter the street address of the property.";
    if (!/^\d{5}$/.test(f.zip)) e.zip = "Enter a 5-digit ZIP code.";
  }
  if (step === 2) {
    if (!f.date) e.date = "Pick a day.";
    if (!f.slot) e.slot = "Pick a time window.";
  }
  if (step === 3) {
    if (f.name.trim().length < 2) e.name = "Enter your name.";
    if (f.phone.replace(/\D/g, "").length !== 10) e.phone = "Enter a 10-digit phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address.";
    if (!f.consent) e.consent = "Check this box so we can contact you about the appointment.";
  }
  return e;
}

function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function availableDates(emergency: boolean) {
  const days: Date[] = [];
  const d = new Date();
  if (!emergency) d.setDate(d.getDate() + 1);
  while (days.length < 12) {
    if (d.getDay() !== 0 || emergency) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function downloadIcs(form: Form, reference: string) {
  const [y, m, d] = form.date.split("-").map(Number);
  const [startH, endH] = SLOT_HOURS[timeSlots.indexOf(form.slot)] ?? [8, 10];
  const stamp = (h: number) => `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}T${String(h).padStart(2, "0")}0000`;
  const service = services.find((s) => s.id === form.service)?.name ?? "Roof inspection";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Northpeak Roofing//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${reference}@northpeakroofing.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;TZID=America/Denver:${stamp(startH)}`,
    `DTEND;TZID=America/Denver:${stamp(endH)}`,
    `SUMMARY:${company.name}: ${service}`,
    `LOCATION:${form.address.replace(/,/g, "\\,")} ${form.zip}`,
    `DESCRIPTION:Arrival window ${form.slot}. Reference ${reference}. Questions? Call ${company.phone}.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `northpeak-${reference}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export function BookingModal() {
  const { bookingOpen, bookingPrefill, closeBooking, toast } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<{ reference: string; inServiceArea: boolean } | null>(null);

  // Open and close the native dialog in step with app state
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (bookingOpen && !el.open) {
      let draft: Partial<Form> = {};
      try {
        draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "{}");
      } catch {}
      setForm((f) => ({ ...(done ? EMPTY : f), ...draft, ...bookingPrefill, consent: false }));
      if (done) {
        photos.forEach((p) => URL.revokeObjectURL(p.url));
        setPhotos([]);
      }
      setDone(null);
      setErrors({});
      setStep(bookingPrefill.service && bookingPrefill.urgency ? 1 : 0);
      el.showModal();
    } else if (!bookingOpen && el.open) {
      el.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingOpen]);

  // Keep an unsent draft (without photos or consent) in this browser
  useEffect(() => {
    if (!bookingOpen || done) return;
    try {
      const { consent: _c, website: _w, ...rest } = form;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch {}
  }, [form, bookingOpen, done]);

  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const emergency = form.urgency === "emergency";
  const dates = useMemo(() => availableDates(emergency), [emergency]);
  const zipTown = /^\d{5}$/.test(form.zip) ? lookupZip(form.zip) : undefined;

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const next = () => {
    const e = validateStep(step, form);
    setErrors(e);
    if (Object.keys(e).length) {
      dialog.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStep((s) => s + 1);
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const images = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const room = MAX_PHOTOS - photos.length;
    if (images.length > room) toast(`You can attach up to ${MAX_PHOTOS} photos.`, "error");
    setPhotos((p) => [...p, ...images.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const removePhoto = (i: number) =>
    setPhotos((p) => {
      URL.revokeObjectURL(p[i].url);
      return p.filter((_, j) => j !== i);
    });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    const v = validateStep(step, form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, photoNames: photos.map((p) => p.file.name) }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) {
          setErrors(data.fields);
          const first = Object.keys(data.fields)[0] as keyof Form;
          setStep(FIELD_STEP[first] ?? 0);
        }
        setSubmitError(data.error ?? "We couldn't send your request. Try again or call us.");
        return;
      }
      setDone({ reference: data.reference, inServiceArea: data.inServiceArea });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      toast(`Inspection booked. Reference ${data.reference}.`, "success");
    } catch {
      setSubmitError(`We couldn't reach the server. Call ${company.phone} and we'll book you by phone.`);
    } finally {
      setSubmitting(false);
    }
  };

  const err = (key: keyof Form) =>
    errors[key] ? (
      <p className="field-error" id={`bk-${key}-error`}>
        {errors[key]}
      </p>
    ) : null;
  const invalid = (key: keyof Form) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `bk-${key}-error` : undefined,
  });

  const selectedDate = form.date ? new Date(`${form.date}T12:00:00`) : null;

  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby="booking-title"
      onClose={closeBooking}
      onClick={(e) => e.target === dialog.current && closeBooking()}
    >
      <div className="modal__inner">
        <header className="modal__head">
          <h2 id="booking-title">{done ? "You're booked" : "Book a free inspection"}</h2>
          <button className="icon-btn" onClick={closeBooking} aria-label="Close booking form">
            <X size={22} />
          </button>
        </header>

        {done ? (
          <div className="booked">
            <div className="booked__icon" aria-hidden="true">
              <Check size={32} />
            </div>
            <p className="booked__ref">
              Reference <strong>{done.reference}</strong>
            </p>
            <p>
              We&apos;ll {form.contactMethod === "Email" ? "email" : form.contactMethod === "Text" ? "text" : "call"} you
              within one business hour to confirm your{" "}
              <strong>
                {selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })},{" "}
                {form.slot}
              </strong>{" "}
              arrival window at {form.address}.
            </p>
            {!done.inServiceArea && (
              <p className="notice">
                Your ZIP is outside our usual service area. The office will confirm whether we can take the job.
              </p>
            )}
            <div className="booked__actions">
              <button className="btn btn--ghost" onClick={() => downloadIcs(form, done.reference)}>
                <CalendarPlus size={18} aria-hidden="true" /> Add to calendar
              </button>
              <button className="btn btn--primary" onClick={closeBooking}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <ol className="stepper" aria-label="Booking progress">
              {STEPS.map((s, i) => (
                <li
                  key={s}
                  className={i === step ? "is-current" : i < step ? "is-done" : undefined}
                  aria-current={i === step ? "step" : undefined}
                >
                  <span aria-hidden="true">{i < step ? <Check size={14} /> : i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>

            <div className="modal__body">
              {step === 0 && (
                <>
                  <fieldset className="field">
                    <legend>What do you need?</legend>
                    <div role="radiogroup" className="tile-grid" {...invalid("service")} tabIndex={-1}>
                      {services.map((s) => (
                        <label key={s.id} className={`tile${form.service === s.id ? " is-active" : ""}`}>
                          <input
                            type="radio"
                            name="service"
                            checked={form.service === s.id}
                            onChange={() => set("service", s.id)}
                          />
                          <strong>{s.name}</strong>
                          <small>{s.priceFrom.startsWith("$") ? `From ${s.priceFrom}` : s.priceFrom}</small>
                        </label>
                      ))}
                    </div>
                    {err("service")}
                  </fieldset>

                  <fieldset className="field">
                    <legend>How soon?</legend>
                    <div role="radiogroup" className="tile-grid tile-grid--3" {...invalid("urgency")} tabIndex={-1}>
                      {urgencyOptions.map((u) => (
                        <label key={u.id} className={`tile${form.urgency === u.id ? " is-active" : ""}`}>
                          <input
                            type="radio"
                            name="urgency"
                            checked={form.urgency === u.id}
                            onChange={() => {
                              set("urgency", u.id);
                              set("date", "");
                            }}
                          />
                          <strong>{u.label}</strong>
                          <small>{u.hint}</small>
                        </label>
                      ))}
                    </div>
                    {err("urgency")}
                  </fieldset>

                  {emergency && (
                    <div className="notice notice--alert" role="alert">
                      <TriangleAlert size={20} aria-hidden="true" />
                      <p>
                        Water coming in? Call our 24/7 line now at{" "}
                        <a href={company.emergencyPhoneHref}>{company.emergencyPhone}</a>. We can usually tarp within 4
                        hours. Finish this form too so the crew has your details.
                      </p>
                    </div>
                  )}
                </>
              )}

              {step === 1 && (
                <>
                  <div className="field">
                    <label htmlFor="bk-address">Property address</label>
                    <input
                      id="bk-address"
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      {...invalid("address")}
                    />
                    {err("address")}
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="bk-zip">ZIP code</label>
                      <input
                        id="bk-zip"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={5}
                        value={form.zip}
                        onChange={(e) => set("zip", e.target.value.replace(/\D/g, ""))}
                        {...invalid("zip")}
                      />
                      {err("zip")}
                      {zipTown !== undefined && !errors.zip && (
                        <p className={`field__hint ${zipTown ? "is-good" : "is-warn"}`}>
                          {zipTown ? `${zipTown}, in our service area` : "Outside our usual area. We'll confirm by phone."}
                        </p>
                      )}
                    </div>
                    <div className="field">
                      <label htmlFor="bk-type">Property type</label>
                      <select id="bk-type" value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
                        <option>Single-family home</option>
                        <option>Townhome or duplex</option>
                        <option>Multifamily building</option>
                        <option>Commercial building</option>
                      </select>
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="bk-age">Roof age</label>
                      <select id="bk-age" value={form.roofAge} onChange={(e) => set("roofAge", e.target.value)}>
                        <option>Under 10 years</option>
                        <option>10–20 years</option>
                        <option>Over 20 years</option>
                        <option>Not sure</option>
                      </select>
                    </div>
                    <fieldset className="field">
                      <legend>Filing an insurance claim?</legend>
                      <div className="segmented">
                        {["Yes", "No", "Not sure"].map((o) => (
                          <label key={o} className={form.insuranceClaim === o ? "is-active" : ""}>
                            <input
                              type="radio"
                              name="claim"
                              checked={form.insuranceClaim === o}
                              onChange={() => set("insuranceClaim", o)}
                            />
                            {o}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <fieldset className="field">
                    <legend>Day</legend>
                    <div role="radiogroup" className="date-strip" {...invalid("date")} tabIndex={-1}>
                      {dates.map((d) => {
                        const iso = toIsoDate(d);
                        return (
                          <label key={iso} className={`date-chip${form.date === iso ? " is-active" : ""}`}>
                            <input type="radio" name="date" checked={form.date === iso} onChange={() => set("date", iso)} />
                            <small>{d.toLocaleDateString("en-US", { weekday: "short" })}</small>
                            <strong>{d.getDate()}</strong>
                            <small>{d.toLocaleDateString("en-US", { month: "short" })}</small>
                          </label>
                        );
                      })}
                    </div>
                    {err("date")}
                  </fieldset>

                  <fieldset className="field">
                    <legend>Arrival window</legend>
                    <div role="radiogroup" className="segmented segmented--wrap" {...invalid("slot")} tabIndex={-1}>
                      {timeSlots.map((t) => (
                        <label key={t} className={form.slot === t ? "is-active" : ""}>
                          <input type="radio" name="slot" checked={form.slot === t} onChange={() => set("slot", t)} />
                          {t}
                        </label>
                      ))}
                    </div>
                    {err("slot")}
                  </fieldset>

                  <div className="field">
                    <span className="field__label">Photos of the damage (optional)</span>
                    <label
                      className={`dropzone${dragging ? " is-dragging" : ""}`}
                      onDragOver={(e: DragEvent) => {
                        e.preventDefault();
                        setDragging(true);
                      }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(e: DragEvent) => {
                        e.preventDefault();
                        setDragging(false);
                        addPhotos(e.dataTransfer.files);
                      }}
                    >
                      <Camera size={22} aria-hidden="true" />
                      <span>
                        <strong>Add photos</strong> or drag them here. Ceiling stains, missing shingles and dented
                        gutters all help.
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          addPhotos(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {photos.length > 0 && (
                      <ul className="thumbs">
                        {photos.map((p, i) => (
                          <li key={p.url}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.url} alt={`Attached photo ${i + 1}`} />
                            <button
                              type="button"
                              className="thumbs__remove"
                              onClick={() => removePhoto(i)}
                              aria-label={`Remove photo ${i + 1}`}
                            >
                              <X size={14} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="bk-name">Full name</label>
                      <input
                        id="bk-name"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        {...invalid("name")}
                      />
                      {err("name")}
                    </div>
                    <div className="field">
                      <label htmlFor="bk-phone">Phone</label>
                      <input
                        id="bk-phone"
                        type="tel"
                        autoComplete="tel-national"
                        value={form.phone}
                        onChange={(e) => set("phone", formatPhone(e.target.value))}
                        {...invalid("phone")}
                      />
                      {err("phone")}
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="bk-email">Email</label>
                      <input
                        id="bk-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        {...invalid("email")}
                      />
                      {err("email")}
                    </div>
                    <fieldset className="field">
                      <legend>Best way to reach you</legend>
                      <div className="segmented">
                        {["Call", "Text", "Email"].map((o) => (
                          <label key={o} className={form.contactMethod === o ? "is-active" : ""}>
                            <input
                              type="radio"
                              name="contact"
                              checked={form.contactMethod === o}
                              onChange={() => set("contactMethod", o)}
                            />
                            {o}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                  <div className="field">
                    <label htmlFor="bk-notes">Anything else we should know? (optional)</label>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      placeholder="Gate code, dogs in the yard, where the leak shows up…"
                    />
                  </div>
                  {/* Honeypot: hidden from people, tempting to bots */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    className="hp"
                    value={form.website}
                    onChange={(e) => set("website", e.target.value)}
                    aria-hidden="true"
                  />
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      {...invalid("consent")}
                    />
                    <span>
                      {company.name} may contact me by phone, text or email about this request. No marketing lists.
                    </span>
                  </label>
                  {err("consent")}

                  <div className="summary">
                    <h3>Summary</h3>
                    <dl>
                      <dt>Service</dt>
                      <dd>{services.find((s) => s.id === form.service)?.name}</dd>
                      <dt>Where</dt>
                      <dd>
                        {form.address}, {form.zip}
                      </dd>
                      <dt>When</dt>
                      <dd>
                        {selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })},{" "}
                        {form.slot}
                      </dd>
                      {photos.length > 0 && (
                        <>
                          <dt>Photos</dt>
                          <dd>{photos.length} attached</dd>
                        </>
                      )}
                    </dl>
                  </div>
                </>
              )}
            </div>

            {submitError && (
              <p className="notice notice--alert modal__error" role="alert">
                <TriangleAlert size={18} aria-hidden="true" /> {submitError}
              </p>
            )}
            <footer className="modal__foot">
              {step > 0 ? (
                <button type="button" className="btn btn--ghost" onClick={() => setStep((s) => s - 1)}>
                  <ChevronLeft size={18} aria-hidden="true" /> Back
                </button>
              ) : (
                <a className="btn btn--link" href={company.phoneHref}>
                  <Phone size={16} aria-hidden="true" /> Rather call? {company.phone}
                </a>
              )}
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="spin" aria-hidden="true" /> Booking…
                  </>
                ) : step === STEPS.length - 1 ? (
                  "Book inspection"
                ) : (
                  "Continue"
                )}
              </button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  );
}
