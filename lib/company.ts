// Single source of truth for business facts. The page renders from this data
// and the AI assistant's system prompt is generated from it, so the two never drift.

export const company = {
  name: "Northpeak Roofing",
  legalName: "Northpeak Roofing & Exteriors LLC",
  phone: "(303) 555-0148",
  phoneHref: "tel:+13035550148",
  emergencyPhone: "(303) 555-0199",
  emergencyPhoneHref: "tel:+13035550199",
  email: "office@northpeakroofing.com",
  address: "4820 Brighton Blvd, Denver, CO 80216",
  founded: 2009,
  license: "Colorado roofing contractor license RC-20418",
  insurance: "$2M general liability, full workers' comp",
  hours: [
    { days: "Mon – Fri", time: "7:00 am – 6:00 pm" },
    { days: "Saturday", time: "8:00 am – 2:00 pm" },
    { days: "Sunday", time: "Emergency calls only" },
  ],
  warranty: {
    workmanship: "25-year workmanship warranty on every full replacement",
    repair: "5-year warranty on repairs",
    manufacturer: "Up to 50-year non-prorated manufacturer warranty on certified systems",
  },
  stats: {
    roofs: 4200,
    rating: 4.9,
    reviews: 612,
    years: new Date().getFullYear() - 2009,
  },
} as const;

export type ServiceId =
  | "replacement"
  | "repair"
  | "storm"
  | "inspection"
  | "gutters"
  | "commercial";

export interface Service {
  id: ServiceId;
  name: string;
  short: string;
  description: string;
  includes: string[];
  timeline: string;
  priceFrom: string;
}

export const services: Service[] = [
  {
    id: "replacement",
    name: "Roof replacement",
    short: "Full tear-off and new roof system, usually in one day.",
    description:
      "We strip the roof to the deck, replace any soft or rotted decking, and install a complete manufacturer-matched system: ice and water shield, synthetic underlayment, drip edge, ridge vents and new flashing. Your yard is magnet-swept for nails before the crew leaves.",
    includes: [
      "Full tear-off and deck inspection",
      "Up to 3 sheets of replacement decking included",
      "Ice and water shield at eaves and valleys",
      "New pipe boots, flashing and ridge ventilation",
      "Permit, city inspection and dumpster",
      "25-year workmanship warranty",
    ],
    timeline: "1–2 days for most homes",
    priceFrom: "$7,500",
  },
  {
    id: "repair",
    name: "Leak and roof repair",
    short: "Find the actual source of the leak and fix it properly.",
    description:
      "Water rarely shows up directly under the hole. We trace leaks from the attic side, then repair the cause: cracked pipe boots, lifted shingles, failed flashing at chimneys and walls, or ice-dam damage. Emergency tarping is available 24/7.",
    includes: [
      "Attic-side leak tracing",
      "Shingle, flashing and pipe boot replacement",
      "Chimney and skylight resealing",
      "Emergency tarping within 4 hours",
      "Photo report of every repair",
      "5-year repair warranty",
    ],
    timeline: "Same or next day",
    priceFrom: "$350",
  },
  {
    id: "storm",
    name: "Hail and storm damage",
    short: "Free storm inspections and help with your insurance claim.",
    description:
      "After hail, damage is often invisible from the ground. We document every bruised shingle, dented vent and torn gutter with dated photos, meet your adjuster on the roof, and supplement the claim if items were missed. You pay only your deductible on approved claims.",
    includes: [
      "Free hail and wind inspection",
      "Dated photo documentation for your insurer",
      "Adjuster meeting on site",
      "Claim supplements for missed line items",
      "Class 4 impact-resistant upgrade options",
      "No-obligation if the claim is denied",
    ],
    timeline: "Inspection within 48 hours",
    priceFrom: "Your deductible",
  },
  {
    id: "inspection",
    name: "Roof inspection",
    short: "A 21-point inspection with a photo report you keep.",
    description:
      "Whether you're buying a house, selling one, or just want to know how many winters your roof has left, we check the roof surface, flashing, ventilation, decking from the attic, and gutters. You get a written report with photos and an honest remaining-life estimate.",
    includes: [
      "21-point roof and attic inspection",
      "Drone imagery for steep or fragile roofs",
      "Written photo report within 24 hours",
      "Remaining-life estimate",
      "Real-estate certification letters available",
    ],
    timeline: "45–60 minutes on site",
    priceFrom: "Free",
  },
  {
    id: "gutters",
    name: "Gutters and downspouts",
    short: "Seamless gutters formed on site, plus guards and heat cable.",
    description:
      "We roll seamless 6-inch aluminum gutters on site to the exact length of your eaves, which means fewer joints to leak. Add leaf guards or heat cable to stop the ice dams that cause most winter leaks along the Front Range.",
    includes: [
      "Seamless 5\" or 6\" aluminum gutters",
      "Oversized 3x4\" downspouts",
      "Leaf guards and heat cable",
      "Fascia repair",
      "28 factory colors",
    ],
    timeline: "1 day",
    priceFrom: "$1,450",
  },
  {
    id: "commercial",
    name: "Commercial flat roofing",
    short: "TPO, EPDM and roof coatings for low-slope buildings.",
    description:
      "For offices, retail, warehouses and multifamily buildings, we install and repair single-ply TPO and EPDM membranes and silicone restoration coatings. Maintenance plans include twice-yearly inspections and priority storm response.",
    includes: [
      "TPO and EPDM single-ply membranes",
      "Silicone roof restoration coatings",
      "Tapered insulation for drainage",
      "Twice-yearly maintenance plans",
      "Work scheduled around business hours",
    ],
    timeline: "Quoted per project",
    priceFrom: "$6.50 / sq ft",
  },
];

export type MaterialId = "asphalt" | "impact" | "metal" | "stone" | "tile" | "slate" | "tpo";
export type Texture = "shingle" | "seam" | "tile" | "slate" | "membrane";

export interface Material {
  id: MaterialId;
  name: string;
  costPerSquare: [number, number]; // installed cost per 100 sq ft of roof
  lifespan: string;
  wind: string;
  hail: string;
  bestFor: string;
  texture: Texture;
  colors: { name: string; hex: string }[];
}

export const materials: Material[] = [
  {
    id: "asphalt",
    name: "Architectural asphalt",
    costPerSquare: [480, 650],
    lifespan: "25–30 years",
    wind: "130 mph",
    hail: "Class 3",
    bestFor: "Best value for most homes",
    texture: "shingle",
    colors: [
      { name: "Charcoal", hex: "#3B3F44" },
      { name: "Weathered wood", hex: "#6E6558" },
      { name: "Driftwood", hex: "#8A7E6E" },
      { name: "Pewter", hex: "#6F767D" },
    ],
  },
  {
    id: "impact",
    name: "Class 4 impact-resistant shingle",
    costPerSquare: [560, 760],
    lifespan: "30–40 years",
    wind: "130 mph",
    hail: "Class 4 (highest)",
    bestFor: "Hail-prone areas; many insurers discount premiums",
    texture: "shingle",
    colors: [
      { name: "Onyx black", hex: "#2A2C30" },
      { name: "Estate gray", hex: "#5B6067" },
      { name: "Barkwood", hex: "#5E4A3C" },
      { name: "Shasta white", hex: "#B9B8B1" },
    ],
  },
  {
    id: "metal",
    name: "Standing seam metal",
    costPerSquare: [1100, 1600],
    lifespan: "40–70 years",
    wind: "160 mph",
    hail: "Class 4",
    bestFor: "Long-term owners, snow shedding, modern looks",
    texture: "seam",
    colors: [
      { name: "Matte black", hex: "#26292D" },
      { name: "Charcoal gray", hex: "#4A5058" },
      { name: "Forest green", hex: "#2F4A3A" },
      { name: "Galvalume", hex: "#A3A9AE" },
    ],
  },
  {
    id: "stone",
    name: "Stone-coated steel",
    costPerSquare: [900, 1300],
    lifespan: "40–50 years",
    wind: "120 mph",
    hail: "Class 4",
    bestFor: "Shake or tile look without the weight",
    texture: "shingle",
    colors: [
      { name: "Cedar", hex: "#6B4A33" },
      { name: "Graphite", hex: "#3F4247" },
      { name: "Sierra", hex: "#7C5A44" },
    ],
  },
  {
    id: "tile",
    name: "Concrete tile",
    costPerSquare: [900, 1400],
    lifespan: "50+ years",
    wind: "125 mph",
    hail: "Class 3–4",
    bestFor: "Mediterranean and Spanish-style homes",
    texture: "tile",
    colors: [
      { name: "Terracotta blend", hex: "#9C5638" },
      { name: "Sandstone", hex: "#B49A76" },
      { name: "Slate gray", hex: "#5A5F66" },
    ],
  },
  {
    id: "slate",
    name: "Synthetic slate",
    costPerSquare: [1000, 1500],
    lifespan: "50 years",
    wind: "110 mph",
    hail: "Class 4",
    bestFor: "Historic and high-end homes; a fraction of natural slate's weight",
    texture: "slate",
    colors: [
      { name: "Vermont gray", hex: "#545B63" },
      { name: "Plum", hex: "#4A3F48" },
      { name: "Evergreen", hex: "#3D4A42" },
    ],
  },
  {
    id: "tpo",
    name: "TPO membrane (flat roofs)",
    costPerSquare: [650, 950],
    lifespan: "20–30 years",
    wind: "Fully adhered system",
    hail: "Varies by thickness",
    bestFor: "Commercial and low-slope roofs",
    texture: "membrane",
    colors: [
      { name: "White", hex: "#E6E9EA" },
      { name: "Tan", hex: "#CDBFA5" },
      { name: "Gray", hex: "#9EA4A8" },
    ],
  },
];

export const pitchedMaterials = materials.filter((m) => m.texture !== "membrane");

export const getMaterial = (id: MaterialId) => materials.find((m) => m.id === id)!;

export interface Project {
  id: string;
  title: string;
  town: string;
  category: "replacement" | "storm" | "repair" | "commercial";
  material: MaterialId;
  colorIndex: number;
  kind: "home" | "commercial";
  scope: string;
  duration: string;
  insurance: boolean;
  year: number;
}

export const projects: Project[] = [
  {
    id: "p1",
    title: "Hail replacement after the May storm",
    town: "Aurora",
    category: "storm",
    material: "impact",
    colorIndex: 1,
    kind: "home",
    scope: "38 squares, full tear-off, new gutters. Insurance covered all but the $1,000 deductible.",
    duration: "1 day",
    insurance: true,
    year: 2026,
  },
  {
    id: "p2",
    title: "Standing seam metal on a mountain-view ranch",
    town: "Golden",
    category: "replacement",
    material: "metal",
    colorIndex: 1,
    kind: "home",
    scope: "29 squares of 24-gauge standing seam with snow guards over the entry.",
    duration: "4 days",
    insurance: false,
    year: 2026,
  },
  {
    id: "p3",
    title: "Chimney flashing leak traced and fixed",
    town: "Lakewood",
    category: "repair",
    material: "asphalt",
    colorIndex: 1,
    kind: "home",
    scope: "Rebuilt step and counter flashing, replaced 2 squares of shingles and stained drywall below.",
    duration: "5 hours",
    insurance: false,
    year: 2025,
  },
  {
    id: "p4",
    title: "Warehouse TPO re-roof",
    town: "Commerce City",
    category: "commercial",
    material: "tpo",
    colorIndex: 0,
    kind: "commercial",
    scope: "18,000 sq ft of 60-mil TPO over tapered insulation, with no interruption to operations.",
    duration: "9 days",
    insurance: false,
    year: 2025,
  },
  {
    id: "p5",
    title: "Synthetic slate on a 1920s Tudor",
    town: "Denver (Park Hill)",
    category: "replacement",
    material: "slate",
    colorIndex: 0,
    kind: "home",
    scope: "Replaced failing natural slate with synthetic slate and copper valleys, approved by the historic district.",
    duration: "6 days",
    insurance: false,
    year: 2025,
  },
  {
    id: "p6",
    title: "Wind damage and gutter replacement",
    town: "Littleton",
    category: "storm",
    material: "asphalt",
    colorIndex: 0,
    kind: "home",
    scope: "Replaced the windward slope and 140 ft of seamless gutters after an 80 mph downslope wind event.",
    duration: "1 day",
    insurance: true,
    year: 2026,
  },
];

export const processSteps = [
  {
    title: "Free inspection",
    body: "A project manager inspects the roof and attic and photographs everything. You see what we see.",
  },
  {
    title: "Written estimate",
    body: "A line-item quote within 24 hours, with good, better and best material options. No pressure, no expiring discounts.",
  },
  {
    title: "Insurance support",
    body: "For storm claims, we meet your adjuster and handle supplements so nothing gets left out.",
  },
  {
    title: "Install day",
    body: "Driveway protected, landscaping tarped, crew lead on site the whole day. Most homes finish in one day.",
  },
  {
    title: "Final walkthrough",
    body: "Magnet sweep, city inspection, final photos, and your warranty registered with the manufacturer.",
  },
];

export const testimonials = [
  {
    name: "Dana R.",
    town: "Aurora",
    project: "Hail replacement",
    rating: 5,
    text: "Two other companies told us the roof was fine. Northpeak got on it, found 40+ hail hits, and met our adjuster. The claim was approved in a week and we paid only the deductible.",
  },
  {
    name: "Marcus T.",
    town: "Lakewood",
    project: "Leak repair",
    rating: 5,
    text: "We'd had a ceiling stain by the chimney for two winters. They traced it from the attic in 20 minutes and fixed the flashing that afternoon. No leaks since.",
  },
  {
    name: "Priya S.",
    town: "Highlands Ranch",
    project: "Roof replacement",
    rating: 5,
    text: "The crew was in our driveway at 7am and gone by 5pm with the yard cleaner than they found it. The photo report afterward was a nice touch.",
  },
  {
    name: "Tom and Ellen K.",
    town: "Golden",
    project: "Standing seam metal",
    rating: 5,
    text: "We wanted metal that would handle our snow load. They walked us through gauges and colors, and the finished roof looks great from the valley floor.",
  },
  {
    name: "Jordan P.",
    town: "Denver",
    project: "Pre-purchase inspection",
    rating: 4,
    text: "Clear, honest inspection report that helped us negotiate $9k off the house price. Scheduling took a few days in peak season but worth the wait.",
  },
  {
    name: "Rosa M.",
    town: "Commerce City",
    project: "Commercial TPO",
    rating: 5,
    text: "They re-roofed our warehouse with zero downtime to the business. Daily updates from the project manager, and they finished a day early.",
  },
];

export const serviceArea: { town: string; zips: string[] }[] = [
  { town: "Denver", zips: ["80202", "80203", "80204", "80205", "80206", "80207", "80209", "80210", "80211", "80212", "80216", "80218", "80219", "80220", "80222", "80223", "80224", "80227", "80230", "80231", "80236", "80237", "80238", "80239", "80246", "80249"] },
  { town: "Aurora", zips: ["80010", "80011", "80012", "80013", "80014", "80015", "80016", "80017", "80018", "80019"] },
  { town: "Lakewood", zips: ["80214", "80215", "80226", "80228", "80232", "80235"] },
  { town: "Arvada", zips: ["80002", "80003", "80004", "80005", "80007"] },
  { town: "Westminster", zips: ["80030", "80031", "80234"] },
  { town: "Thornton", zips: ["80229", "80233", "80241", "80260", "80602"] },
  { town: "Commerce City", zips: ["80022", "80640"] },
  { town: "Englewood", zips: ["80110", "80111", "80112", "80113"] },
  { town: "Littleton", zips: ["80120", "80121", "80122", "80123", "80127", "80128"] },
  { town: "Highlands Ranch", zips: ["80126", "80129", "80130"] },
  { town: "Centennial", zips: ["80015", "80016", "80112", "80121", "80122"] },
  { town: "Parker", zips: ["80134", "80138"] },
  { town: "Castle Rock", zips: ["80104", "80108", "80109"] },
  { town: "Golden", zips: ["80401", "80403"] },
  { town: "Broomfield", zips: ["80020", "80023"] },
  { town: "Boulder", zips: ["80301", "80302", "80303", "80304", "80305"] },
];

export function lookupZip(zip: string) {
  const hit = serviceArea.find((a) => a.zips.includes(zip));
  return hit ? hit.town : null;
}

export const faqs = [
  {
    q: "How do I know if my roof has hail damage?",
    a: "From the ground, look for dented gutters, downspouts, vents or a grill cover, and granules collecting at downspout outlets. On the roof, hail leaves dark bruises where granules were knocked off. Most damage isn't visible from the ground, which is why our storm inspections are free.",
  },
  {
    q: "Will my insurance pay for a new roof?",
    a: "If a covered storm (hail or wind) damaged the roof, most homeowner policies pay for the repair or replacement minus your deductible. We document the damage, meet your adjuster, and file supplements if items were missed. Colorado law prohibits contractors from waiving or paying your deductible, so be wary of anyone who offers to.",
  },
  {
    q: "How long does a roof replacement take?",
    a: "Most single-family asphalt roofs are finished in one day; larger or steeper roofs take two. Metal, tile and slate typically take 3–7 days. We'll give you a schedule with your estimate.",
  },
  {
    q: "Do I need to be home during the install?",
    a: "No. We need access to an exterior outlet and the driveway. Pets should be kept inside, and we recommend taking fragile items off walls that share the attic, since hammering causes vibration.",
  },
  {
    q: "Can you roof over my existing shingles?",
    a: "Colorado code allows one overlay, but we don't recommend it. A tear-off lets us inspect and replace bad decking, and most manufacturer warranties require it. Removing extra layers is included in our estimates.",
  },
  {
    q: "What does a new roof cost in the Denver area?",
    a: "For architectural asphalt, a typical 2,000 sq ft two-story home runs about $8,000–$11,000. A single-story home of the same size has roughly twice the roof area, so expect $15,000–$21,000. Class 4 impact-resistant shingles add 10–20%, and metal roughly doubles the price. Use the estimator on this page for a range based on your home.",
  },
  {
    q: "Do you offer financing?",
    a: "Yes. We offer 12 months same-as-cash, plus 5- and 10-year fixed-rate plans subject to credit approval. Prequalifying doesn't affect your credit score.",
  },
  {
    q: "What warranties do you offer?",
    a: "Every full replacement includes our 25-year workmanship warranty, and certified systems carry up to a 50-year non-prorated manufacturer warranty. Repairs carry a 5-year warranty. Warranties transfer to the next owner if you sell.",
  },
  {
    q: "Do you work in winter?",
    a: "Yes. Shingles can be installed down to about 40°F with hand-sealing, and we schedule around storms. Leak repairs and emergency tarping happen year-round.",
  },
  {
    q: "Are you licensed and insured?",
    a: "Yes. We hold Colorado roofing contractor license RC-20418, carry $2M general liability and full workers' compensation, and pull a permit for every replacement. Certificates are available on request.",
  },
];

export const financingPlans = [
  { id: "promo", name: "12 months same-as-cash", apr: 0, months: 12 },
  { id: "five", name: "5-year fixed", apr: 7.99, months: 60 },
  { id: "ten", name: "10-year fixed", apr: 9.99, months: 120 },
] as const;

export const claimChecklist = [
  "Photograph damage from the ground: dented gutters, vents, siding, cars and patio furniture",
  "Note the storm date (we can pull hail reports for your address)",
  "Book a free storm inspection before calling your insurer",
  "File the claim with your insurance company and get a claim number",
  "Schedule the adjuster visit; we'll meet them on the roof",
  "Review the insurer's scope of loss with us for missed items",
  "Pick your materials and schedule install day",
];

export const timeSlots = ["8–10 am", "10 am–12 pm", "12–2 pm", "2–4 pm"];
export const urgencyOptions = [
  { id: "emergency", label: "Emergency", hint: "Active leak or open roof" },
  { id: "this-week", label: "This week", hint: "Damage, but it's holding" },
  { id: "flexible", label: "Flexible", hint: "Planning ahead" },
] as const;
