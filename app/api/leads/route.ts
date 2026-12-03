import { promises as fs } from "fs";
import path from "path";
import { lookupZip, services, timeSlots, urgencyOptions } from "@/lib/company";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Leads are appended to data/leads.json. Swap this for your CRM, database or
// email provider in production (serverless hosts have read-only filesystems).
const LEADS_FILE = path.join(process.cwd(), "data", "leads.json");

const URGENCY: string[] = urgencyOptions.map((u) => u.id);
const SLOTS = timeSlots;

export async function POST(req: Request) {
  const limit = rateLimit(`lead:${clientIp(req)}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return Response.json(
      { error: `Too many requests. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes, or call us.` },
      { status: 429 }
    );
  }

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const str = (k: string, max = 200) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");

  const lead = {
    service: str("service"),
    urgency: str("urgency"),
    address: str("address"),
    zip: str("zip", 5),
    propertyType: str("propertyType"),
    roofAge: str("roofAge"),
    insuranceClaim: str("insuranceClaim"),
    date: str("date", 10),
    slot: str("slot"),
    name: str("name", 100),
    phone: str("phone", 30),
    email: str("email", 120),
    contactMethod: str("contactMethod"),
    notes: str("notes", 1500),
    photoNames: Array.isArray(b.photoNames)
      ? (b.photoNames as unknown[]).filter((n) => typeof n === "string").slice(0, 6)
      : [],
    consent: b.consent === true,
    // Honeypot field; real visitors never see it
    website: str("website"),
  };

  if (lead.website) return Response.json({ ok: true, reference: "NP-0000" });

  const errors: Record<string, string> = {};
  if (!services.some((s) => s.id === lead.service)) errors.service = "Choose a service.";
  if (!URGENCY.includes(lead.urgency)) errors.urgency = "Choose how soon you need us.";
  if (lead.address.length < 5) errors.address = "Enter the property address.";
  if (!/^\d{5}$/.test(lead.zip)) errors.zip = "Enter a 5-digit ZIP code.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lead.date)) errors.date = "Pick a date.";
  if (!SLOTS.includes(lead.slot)) errors.slot = "Pick a time window.";
  if (lead.name.length < 2) errors.name = "Enter your name.";
  if (lead.phone.replace(/\D/g, "").length < 10) errors.phone = "Enter a 10-digit phone number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = "Enter a valid email address.";
  if (!lead.consent) errors.consent = "Confirm we can contact you about this request.";

  if (Object.keys(errors).length) {
    return Response.json({ error: "Some fields need attention.", fields: errors }, { status: 422 });
  }

  const reference = `NP-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
  const record = {
    reference,
    createdAt: new Date().toISOString(),
    inServiceArea: lookupZip(lead.zip) !== null,
    ...lead,
    website: undefined,
  };

  try {
    await fs.mkdir(path.dirname(LEADS_FILE), { recursive: true });
    const existing = JSON.parse(await fs.readFile(LEADS_FILE, "utf8").catch(() => "[]"));
    existing.push(record);
    await fs.writeFile(LEADS_FILE, JSON.stringify(existing, null, 2));
  } catch (err) {
    console.error("[leads] could not save lead", err);
    // Still log so the request isn't lost in development
    console.log("[leads] new lead", record);
  }

  return Response.json({ ok: true, reference, inServiceArea: record.inServiceArea });
}
