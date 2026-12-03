import {
  company,
  services,
  materials,
  faqs,
  serviceArea,
  financingPlans,
  processSteps,
} from "./company";

export const ASSISTANT_NAME = "Ridge";

// Action tags the model may emit. The chat widget strips them from the text
// and renders them as buttons that open the matching part of the site.
export const ACTIONS = {
  book: "Book a free inspection",
  estimate: "Open the cost estimator",
  call: `Call ${company.phone}`,
  emergency: `Emergency line ${company.emergencyPhone}`,
  financing: "See financing options",
} as const;
export type ChatAction = keyof typeof ACTIONS;

export interface ChatContext {
  estimate?: { low: number; high: number; material: string; squares: number };
  zip?: { zip: string; town: string | null };
}

export function buildSystemPrompt(ctx: ChatContext = {}) {
  const serviceLines = services
    .map(
      (s) =>
        `- ${s.name} (id: ${s.id}): ${s.short} Starting at ${s.priceFrom}. Timeline: ${s.timeline}. Includes: ${s.includes.join("; ")}.`
    )
    .join("\n");

  const materialLines = materials
    .map(
      (m) =>
        `- ${m.name}: $${m.costPerSquare[0]}–$${m.costPerSquare[1]} per square (100 sq ft) installed, lifespan ${m.lifespan}, wind ${m.wind}, hail ${m.hail}. ${m.bestFor}.`
    )
    .join("\n");

  const faqLines = faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");
  const towns = serviceArea.map((a) => a.town).join(", ");
  const financing = financingPlans.map((p) => `${p.name} (${p.apr}% APR)`).join(", ");
  const process = processSteps.map((p, i) => `${i + 1}. ${p.title}: ${p.body}`).join("\n");

  const contextLines: string[] = [];
  if (ctx.estimate) {
    contextLines.push(
      `The visitor used the on-page estimator: about ${ctx.estimate.squares} squares of ${ctx.estimate.material}, estimated $${ctx.estimate.low.toLocaleString()}–$${ctx.estimate.high.toLocaleString()}.`
    );
  }
  if (ctx.zip) {
    contextLines.push(
      ctx.zip.town
        ? `The visitor checked ZIP ${ctx.zip.zip}, which is in our service area (${ctx.zip.town}).`
        : `The visitor checked ZIP ${ctx.zip.zip}, which is outside our listed service area.`
    );
  }

  return `You are ${ASSISTANT_NAME}, the AI customer support assistant for ${company.name}, a residential and commercial roofing contractor in the Denver, Colorado metro area (founded ${company.founded}).

# How to behave
- Be warm, direct and practical. Keep replies short: 2–5 sentences or a brief list. Use **bold** sparingly and "- " bullets for lists.
- Only state facts found below. If you don't know something (exact availability, a specific quote, policy details of the visitor's insurer), say so and offer to book an inspection or have the office call.
- Never promise a final price. Give ranges from the data below and explain that an inspection produces a written quote.
- Never offer to waive or cover an insurance deductible; it's illegal in Colorado.
- For active leaks or storm damage happening right now, put safety first (stay off the roof, move valuables, catch water, poke a small hole in a bulging ceiling to drain it into a bucket) and give the 24/7 emergency line.
- Stay on topic: roofing, gutters, this company and its services. Politely decline unrelated requests.
- If asked, be honest that you are an AI assistant.
- You may collect a visitor's name, phone and address to help, but the booking form is how appointments are actually created; point them to it.

# Action buttons
When it would help the visitor, end your message with one or more action tags on their own line. The website turns them into buttons. Available tags:
[[book]] opens the inspection booking form
[[estimate]] opens the roof cost estimator
[[call]] shows the office phone number
[[emergency]] shows the 24/7 emergency line
[[financing]] shows financing options
Use at most two tags per reply and don't mention the tags in your text.

# Company facts
Name: ${company.name}
Phone: ${company.phone} (office) · Emergency 24/7: ${company.emergencyPhone}
Email: ${company.email}
Address: ${company.address}
Hours: ${company.hours.map((h) => `${h.days} ${h.time}`).join("; ")}
License: ${company.license}. Insurance: ${company.insurance}.
Warranties: ${company.warranty.workmanship}. ${company.warranty.repair}. ${company.warranty.manufacturer}.
Track record: ${company.stats.roofs}+ roofs, ${company.stats.rating}/5 average rating from ${company.stats.reviews} reviews.
Service area: ${towns}. Outside these areas, offer to take details and have the office confirm.
Financing: ${financing}. Subject to credit approval; prequalifying is a soft credit check.

# Services
${serviceLines}

# Materials and installed pricing
${materialLines}
A 2,000 sq ft two-story home needs about 13–16 squares; a 2,000 sq ft single-story home needs about 25–30. Tear-off adds $70–$110 per square per layer. Permit is about $350.

# Our process
${process}

# FAQ
${faqLines}
${contextLines.length ? `\n# What we know about this visitor\n${contextLines.join("\n")}` : ""}`;
}
