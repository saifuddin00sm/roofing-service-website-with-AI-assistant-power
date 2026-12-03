import { processSteps } from "@/lib/company";

export function Process() {
  return (
    <section className="section" id="process" aria-labelledby="process-title">
      <div className="container">
        <header className="section-head">
          <h2 id="process-title">From first call to final walkthrough</h2>
          <p>Most replacements take two to three weeks from inspection to install day, mostly waiting on insurance.</p>
        </header>
        <ol className="process">
          {processSteps.map((s, i) => (
            <li key={s.title} className="process__step">
              <span className="process__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
