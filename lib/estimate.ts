import { getMaterial, type MaterialId } from "./company";

export type Pitch = "low" | "medium" | "steep" | "very-steep";
export type Complexity = "simple" | "moderate" | "complex";

export interface EstimateInput {
  homeSqft: number;
  stories: 1 | 2 | 3;
  pitch: Pitch;
  material: MaterialId;
  layers: 1 | 2 | 3;
  complexity: Complexity;
  gutters: boolean;
}

export interface EstimateResult {
  squares: number;
  roofSqft: number;
  low: number;
  high: number;
  breakdown: { label: string; low: number; high: number }[];
  input: EstimateInput;
}

export const pitchOptions: { id: Pitch; label: string; hint: string; factor: number }[] = [
  { id: "low", label: "Low", hint: "Up to 4/12, easy to walk", factor: 1.054 },
  { id: "medium", label: "Medium", hint: "5/12 to 7/12, most common", factor: 1.118 },
  { id: "steep", label: "Steep", hint: "8/12 to 10/12", factor: 1.25 },
  { id: "very-steep", label: "Very steep", hint: "11/12 and up", factor: 1.414 },
];

export const complexityOptions: { id: Complexity; label: string; hint: string; factor: number }[] = [
  { id: "simple", label: "Simple", hint: "Gable roof, few penetrations", factor: 1 },
  { id: "moderate", label: "Moderate", hint: "Hips, valleys, a dormer or two", factor: 1.1 },
  { id: "complex", label: "Complex", hint: "Many facets, skylights, turrets", factor: 1.22 },
];

const TEAR_OFF_PER_LAYER: [number, number] = [70, 110];
const STEEP_LABOR: Record<Pitch, number> = { low: 0, medium: 0, steep: 0.08, "very-steep": 0.16 };
const PERMIT = 350;
const GUTTER_PER_FT: [number, number] = [11, 16];

export function estimateRoof(input: EstimateInput): EstimateResult {
  const pitch = pitchOptions.find((p) => p.id === input.pitch)!;
  const complexity = complexityOptions.find((c) => c.id === input.complexity)!;
  const material = getMaterial(input.material);

  const footprint = input.homeSqft / input.stories;
  const roofSqft = footprint * pitch.factor * 1.1; // 10% for overhangs
  const squares = Math.ceil((roofSqft * complexity.factor) / 10) / 10; // waste for cuts, rounded to 0.1 sq

  const mat: [number, number] = [
    squares * material.costPerSquare[0] * (1 + STEEP_LABOR[input.pitch]),
    squares * material.costPerSquare[1] * (1 + STEEP_LABOR[input.pitch]),
  ];
  const tear: [number, number] = [
    squares * TEAR_OFF_PER_LAYER[0] * input.layers,
    squares * TEAR_OFF_PER_LAYER[1] * input.layers,
  ];

  const breakdown = [
    { label: `${material.name}, installed`, low: mat[0], high: mat[1] },
    { label: `Tear-off and disposal (${input.layers} layer${input.layers > 1 ? "s" : ""})`, low: tear[0], high: tear[1] },
    { label: "Permit and city inspection", low: PERMIT, high: PERMIT },
  ];

  if (input.gutters) {
    // Perimeter of a square-ish footprint, plus 10%
    const perimeter = Math.sqrt(footprint) * 4 * 1.1;
    breakdown.push({
      label: `Seamless gutters (~${Math.round(perimeter)} ft)`,
      low: perimeter * GUTTER_PER_FT[0],
      high: perimeter * GUTTER_PER_FT[1],
    });
  }

  const round = (n: number) => Math.round(n / 50) * 50;
  const rounded = breakdown.map((b) => ({ ...b, low: round(b.low), high: round(b.high) }));

  return {
    squares,
    roofSqft: Math.round(roofSqft),
    low: rounded.reduce((s, b) => s + b.low, 0),
    high: rounded.reduce((s, b) => s + b.high, 0),
    breakdown: rounded,
    input,
  };
}

export function monthlyPayment(principal: number, aprPercent: number, months: number) {
  if (aprPercent === 0) return principal / months;
  const r = aprPercent / 100 / 12;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
