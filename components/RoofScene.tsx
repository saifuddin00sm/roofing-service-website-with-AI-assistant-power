"use client";

import { useId } from "react";
import type { Texture } from "@/lib/company";

/** Mix a hex color toward white (amount > 0) or black (amount < 0). */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const ch = (v: number) => Math.round(v + (target - v) * t);
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

interface Props {
  texture: Texture;
  color: string;
  kind?: "home" | "commercial";
  damaged?: boolean;
  title: string;
  className?: string;
}

const SIDING = "#DCE2E6";
const TRIM = "#F7F9FA";
const WINDOW = "#2C3A47";

// Roof outlines, shared by the fill and the damage clip path
const HOME_MAIN_ROOF = "176,214 544,214 452,104 268,104";
const HOME_GARAGE_ROOF = "20,284 250,284 192,212 78,212";
const COMMERCIAL_ROOF = "58,206 542,206 502,138 98,138";

export function RoofScene({ texture, color, kind = "home", damaged = false, title, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pat = `roof-${uid}`;
  const clip = `clip-${uid}`;
  const dark = shade(color, -0.35);
  const darker = shade(color, -0.55);
  const light = shade(color, 0.14);

  return (
    <svg viewBox="0 0 600 420" role="img" aria-label={title} className={className}>
      <title>{title}</title>
      <defs>
        <RoofPattern id={pat} texture={texture} color={color} dark={dark} darker={darker} light={light} />
        <clipPath id={clip}>
          {kind === "home" ? (
            <>
              <polygon points={HOME_MAIN_ROOF} />
              <polygon points={HOME_GARAGE_ROOF} />
            </>
          ) : (
            <polygon points={COMMERCIAL_ROOF} />
          )}
        </clipPath>
        <pattern id={`siding-${uid}`} width="12" height="10" patternUnits="userSpaceOnUse">
          <rect width="12" height="10" fill={SIDING} />
          <rect y="8.5" width="12" height="1.5" fill="#C3CBD1" />
        </pattern>
      </defs>

      {/* ground */}
      <rect x="0" y="380" width="600" height="40" fill="#B9C3B0" />
      <rect x="0" y="378" width="600" height="4" fill="#97A38D" />

      {kind === "home" ? (
        <g>
          {/* main two-story block */}
          <rect x="196" y="206" width="330" height="174" fill={`url(#siding-${uid})`} />
          <rect x="196" y="206" width="330" height="10" fill="#000" opacity="0.18" />
          {/* chimney sits behind the roof plane's front edge */}
          <rect x="420" y="78" width="30" height="80" fill="#8C5543" />
          <rect x="416" y="72" width="38" height="9" fill="#6E4234" />
          <polygon points={HOME_MAIN_ROOF} fill={`url(#${pat})`} />
          <polygon points="268,104 452,104 448,109 272,109" fill={darker} opacity="0.6" />
          {/* upper windows */}
          {[250, 330, 440].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="228" width="46" height="50" fill={TRIM} />
              <rect x={x} y="231" width="40" height="44" fill={WINDOW} />
              <rect x={x + 19} y="231" width="2" height="44" fill={TRIM} />
              <rect x={x} y="250" width="40" height="2" fill={TRIM} />
            </g>
          ))}
          {/* lower windows and door */}
          <rect x="327" y="300" width="46" height="50" fill={TRIM} />
          <rect x="330" y="303" width="40" height="44" fill={WINDOW} />
          <rect x="430" y="296" width="52" height="84" fill={TRIM} />
          <rect x="435" y="301" width="42" height="79" fill="#2F4F5E" />
          <circle cx="469" cy="342" r="2.5" fill="#D9C27A" />
          <rect x="420" y="376" width="72" height="6" fill="#A7B0B7" />
          {/* gutter on main eave */}
          <rect x="174" y="212" width="372" height="6" fill="#E9ECEE" />
          <rect x="538" y="216" width="5" height="160" fill="#E9ECEE" />

          {/* garage */}
          <rect x="38" y="276" width="196" height="104" fill={`url(#siding-${uid})`} />
          <rect x="38" y="276" width="196" height="8" fill="#000" opacity="0.16" />
          <polygon points={HOME_GARAGE_ROOF} fill={`url(#${pat})`} />
          <rect x="60" y="300" width="152" height="80" fill={TRIM} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="64" y={304 + i * 19} width="144" height="16" fill="#E3E8EB" stroke="#C7CFD5" />
          ))}
          <rect x="18" y="282" width="234" height="6" fill="#E9ECEE" />
          {/* roof vents */}
          <rect x="320" y="150" width="22" height="12" rx="2" fill={shade(color, -0.2)} stroke={darker} strokeWidth="1" />
          <rect x="130" y="236" width="16" height="10" rx="2" fill={shade(color, -0.2)} stroke={darker} strokeWidth="1" />
        </g>
      ) : (
        <g>
          <rect x="70" y="200" width="460" height="180" fill="#C9CED2" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={70 + i * 42} y="200" width="2" height="180" fill="#B3BAC0" />
          ))}
          <polygon points={COMMERCIAL_ROOF} fill={`url(#${pat})`} />
          {/* parapet */}
          <polygon points="52,206 548,206 548,214 52,214" fill="#AEB5BB" />
          <polygon points="98,138 502,138 504,134 96,134" fill="#AEB5BB" />
          {/* rooftop units */}
          <g>
            <polygon points="170,186 232,186 226,160 176,160" fill="#9AA3AA" />
            <rect x="176" y="150" width="50" height="10" fill="#B8C0C6" />
            <polygon points="380,176 430,176 425,154 385,154" fill="#9AA3AA" />
            <rect x="385" y="146" width="40" height="8" fill="#B8C0C6" />
          </g>
          {/* loading doors and storefront */}
          {[110, 210, 310].map((x) => (
            <g key={x}>
              <rect x={x} y="270" width="80" height="110" fill="#E3E8EB" stroke="#AAB3BA" />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={x + 4} y={276 + i * 21} width="72" height="2" fill="#C2CAD0" />
              ))}
            </g>
          ))}
          <rect x="420" y="290" width="90" height="90" fill={WINDOW} />
          <rect x="464" y="290" width="2" height="90" fill={TRIM} />
        </g>
      )}

      {damaged && <Damage clipId={clip} kind={kind} />}
    </svg>
  );
}

function RoofPattern({
  id,
  texture,
  color,
  dark,
  darker,
  light,
}: {
  id: string;
  texture: Texture;
  color: string;
  dark: string;
  darker: string;
  light: string;
}) {
  switch (texture) {
    case "seam":
      return (
        <pattern id={id} width="22" height="40" patternUnits="userSpaceOnUse">
          <rect width="22" height="40" fill={color} />
          <rect x="0" width="7" height="40" fill={light} opacity="0.35" />
          <rect x="19" width="3" height="40" fill={light} />
          <rect x="17.5" width="1.5" height="40" fill={darker} />
        </pattern>
      );
    case "tile":
      return (
        <pattern id={id} width="28" height="20" patternUnits="userSpaceOnUse">
          <rect width="28" height="20" fill={color} />
          <rect x="0" width="10" height="20" fill={light} opacity="0.45" />
          <rect x="18" width="10" height="20" fill={dark} opacity="0.35" />
          <path d="M0 20 Q7 13 14 20 Q21 13 28 20" fill="none" stroke={darker} strokeWidth="2" />
        </pattern>
      );
    case "slate":
      return (
        <pattern id={id} width="30" height="32" patternUnits="userSpaceOnUse">
          <rect width="30" height="32" fill={darker} />
          <rect x="1" y="1" width="13" height="14" fill={color} />
          <rect x="16" y="1" width="13" height="14" fill={shade(color, 0.08)} />
          <rect x="-7" y="17" width="13" height="14" fill={shade(color, -0.06)} />
          <rect x="8" y="17" width="13" height="14" fill={color} />
          <rect x="23" y="17" width="13" height="14" fill={shade(color, 0.05)} />
        </pattern>
      );
    case "membrane":
      return (
        <pattern id={id} width="90" height="22" patternUnits="userSpaceOnUse">
          <rect width="90" height="22" fill={color} />
          <rect y="20" width="90" height="2" fill={dark} opacity="0.35" />
          <rect y="18" width="90" height="1" fill={light} />
        </pattern>
      );
    default:
      // Architectural asphalt: two staggered courses with irregular tab widths
      return (
        <pattern id={id} width="48" height="24" patternUnits="userSpaceOnUse">
          <rect width="48" height="24" fill={color} />
          <rect x="4" y="2" width="12" height="8" fill={light} opacity="0.35" />
          <rect x="30" y="14" width="10" height="8" fill={dark} opacity="0.3" />
          <rect x="0" y="10.5" width="48" height="1.5" fill={darker} />
          <rect x="0" y="22.5" width="48" height="1.5" fill={darker} />
          <rect x="17" y="0" width="1.5" height="11" fill={darker} />
          <rect x="38" y="0" width="1.5" height="11" fill={darker} />
          <rect x="7" y="12" width="1.5" height="11" fill={darker} />
          <rect x="28" y="12" width="1.5" height="11" fill={darker} />
        </pattern>
      );
  }
}

function Damage({ clipId, kind }: { clipId: string; kind: "home" | "commercial" }) {
  if (kind === "commercial") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <ellipse cx="300" cy="180" rx="90" ry="14" fill="#5B7E95" opacity="0.55" />
        <ellipse cx="300" cy="180" rx="60" ry="8" fill="#6E93AA" opacity="0.5" />
        <ellipse cx="460" cy="194" rx="40" ry="6" fill="#5B7E95" opacity="0.5" />
        {[
          [130, 160, 30, 12],
          [250, 150, 22, 10],
          [470, 160, 26, 9],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill="#3B3F44" opacity="0.75" />
        ))}
        {[
          [200, 196],
          [350, 160],
          [420, 196],
          [140, 190],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="5" fill="#8D949A" stroke="#6A7177" />
        ))}
        <rect x="58" y="138" width="484" height="68" fill="#6F6A5E" opacity="0.18" />
      </g>
    );
  }

  return (
    <g>
      <g clipPath={`url(#${clipId})`}>
        {/* algae streaks and fading */}
        <rect x="0" y="100" width="600" height="190" fill="#C9C2AE" opacity="0.22" />
        {[210, 250, 300, 380, 470, 500, 90, 150].map((x, i) => (
          <rect key={i} x={x} y={i < 6 ? 120 : 220} width={10 + (i % 3) * 6} height="100" fill="#2E2A22" opacity="0.18" />
        ))}
        {/* missing and lifted shingles */}
        {[
          [300, 140, 26, 12],
          [380, 176, 22, 11],
          [250, 186, 24, 12],
          [120, 250, 22, 11],
          [470, 196, 20, 10],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#2A231C" />
            <rect x={x + 2} y={y - 7} width={w} height="6" fill="#8C8A84" transform={`rotate(-6 ${x} ${y})`} />
          </g>
        ))}
        {/* hail bruises */}
        {[
          [280, 120], [340, 128], [400, 140], [235, 160], [320, 196], [420, 200], [360, 166],
          [470, 176], [110, 236], [160, 262], [205, 244], [140, 270],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="#1B1A18" opacity="0.6" />
        ))}
        {/* blue tarp */}
        <polygon points="338,116 404,116 418,150 330,150" fill="#2F6DB5" />
        <path d="M338 116 L418 150 M404 116 L330 150" stroke="#1F4F86" strokeWidth="1.5" fill="none" />
      </g>
      {/* sagging gutter */}
      <polyline points="174,214 300,214 360,222 420,214 546,214" stroke="#B7BEC4" strokeWidth="6" fill="none" />
      <polyline points="18,284 120,290 252,284" stroke="#B7BEC4" strokeWidth="6" fill="none" />
    </g>
  );
}
