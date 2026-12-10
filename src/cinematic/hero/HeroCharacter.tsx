import React from "react";
import { useCurrentFrame } from "remotion";
import { useGrade } from "../look";

/*
 * Hero rig: the detailed cast for close-ups and key moments.
 *
 * Drawn in a 400 × 1000 box, feet at y = 1000, centre x = 200, about 6.5 heads tall.
 * Every part is shaded with a key light from the upper left, picks up a rim light from
 * the current colour grade, and is animated procedurally:
 *  - breathing, weight shift and a slight head sway
 *  - blinks on a natural, irregular rhythm, small eye darts
 *  - lip sync (visemes) when `talking`
 *  - expressions (brows, lids, mouth)
 *  - a 2.5D head turn: features slide across the face, the far eye foreshortens,
 *    the near ear appears and the hair layers move with parallax
 */

export type HeroOutfit = "roman" | "egyptian" | "surgeon";
export type HeroExpression = "neutral" | "happy" | "surprised" | "worried" | "thinking" | "determined";
export type HeroGesture = "idle" | "talk" | "hold" | "point" | "walk";

type Palette = {
  skin: string;
  hair: string;
  hairHi: string;
  iris: string;
  lips: string;
  [k: string]: string;
};

const PALETTES: Record<HeroOutfit, Palette> = {
  // A Roman surveyor, c. 100 AD: undyed wool tunic with red clavi, leather belt,
  // ochre cloak pinned with a bronze brooch, hobnailed sandals.
  roman: {
    skin: "#C98C62", hair: "#2A1C14", hairHi: "#5A3E2A", iris: "#5A3A1E", lips: "#A0584A",
    tunic: "#E9DFC9", clavi: "#8E2F26", belt: "#5A3A22", buckle: "#C9A24E", cloak: "#B5782F",
    sandal: "#6B4428", scroll: "#EAD9B0", rod: "#7A5532",
  },
  // A hauler at Giza, c. 2560 BC: linen kilt (shendyt), linen headcloth,
  // a faience amulet on a cord, a coil of plant-fibre rope.
  egyptian: {
    skin: "#8A5434", hair: "#1C1410", hairHi: "#3A2A1E", iris: "#2E1E12", lips: "#6E3A2A",
    kilt: "#F1EAD8", sash: "#D9CCAA", cloth: "#E8DCC0", clothStripe: "#3E6E8E", cord: "#2A1C14",
    amulet: "#3E9E96", rope: "#B08A55", sandal: "#8A6A44",
  },
  // A London surgeon, 1840s: black frock coat, burgundy waistcoat, white shirt,
  // black silk stock, grey trousers, polished boots, a gold watch chain.
  surgeon: {
    skin: "#E2B48E", hair: "#3D2616", hairHi: "#9A928A", iris: "#3E5E74", lips: "#B06A5E",
    coat: "#2A2730", lapel: "#1C1A20", waist: "#5A2430", shirt: "#F2EEE4", stock: "#141216",
    trouser: "#4A4650", boot: "#16141A", chain: "#D9B45A", watch: "#D9B45A",
  },
};

/* ---------------- small helpers ---------------- */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rad = (d: number) => (d * Math.PI) / 180;
const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `#${m.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const lighten = (c: string, t: number) => mix(c, "#FFF6E6", t);
const darken = (c: string, t: number) => mix(c, "#1A0E14", t);

/** Deterministic hash in [0, 1). */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** How closed the eyelids are from blinking (0 open → 1 shut), on an irregular rhythm. */
const blinkAt = (t: number, seed: number) => {
  let start = 20 + seed * 7;
  let i = 0;
  while (start < t - 8) {
    start += 70 + Math.floor(hash(seed * 31 + i) * 90);
    i++;
  }
  const d = t - start;
  if (d < 0 || d > 7) return 0;
  return d < 3 ? d / 3 : 1 - (d - 3) / 4;
};

/** Mouth shape for lip sync: open (0–1) and width (0–1). */
const viseme = (t: number, seed: number) => {
  const step = Math.floor(t / 3);
  const k = hash(step + seed * 17);
  const k2 = hash(step + 1 + seed * 17);
  const f = (t % 3) / 3;
  const open = (k < 0.18 ? 0.05 : k) * (1 - f) + (k2 < 0.18 ? 0.05 : k2) * f;
  return { open: open * 0.95, wide: 0.35 + hash(step * 3 + seed) * 0.5 };
};

type Fill = (key: string) => string;

/* ---------------- limbs ---------------- */

type Seg = { x: number; y: number; ex: number; ey: number; hx: number; hy: number; fa: number };

/** Two-bone limb: angles in degrees from straight down; `side` mirrors left/right. */
const twoBone = (x: number, y: number, side: number, a: number, b: number, l1: number, l2: number): Seg => {
  const ex = x + side * Math.sin(rad(a)) * l1;
  const ey = y + Math.cos(rad(a)) * l1;
  const fa = a - b;
  const hx = ex + side * Math.sin(rad(fa)) * l2;
  const hy = ey + Math.cos(rad(fa)) * l2;
  return { x, y, ex, ey, hx, hy, fa };
};

const Hand: React.FC<{ x: number; y: number; ang: number; side: number; f: Fill; grip?: boolean; point?: boolean }> = ({ x, y, ang, side, f, grip, point }) => {
  // Rotate so the hand continues the forearm.
  const rot = side === 1 ? -ang : ang;
  const fingers = [-10, -3.5, 3, 9.5];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${side} 1)`}>
      <path d="M -15 -6 C -17 10 -13 26 0 28 C 13 28 17 12 15 -6 Z" fill={f("skin")} />
      {fingers.map((fx, i) => {
        const len = point && i === 1 ? 34 : grip ? 12 : [22, 27, 26, 20][i];
        return (
          <g key={i}>
            <rect x={fx - 4} y={18} width={8} height={len} rx={4} fill={f("skin")} />
            {!grip ? <path d={`M ${fx - 2.5} ${18 + len - 6} q 2.5 2 5 0`} stroke={f("skinShade")} strokeWidth={1.4} fill="none" /> : null}
          </g>
        );
      })}
      {/* thumb */}
      <path d="M 13 4 C 24 8 26 18 20 22 C 16 24 12 18 10 12 Z" fill={f("skin")} />
      <path d="M -12 22 C -4 26 6 26 12 21" stroke={f("skinShade")} strokeWidth={2} fill="none" opacity={0.7} />
    </g>
  );
};

/** A tapered capsule from (x1, y1) to (x2, y2), w1 → w2 wide, with rounded ends. */
const capsule = (x1: number, y1: number, x2: number, y2: number, w1: number, w2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const a = w1 / 2;
  const b = w2 / 2;
  const ux = dx / L;
  const uy = dy / L;
  const k = 1.33; // cubic approximation of a half circle
  const P = (x: number, y: number) => `${x} ${y}`;
  return [
    `M ${P(x1 + nx * a, y1 + ny * a)}`,
    `L ${P(x2 + nx * b, y2 + ny * b)}`,
    `C ${P(x2 + nx * b + ux * b * k, y2 + ny * b + uy * b * k)} ${P(x2 - nx * b + ux * b * k, y2 - ny * b + uy * b * k)} ${P(x2 - nx * b, y2 - ny * b)}`,
    `L ${P(x1 - nx * a, y1 - ny * a)}`,
    `C ${P(x1 - nx * a - ux * a * k, y1 - ny * a - uy * a * k)} ${P(x1 + nx * a - ux * a * k, y1 + ny * a - uy * a * k)} ${P(x1 + nx * a, y1 + ny * a)}`,
    "Z",
  ].join(" ");
};

const Limb: React.FC<{ s: Seg; w1: number; w2: number; c1: string; c2: string; f: Fill; mono?: boolean }> = ({ s, w1, w2, c1, c2, f, mono }) => {
  const wm = (w1 + w2) / 2;
  return (
    <g>
      <path d={capsule(s.ex, s.ey, s.hx, s.hy, wm * 0.92, w2 * 0.8)} fill={f(c2)} />
      <path d={capsule(s.x, s.y, s.ex, s.ey, w1, wm * 0.92)} fill={f(c1)} />
      {!mono ? (
        // Soft form shadow on the side away from the key light (one group, so joints don't double up).
        <g opacity={0.1} fill="#1A0E14">
          <path d={capsule(s.x + w1 * 0.22, s.y, s.ex + wm * 0.2, s.ey, w1 * 0.45, wm * 0.4)} />
          <path d={capsule(s.ex + wm * 0.2, s.ey, s.hx + w2 * 0.18, s.hy, wm * 0.4, w2 * 0.35)} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------------- the head ---------------- */

const Eye: React.FC<{ x: number; y: number; sx: number; closure: number; lookX: number; lookY: number; f: Fill; id: string; mono: boolean }> = ({
  x, y, sx, closure, lookX, lookY, f, id, mono,
}) => {
  const w = 15;
  const h = 10;
  const ctrl = -1.75 * h + clamp(closure) * 3.05 * h;
  const clip = `${id}-c`;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      <clipPath id={clip}>
        <path d={`M ${-w} 0 Q 0 ${-h * 1.6} ${w} 0 Q 0 ${h * 1.2} ${-w} 0 Z`} />
      </clipPath>
      {/* socket shadow */}
      <ellipse cx={0} cy={-2} rx={w + 6} ry={h + 5} fill={f("skinShade")} opacity={mono ? 0 : 0.45} />
      <path d={`M ${-w} 0 Q 0 ${-h * 1.6} ${w} 0 Q 0 ${h * 1.2} ${-w} 0 Z`} fill={f("sclera")} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={lookX} cy={lookY} r={7.6} fill={f("iris")} />
        <circle cx={lookX} cy={lookY} r={7.6} fill="none" stroke="#1A0E14" strokeOpacity={0.55} strokeWidth={1.6} />
        <circle cx={lookX + 1} cy={lookY + 1.5} r={4.6} fill={f("irisHi")} opacity={0.55} />
        <circle cx={lookX} cy={lookY} r={3.4} fill="#120A08" />
        <circle cx={lookX - 2.4} cy={lookY - 2.6} r={1.9} fill="#FFFFFF" />
        <circle cx={lookX + 2.4} cy={lookY + 2} r={0.9} fill="#FFFFFF" opacity={0.8} />
        {/* upper-lid shadow on the eyeball */}
        <path d={`M ${-w} -2 Q 0 ${-h * 1.4} ${w} -2 L ${w} -12 L ${-w} -12 Z`} fill="#1A0E14" opacity={0.18} />
      </g>
      {/* upper lid */}
      <path d={`M ${-w - 3} -3 Q 0 ${-h * 2.2} ${w + 3} -3 L ${w + 3} ${-h - 10} L ${-w - 3} ${-h - 10} Z`} fill="none" />
      <path d={`M ${-w - 2} 0 Q 0 ${ctrl} ${w + 2} 0 L ${w + 2} ${-h - 8} L ${-w - 2} ${-h - 8} Z`} fill={f("skin")} />
      <path d={`M ${-w - 2} 0.5 Q 0 ${ctrl} ${w + 2} -0.5`} fill="none" stroke={f("lash")} strokeWidth={2.8} strokeLinecap="round" />
      {/* crease and lower lid */}
      <path d={`M ${-w + 1} ${-h - 1} Q 0 ${-h * 2} ${w} ${-h + 1}`} fill="none" stroke={f("skinShade")} strokeWidth={1.6} opacity={0.8} />
      <path d={`M ${-w + 3} 3 Q 0 ${h * 1.35} ${w - 2} 2`} fill="none" stroke={f("skinShade")} strokeWidth={1.3} opacity={0.7} />
    </g>
  );
};

const BROWS: Record<HeroExpression, { l: number; r: number; tilt: number; smile: number; lid: number }> = {
  neutral: { l: 0, r: 0, tilt: 0, smile: 0.1, lid: 0.14 },
  happy: { l: -3, r: -3, tilt: 0, smile: 0.9, lid: 0.26 },
  surprised: { l: -9, r: -9, tilt: -2, smile: 0, lid: 0 },
  worried: { l: -2, r: -2, tilt: 6, smile: -0.5, lid: 0.12 },
  thinking: { l: -6, r: 2, tilt: -2, smile: -0.1, lid: 0.3 },
  determined: { l: 3, r: 3, tilt: -6, smile: -0.15, lid: 0.32 },
};

const Head: React.FC<{
  outfit: HeroOutfit; t: number; turn: number; expression: HeroExpression; talking: boolean; seed: number; f: Fill; mono: boolean; uid: string;
}> = ({ outfit, t, turn, expression, talking, seed, f, mono, uid }) => {
  const fx = turn * 20; // facial centre slides with the turn
  const chin = turn * 14;
  const ex = BROWS[expression];
  const closure = Math.max(ex.lid, blinkAt(t, seed));
  // Small saccades: the eyes jump between targets, then hold.
  const dart = Math.floor(t / 38);
  const lookX = clamp(turn * 3.5 + (hash(dart + seed) - 0.5) * 4, -5, 5);
  const lookY = (hash(dart * 3 + seed) - 0.5) * 2;
  const v = talking ? viseme(t, seed) : { open: 0, wide: 0.5 };
  const eyeX = (s: number) => fx + s * 25 * (1 - 0.25 * Math.max(0, s * turn));
  const eyeSX = (s: number) => 1 - 0.38 * Math.max(0, s * turn);
  const earVisible = (s: number) => s * turn < 0.35;
  const earX = (s: number) => s * 58 - turn * 20;

  const mouthX = fx + turn * 6;
  const mouthY = -42;
  const mw = 17 + v.wide * 6 + ex.smile * 3;
  const smile = ex.smile * 6;
  const open = v.open * 13 + (expression === "surprised" ? 6 : 0);

  const skull = "M -60 -100 C -62 -150 -30 -172 0 -172 C 32 -172 62 -150 60 -100";
  const jaw = `M -60 -104 C -60 -60 -40 -14 ${chin} -6 C ${chin + 34} -12 ${60 + turn * 4} -60 60 -104 Z`;

  return (
    <g>
      {/* hair / headcloth behind the head (parallax: moves against the turn) */}
      <g transform={`translate(${-turn * 8} 0)`}>
        {outfit === "roman" ? <path d="M -66 -96 C -74 -160 -30 -186 4 -184 C 44 -184 74 -156 66 -96 C 60 -120 40 -132 0 -134 C -36 -132 -58 -120 -66 -96 Z" fill={f("hair")} /> : null}
        {outfit === "egyptian" ? (
          <path d="M -70 -96 C -78 -170 -30 -194 4 -192 C 44 -192 80 -166 70 -96 L 78 -10 C 60 -4 52 -30 54 -70 L -54 -70 C -52 -30 -62 -4 -80 -10 Z" fill={f("cloth")} />
        ) : null}
        {outfit === "surgeon" ? <path d="M -64 -98 C -70 -158 -30 -182 4 -180 C 44 -180 72 -154 64 -98 Z" fill={f("hair")} /> : null}
      </g>

      {/* ears */}
      {[-1, 1].map((s) =>
        earVisible(s) ? (
          <g key={s} transform={`translate(${earX(s)} -92) scale(${s * (1 - Math.abs(turn) * 0.2)} 1)`}>
            <path d="M 0 -18 C 14 -24 20 -4 14 10 C 10 20 2 22 -2 16 Z" fill={f("skin")} />
            <path d="M 3 -10 C 11 -12 13 0 9 8" fill="none" stroke={f("skinShade")} strokeWidth={2.4} />
          </g>
        ) : null,
      )}

      {/* neck shadow + face */}
      <path d={skull} fill={f("skin")} />
      <path d={jaw} fill={f("skin")} />
      {!mono ? (
        <>
          {/* form shading: far side of the face, under the cheekbone, jaw line */}
          <path d={`M ${30 + turn * 10} -150 C ${70} -120 ${64} -60 ${chin + 10} -8 C ${chin + 40} -40 ${56} -90 ${30 + turn * 10} -150 Z`} fill={f("skinShade")} opacity={0.28 + Math.max(0, -turn) * 0.2} />
          <ellipse cx={fx - 30} cy={-62} rx={16} ry={10} fill={f("blush")} opacity={0.35} />
          <ellipse cx={fx + 32 - turn * 6} cy={-62} rx={14 * (1 - Math.max(0, turn) * 0.4)} ry={9} fill={f("blush")} opacity={0.3} />
          <path d={`M -44 -150 C -30 -166 10 -168 30 -156`} stroke={lighten("#FFFFFF", 0)} strokeOpacity={0.18} strokeWidth={10} fill="none" strokeLinecap="round" />
        </>
      ) : null}

      {/* stubble / sideburns */}
      {outfit === "roman" && !mono ? (
        <path d={`M -56 -80 C -50 -40 -30 -12 ${chin} -6 C ${chin + 32} -12 54 -40 56 -80 C 44 -50 20 -34 ${fx} -30 C -22 -34 -44 -50 -56 -80 Z`} fill="#3A2A20" opacity={0.16} />
      ) : null}
      {outfit === "surgeon" ? (
        <>
          {[-1, 1].map((s) =>
            earVisible(s) ? (
              <path key={s} d={`M ${s * 58 - turn * 18} -112 C ${s * 62 - turn * 18} -80 ${s * 54 - turn * 16} -52 ${s * 40 - turn * 10} -38 C ${s * 36 - turn * 10} -60 ${s * 46 - turn * 14} -86 ${s * 46 - turn * 16} -112 Z`} fill={f("hair")} />
            ) : null,
          )}
        </>
      ) : null}

      {/* eyes */}
      {[-1, 1].map((s) => (
        <Eye key={s} x={eyeX(s)} y={-98} sx={eyeSX(s)} closure={closure} lookX={lookX} lookY={lookY} f={f} id={`${uid}-e${s}`} mono={mono} />
      ))}

      {/* brows */}
      {[-1, 1].map((s) => {
        const by = -120 + (s === -1 ? ex.l : ex.r);
        const tilt = ex.tilt * s;
        const sx = eyeSX(s);
        return (
          <g key={s} transform={`translate(${eyeX(s)} ${by}) rotate(${tilt}) scale(${s * sx} 1)`}>
            <path d="M -17 3 C -10 -4 5 -6 17 -2 C 16 0 15 1 14 1 C 4 -1 -8 1 -15 6 Z" fill={f(outfit === "surgeon" ? "hairHi" : "hair")} />
          </g>
        );
      })}

      {/* nose: bridge highlight, side shadow, nostrils */}
      <g transform={`translate(${fx + turn * 10} 0)`}>
        {!mono ? <path d={`M -2 -104 C ${-4 + turn * 4} -90 ${turn * 8} -78 ${4 + turn * 6} -70`} stroke={f("skinShade")} strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" /> : null}
        <path d={`M ${-10} -68 C ${-8 + turn * 4} -60 ${10 + turn * 6} -60 ${12 + turn * 4} -68 C ${8 + turn * 8} -74 ${turn * 8} -76 ${-10} -68 Z`} fill={f("skin")} />
        <path d={`M ${-8} -66 q 4 4 8 1 M ${6 + turn * 4} -65 q 3 2 6 -2`} stroke={f("skinShade")} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {!mono ? <circle cx={-4 + turn * 4} cy={-84} r={2.4} fill="#FFFFFF" opacity={0.35} /> : null}
      </g>

      {/* mouth */}
      <g transform={`translate(${mouthX} ${mouthY})`}>
        {open > 1.5 ? (
          <>
            <path d={`M ${-mw} ${-smile * 0.4} Q 0 ${open * 2.1} ${mw} ${-smile * 0.4} Q 0 ${-2} ${-mw} ${-smile * 0.4} Z`} fill="#3A1218" />
            <path d={`M ${-mw * 0.7} -1 Q 0 3 ${mw * 0.7} -1 L ${mw * 0.6} 1.5 Q 0 5 ${-mw * 0.6} 1.5 Z`} fill="#F4EEE6" />
            <ellipse cx={0} cy={open * 1.3} rx={mw * 0.45} ry={open * 0.45} fill="#B4505A" />
          </>
        ) : null}
        {/* upper lip */}
        <path d={`M ${-mw - 2} ${-smile * 0.5} C ${-mw * 0.5} -6 -4 -7 0 -5 C 4 -7 ${mw * 0.5} -6 ${mw + 2} ${-smile * 0.5} C ${mw * 0.4} -2 ${-mw * 0.4} -2 ${-mw - 2} ${-smile * 0.5} Z`} fill={f("lips")} />
        {/* lower lip */}
        <path d={`M ${-mw * 0.8} ${open * 0.4 - smile * 0.3} C ${-mw * 0.5} ${open * 2.2 + 8} ${mw * 0.5} ${open * 2.2 + 8} ${mw * 0.8} ${open * 0.4 - smile * 0.3} C ${mw * 0.3} ${open * 2 + 2} ${-mw * 0.3} ${open * 2 + 2} ${-mw * 0.8} ${open * 0.4 - smile * 0.3} Z`} fill={f("lips")} />
        <path d={`M ${-mw - 3} ${-smile} Q 0 ${smile * 0.7 + (open > 1.5 ? open * 0.6 : 0)} ${mw + 3} ${-smile}`} stroke={f("lipLine")} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        {!mono ? <ellipse cx={0} cy={open * 2 + 16} rx={10} ry={3} fill={f("skinShade")} opacity={0.45} /> : null}
      </g>

      {/* hair / headcloth in front */}
      <g transform={`translate(${turn * 6} 0)`}>
        {outfit === "roman" ? (
          <g>
            <path d="M -64 -110 C -68 -168 -28 -184 2 -182 C 36 -182 70 -164 64 -110 C 50 -138 24 -146 0 -146 C -26 -146 -52 -138 -64 -110 Z" fill={f("hair")} />
            {Array.from({ length: 15 }).map((_, i) => {
              const a = rad(192 + i * 11.2);
              const cx = Math.cos(a) * 62;
              const cy = -112 + Math.sin(a) * 66;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={12 + hash(i + 3) * 4} fill={f("hair")} />
                  {!mono ? <path d={`M ${cx - 5} ${cy - 2} q 5 -6 10 0`} stroke={f("hairHi")} strokeWidth={2} fill="none" /> : null}
                </g>
              );
            })}
          </g>
        ) : null}
        {outfit === "egyptian" ? (
          <g>
            <path d="M -66 -124 C -60 -176 64 -176 68 -124 C 40 -134 -40 -134 -66 -124 Z" fill={f("cloth")} />
            <path d="M -66 -124 C -40 -134 40 -134 68 -124 L 66 -116 C 40 -126 -40 -126 -64 -116 Z" fill={f("clothStripe")} />
            {!mono ? [-36, -10, 16, 42].map((x) => <path key={x} d={`M ${x} -170 C ${x + 4} -150 ${x + 2} -140 ${x} -130`} stroke={darken("#E8DCC0", 0.25)} strokeWidth={1.6} fill="none" opacity={0.6} />) : null}
          </g>
        ) : null}
        {outfit === "surgeon" ? (
          <g>
            {/* side parting, combed over, grey at the temples */}
            <path d="M -62 -118 C -64 -160 -20 -178 14 -174 C 46 -170 66 -150 64 -118 C 52 -144 30 -152 -6 -150 C -30 -148 -50 -138 -62 -118 Z" fill={f("hair")} />
            <path d="M -20 -150 C 0 -168 40 -164 60 -138" stroke={f("hairHi")} strokeWidth={2.4} fill="none" opacity={0.7} />
            <path d="M -62 -118 C -62 -130 -56 -138 -50 -140 L -48 -112 Z" fill={f("hairHi")} opacity={0.8} />
            <path d="M 64 -118 C 64 -130 60 -138 54 -140 L 52 -112 Z" fill={f("hairHi")} opacity={0.8} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ---------------- the whole figure ---------------- */

const Body: React.FC<{
  outfit: HeroOutfit; t: number; turn: number; gesture: HeroGesture; expression: HeroExpression; talking: boolean; seed: number; f: Fill; fl: Fill; mono: boolean; uid: string;
}> = ({ outfit, t, turn, gesture, expression, talking, seed, f, fl, mono, uid }) => {
  const walking = gesture === "walk";
  const ph = t / 5.2;
  const breathe = Math.sin(t / 22 + seed);
  const bob = walking ? -Math.abs(Math.sin(ph)) * 10 : 0;
  const sway = walking ? 0 : Math.sin(t / 47 + seed) * 4;
  const bx = 200 + sway;
  const shY = 218 - breathe * 2 + bob;
  const tw = 1 - 0.14 * Math.abs(turn); // torso narrows as it turns
  const hipY = 520 + bob;
  const shoulder = (s: number) => ({ x: bx + s * 92 * tw + turn * 6, y: shY + 8 });

  // Legs
  const stride = walking ? Math.sin(ph) * 26 : 0;
  const legA = (s: number) => (walking ? s * stride : s * 3 + (s === 1 ? 2 : 0));
  const kneeB = (s: number) => (walking ? Math.max(0, -Math.sin(ph) * s) * 34 + 4 : 3);
  const legs = [-1, 1].map((s) => twoBone(bx + s * 36 * tw, hipY, s, legA(s), -kneeB(s), 240, 230));

  // Arms: gestures
  const talkLift = gesture === "talk" ? 0.5 + 0.5 * Math.sin(t / 14) : 0;
  const armPose = (s: number): [number, number] => {
    if (walking) return [s * -Math.sin(ph) * 22 + 6, 18];
    if (gesture === "point" && s === 1) return [70 + Math.sin(t / 30) * 2, 8];
    if (gesture === "hold" && s === 1) return [14, 118];
    if (gesture === "talk" && s === 1) return [18 + talkLift * 10, 70 + talkLift * 40];
    return [10 + Math.sin(t / 47 + s) * 1.5, 10];
  };
  const arms = [-1, 1].map((s) => {
    const sh = shoulder(s);
    const [a, b] = armPose(s);
    return twoBone(sh.x, sh.y, s, a, b, 165, 150);
  });

  const legSkin = outfit === "surgeon" ? "trouser" : "skin";
  const armUpper = outfit === "roman" ? "tunic" : outfit === "surgeon" ? "coat" : "skin";
  const armLower = outfit === "surgeon" ? "coat" : "skin";

  const far = turn > 0.25 ? 1 : turn < -0.25 ? -1 : 0; // the arm on the far side is drawn behind

  const Leg = (s: number) => {
    const L = legs[s === -1 ? 0 : 1];
    return (
      <g key={`leg${s}`}>
        <Limb s={L} w1={outfit === "surgeon" ? 70 : 62} w2={outfit === "surgeon" ? 52 : 40} c1={legSkin} c2={legSkin} f={fl} mono={mono} />
        {outfit !== "surgeon" && !mono ? <path d={`M ${L.ex - 12} ${L.ey - 4} q 12 7 24 0`} stroke={f("skinShade")} strokeWidth={2} fill="none" opacity={0.35} /> : null}
        {/* foot */}
        <g transform={`translate(${L.hx} ${L.hy}) scale(${s === -1 && turn < 0 ? -1 : 1} 1)`}>
          {outfit === "surgeon" ? (
            <>
              <path d="M -26 -14 C -28 12 -20 24 -8 26 L 46 26 C 54 26 56 14 46 8 C 34 2 20 -4 18 -14 Z" fill={f("boot")} />
              {!mono ? <path d="M 4 6 C 20 6 34 10 44 14" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
            </>
          ) : (
            <>
              <path d="M -20 -10 C -22 10 -14 22 -4 24 L 40 24 C 50 24 50 12 40 8 C 28 4 16 -2 14 -10 Z" fill={f("skin")} />
              <path d="M -22 18 L 46 18 L 46 26 L -22 26 Z" fill={f("sandal")} />
              <path d="M -16 -2 L 30 10 M 2 -6 L 20 14 M -18 -14 L 16 -14" stroke={f("sandal")} strokeWidth={5} strokeLinecap="round" />
            </>
          )}
        </g>
      </g>
    );
  };

  const Arm = (s: number) => {
    const A = arms[s === -1 ? 0 : 1];
    const sleeveLen = outfit === "roman" ? 0.55 : 1;
    const mx = A.x + (A.ex - A.x) * sleeveLen;
    const my = A.y + (A.ey - A.y) * sleeveLen;
    return (
      <g key={`arm${s}`} opacity={s === far ? 0.96 : 1}>
        <Limb s={A} w1={outfit === "surgeon" ? 54 : 46} w2={outfit === "surgeon" ? 42 : 34} c1={outfit === "surgeon" ? "coat" : "skin"} c2={armLower} f={fl} mono={mono} />
        {outfit !== "surgeon" ? <path d={capsule(A.x, A.y, mx, my, outfit === "roman" ? 60 : 48, outfit === "roman" ? 54 : 44)} fill={fl(armUpper)} /> : null}
        {outfit === "surgeon" ? (
          <path d={capsule(A.hx - (A.hx - A.ex) * 0.14, A.hy - (A.hy - A.ey) * 0.14, A.hx, A.hy, 36, 34)} fill={f("shirt")} />
        ) : null}
        <Hand x={A.hx} y={A.hy} ang={A.fa} side={s} f={f} grip={gesture === "hold" && s === 1} point={gesture === "point" && s === 1} />
      </g>
    );
  };

  const cx = bx + turn * 8;
  const T = (dx: number) => cx + dx * tw;

  const torso = () => {
    if (outfit === "roman") {
      return (
        <g>
          {/* cloak behind */}
          <path d={`M ${T(-100)} ${shY} C ${T(-140)} 380 ${T(-130)} 560 ${T(-110)} 680 L ${T(110)} 680 C ${T(130)} 560 ${T(140)} 380 ${T(100)} ${shY} Z`} fill={f("cloakShade")} />
          {/* tunic */}
          <path d={`M ${T(-96)} ${shY} C ${T(-104)} 320 ${T(-92)} 420 ${T(-100)} 700 C ${T(-40)} 712 ${T(40)} 706 ${T(100)} 700 C ${T(92)} 420 ${T(104)} 320 ${T(96)} ${shY} C ${T(40)} ${shY - 12} ${T(-40)} ${shY - 12} ${T(-96)} ${shY} Z`} fill={f("tunic")} />
          {[-1, 1].map((s) => <path key={s} d={`M ${T(s * 42)} ${shY - 6} L ${T(s * 42)} 702`} stroke={f("clavi")} strokeWidth={13} />)}
          {/* neckline */}
          <path d={`M ${T(-36)} ${shY - 8} C ${T(-20)} ${shY + 26} ${T(20)} ${shY + 26} ${T(36)} ${shY - 8}`} fill={f("skin")} stroke={f("tunicShade")} strokeWidth={3} />
          {/* belt, blousing over it, folds */}
          <path d={`M ${T(-102)} 440 C ${T(-40)} 470 ${T(40)} 470 ${T(102)} 440 L ${T(100)} 470 C ${T(40)} 492 ${T(-40)} 492 ${T(-100)} 470 Z`} fill={f("tunicShade")} opacity={0.8} />
          <path d={`M ${T(-100)} 458 C ${T(-40)} 476 ${T(40)} 476 ${T(100)} 458 L ${T(100)} 480 C ${T(40)} 498 ${T(-40)} 498 ${T(-100)} 480 Z`} fill={f("belt")} />
          <rect x={T(-10)} y={466} width={22 * tw} height={24} rx={4} fill={f("buckle")} />
          {!mono ? [-70, -30, 10, 50, 80].map((x, i) => <path key={i} d={`M ${T(x)} 500 C ${T(x + 6)} 580 ${T(x - 4)} 640 ${T(x + 4)} 698`} stroke={f("tunicShade")} strokeWidth={3} fill="none" opacity={0.75} />) : null}
          {!mono ? [-60, 0, 60].map((x, i) => <path key={i} d={`M ${T(x)} 300 C ${T(x + 10)} 360 ${T(x)} 400 ${T(x + 6)} 440`} stroke={f("tunicShade")} strokeWidth={2.5} fill="none" opacity={0.5} />) : null}
          {/* cloak draped over the left shoulder, pinned at the right */}
          <path d={`M ${T(-104)} ${shY - 6} C ${T(-60)} ${shY - 20} ${T(40)} ${shY - 8} ${T(86)} ${shY + 10} C ${T(40)} 300 ${T(-30)} 380 ${T(-70)} 560 C ${T(-96)} 520 ${T(-110)} 400 ${T(-104)} ${shY - 6} Z`} fill={f("cloak")} />
          {!mono ? [0, 1, 2].map((i) => <path key={i} d={`M ${T(60 - i * 34)} ${shY + 14 + i * 20} C ${T(30 - i * 30)} ${300 + i * 30} ${T(-20 - i * 20)} ${380 + i * 30} ${T(-56 - i * 10)} ${500 + i * 18}`} stroke={f("cloakShade")} strokeWidth={4} fill="none" opacity={0.8} />) : null}
          <circle cx={T(82)} cy={shY + 8} r={13} fill={f("buckle")} />
          <circle cx={T(82)} cy={shY + 8} r={6} fill="none" stroke={f("belt")} strokeWidth={2} />
        </g>
      );
    }
    if (outfit === "egyptian") {
      return (
        <g>
          {/* bare torso with soft anatomy */}
          <path d={`M ${T(-98)} ${shY} C ${T(-112)} 300 ${T(-84)} 420 ${T(-78)} 490 L ${T(78)} 490 C ${T(84)} 420 ${T(112)} 300 ${T(98)} ${shY} C ${T(40)} ${shY - 14} ${T(-40)} ${shY - 14} ${T(-98)} ${shY} Z`} fill={f("skin")} />
          {!mono ? (
            <g stroke={f("skinShade")} fill="none" strokeLinecap="round">
              <path d={`M ${T(-70)} 330 C ${T(-40)} 352 ${T(-10)} 352 ${T(-4)} 330`} strokeWidth={4} opacity={0.6} />
              <path d={`M ${T(70)} 330 C ${T(40)} 352 ${T(10)} 352 ${T(4)} 330`} strokeWidth={4} opacity={0.6} />
              <path d={`M ${T(0)} 270 L ${T(0)} 470`} strokeWidth={3} opacity={0.35} />
              <path d={`M ${T(-36)} 400 C ${T(-20)} 404 ${T(20)} 404 ${T(36)} 400`} strokeWidth={2.5} opacity={0.35} />
              <circle cx={T(0)} cy={455} r={3} fill={f("skinShade")} stroke="none" opacity={0.6} />
              <path d={`M ${T(-56)} ${shY + 6} C ${T(-30)} ${shY + 22} ${T(30)} ${shY + 22} ${T(56)} ${shY + 6}`} strokeWidth={3} opacity={0.5} />
            </g>
          ) : null}
          {!mono ? <path d={`M ${T(-80)} 260 C ${T(-60)} 240 ${T(-20)} 236 ${T(-6)} 250`} stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
          {/* amulet on a cord */}
          <path d={`M ${T(-40)} ${shY - 4} C ${T(-30)} 290 ${T(30)} 290 ${T(40)} ${shY - 4}`} stroke={f("cord")} strokeWidth={3} fill="none" />
          <path d={`M ${T(-8)} 286 L ${T(8)} 286 L ${T(4)} 312 L ${T(-4)} 312 Z`} fill={f("amulet")} />
          {/* rope coil over the shoulder */}
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={T(-70 + i * 4)} cy={330 + i * 6} rx={46} ry={96} fill="none" stroke={f("rope")} strokeWidth={9} transform={`rotate(${-18 + i * 4} ${T(-70)} 330)`} />
          ))}
          {/* kilt (shendyt) with a pleated front panel */}
          <path d={`M ${T(-86)} 478 C ${T(-96)} 560 ${T(-92)} 640 ${T(-84)} 700 C ${T(-20)} 712 ${T(40)} 712 ${T(88)} 700 C ${T(96)} 620 ${T(92)} 560 ${T(86)} 478 Z`} fill={f("kilt")} />
          <path d={`M ${T(-6)} 492 L ${T(66)} 492 L ${T(40)} 706 L ${T(-14)} 706 Z`} fill={f("kiltShade")} opacity={0.6} />
          {!mono ? Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${T(-2 + i * 10)} 494 L ${T(-12 + i * 8)} 704`} stroke={f("kiltShade")} strokeWidth={2} />) : null}
          <path d={`M ${T(-90)} 470 C ${T(-30)} 486 ${T(30)} 486 ${T(90)} 470 L ${T(90)} 494 C ${T(30)} 508 ${T(-30)} 508 ${T(-90)} 494 Z`} fill={f("sash")} />
          <path d={`M ${T(4)} 494 C ${T(-6)} 520 ${T(-2)} 540 ${T(10)} 556 C ${T(16)} 540 ${T(20)} 516 ${T(12)} 494 Z`} fill={f("sash")} />
        </g>
      );
    }
    // surgeon
    return (
      <g>
        {/* coat skirts behind the legs */}
        <path d={`M ${T(-100)} 470 C ${T(-118)} 580 ${T(-116)} 680 ${T(-106)} 750 L ${T(106)} 750 C ${T(116)} 680 ${T(118)} 580 ${T(100)} 470 Z`} fill={f("coatShade")} />
        {/* shirt, waistcoat */}
        <path d={`M ${T(-60)} ${shY} L ${T(60)} ${shY} L ${T(66)} 520 L ${T(-66)} 520 Z`} fill={f("waist")} />
        <path d={`M ${T(-34)} ${shY - 10} L ${T(34)} ${shY - 10} L ${T(0)} 330 Z`} fill={f("shirt")} />
        {/* black stock and collar points */}
        <path d={`M ${T(-30)} ${shY - 14} C ${T(-20)} ${shY + 14} ${T(20)} ${shY + 14} ${T(30)} ${shY - 14} L ${T(22)} ${shY + 22} C ${T(10)} ${shY + 30} ${T(-10)} ${shY + 30} ${T(-22)} ${shY + 22} Z`} fill={f("stock")} />
        <path d={`M ${T(-30)} ${shY - 16} L ${T(-14)} ${shY - 2} L ${T(-34)} ${shY + 4} Z M ${T(30)} ${shY - 16} L ${T(14)} ${shY - 2} L ${T(34)} ${shY + 4} Z`} fill={f("shirt")} />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={T(4)} cy={350 + i * 34} r={5} fill={f("chain")} />)}
        {/* watch chain and fob pocket */}
        <path d={`M ${T(4)} 418 C ${T(20)} 452 ${T(46)} 452 ${T(58)} 430`} stroke={f("chain")} strokeWidth={3} fill="none" />
        {/* frock coat body with lapels */}
        <path d={`M ${T(-100)} ${shY} C ${T(-110)} 330 ${T(-100)} 420 ${T(-104)} 520 L ${T(-56)} 520 L ${T(-44)} 330 L ${T(-34)} ${shY - 4} Z`} fill={f("coat")} />
        <path d={`M ${T(100)} ${shY} C ${T(110)} 330 ${T(100)} 420 ${T(104)} 520 L ${T(56)} 520 L ${T(44)} 330 L ${T(34)} ${shY - 4} Z`} fill={f("coat")} />
        <path d={`M ${T(-34)} ${shY - 4} L ${T(-62)} 300 L ${T(-44)} 312 L ${T(-48)} 380 L ${T(-36)} 330 Z`} fill={f("lapel")} />
        <path d={`M ${T(34)} ${shY - 4} L ${T(62)} 300 L ${T(44)} 312 L ${T(48)} 380 L ${T(36)} 330 Z`} fill={f("lapel")} />
        {/* waist seam and coat skirt front */}
        <path d={`M ${T(-104)} 506 C ${T(-40)} 520 ${T(40)} 520 ${T(104)} 506 L ${T(104)} 528 C ${T(40)} 540 ${T(-40)} 540 ${T(-104)} 528 Z`} fill={f("coatShade")} />
        <path d={`M ${T(-104)} 520 C ${T(-112)} 600 ${T(-108)} 680 ${T(-98)} 746 L ${T(-62)} 746 C ${T(-66)} 660 ${T(-64)} 590 ${T(-58)} 520 Z`} fill={f("coat")} />
        <path d={`M ${T(104)} 520 C ${T(112)} 600 ${T(108)} 680 ${T(98)} 746 L ${T(62)} 746 C ${T(66)} 660 ${T(64)} 590 ${T(58)} 520 Z`} fill={f("coat")} />
        {!mono ? <path d={`M ${T(-86)} 260 C ${T(-90)} 330 ${T(-86)} 420 ${T(-90)} 500`} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={10} fill="none" strokeLinecap="round" /> : null}
      </g>
    );
  };

  // Neck
  const neck = (
    <g>
      <path d={`M ${cx - 24} ${shY - 40} L ${cx - 26} ${shY + 6} C ${cx - 10} ${shY + 16} ${cx + 10} ${shY + 16} ${cx + 26} ${shY + 6} L ${cx + 24} ${shY - 40} Z`} fill={f("skin")} />
      {!mono ? <path d={`M ${cx - 24} ${shY - 36} C ${cx - 8} ${shY - 20} ${cx + 8} ${shY - 20} ${cx + 24} ${shY - 36} L ${cx + 24} ${shY - 46} L ${cx - 24} ${shY - 46} Z`} fill={f("skinShade")} opacity={0.6} /> : null}
    </g>
  );

  const headTilt = Math.sin(t / 37 + seed) * 1.6 + (talking ? Math.sin(t / 9) * 1.2 : 0);
  const headY = shY - 30 + (walking ? 0 : Math.sin(t / 22 + seed + 0.8) * 1.2);

  return (
    <g>
      {far !== 0 ? Arm(far) : null}
      {Leg(-1)}
      {Leg(1)}
      {torso()}
      {neck}
      <g transform={`translate(${cx + turn * 4} ${headY}) rotate(${headTilt} 0 -20)`}>
        <Head outfit={outfit} t={t} turn={turn} expression={expression} talking={talking} seed={seed} f={f} mono={mono} uid={uid} />
      </g>
      {[-1, 1].filter((s) => s !== far).map((s) => Arm(s))}
      {/* props */}
      {gesture === "hold" ? (
        <g transform={`translate(${arms[1].hx} ${arms[1].hy + 14})`}>
          {outfit === "roman" ? (
            <>
              <rect x={-60} y={-14} width={120} height={28} rx={14} fill={f("scroll")} />
              <ellipse cx={-60} cy={0} rx={8} ry={14} fill={f("scrollShade")} />
              <ellipse cx={60} cy={0} rx={8} ry={14} fill={f("scrollShade")} />
            </>
          ) : outfit === "surgeon" ? (
            <>
              <circle cx={0} cy={6} r={26} fill={f("watch")} />
              <circle cx={0} cy={6} r={20} fill="#F4EEDC" />
              <line x1={0} y1={6} x2={0} y2={-8} stroke="#1A0E14" strokeWidth={2.5} />
              <line x1={0} y1={6} x2={10} y2={10} stroke="#1A0E14" strokeWidth={2} />
              <rect x={-5} y={-26} width={10} height={8} rx={2} fill={f("watch")} />
            </>
          ) : (
            <path d="M -30 -10 C -20 -30 20 -30 30 -10 C 20 10 -20 10 -30 -10 Z" fill={f("rope")} />
          )}
        </g>
      ) : null}
    </g>
  );
};

export const HeroCharacter: React.FC<{
  x: number;
  /** Ground line (feet). */
  y: number;
  height?: number;
  outfit: HeroOutfit;
  /** −1 (3/4 to the left) … 0 (front) … 1 (3/4 to the right). */
  turn?: number;
  gesture?: HeroGesture;
  expression?: HeroExpression;
  talking?: boolean;
  seed?: number;
  rim?: boolean;
  shadow?: boolean;
  /** Horizontal speed while walking, so the feet don't slide (px per frame at this height). */
  phase?: number;
}> = ({ x, y, height = 700, outfit, turn = 0.25, gesture = "idle", expression = "neutral", talking = false, seed = 1, rim = true, shadow = true, phase = 0 }) => {
  const frame = useCurrentFrame();
  const g = useGrade();
  const uid = React.useId().replace(/:/g, "");
  const t = frame + phase;
  const P = PALETTES[outfit];

  // Derived tones for shading.
  const tones: Record<string, string> = {
    ...P,
    skinShade: darken(P.skin, 0.22),
    blush: mix(P.skin, "#D0504A", 0.35),
    sclera: "#F6F0E6",
    irisHi: lighten(P.iris, 0.45),
    lash: darken(P.hair, 0.35),
    lipLine: darken(P.lips, 0.45),
    tunicShade: darken(P.tunic ?? "#999999", 0.18),
    cloakShade: darken(P.cloak ?? "#999999", 0.28),
    kiltShade: darken(P.kilt ?? "#999999", 0.16),
    coatShade: darken(P.coat ?? "#999999", 0.25),
    scrollShade: darken(P.scroll ?? "#999999", 0.25),
  };
  const keys = Object.keys(tones);
  const gid = (k: string) => `${uid}-${k}`;
  const full: Fill = (k) => (tones[k] ? `url(#${gid(k)})` : "#FF00FF");
  const monoF: Fill = () => g.rim;

  const s = height / 1000;
  return (
    <svg
      width={460 * s}
      height={1060 * s}
      viewBox="-30 -40 460 1060"
      style={{ position: "absolute", left: x - 230 * s, top: y - 1020 * s, overflow: "visible" }}
    >
      <defs>
        {keys.map((k) => (
          <linearGradient key={k} id={gid(k)} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={lighten(tones[k], 0.1)} />
            <stop offset="0.55" stopColor={tones[k]} />
            <stop offset="1" stopColor={darken(tones[k], 0.18)} />
          </linearGradient>
        ))}
      </defs>
      {shadow ? (
        <>
          <ellipse cx={200} cy={1000} rx={150} ry={20} fill="#000" opacity={0.18} />
          <ellipse cx={200} cy={1000} rx={80} ry={10} fill="#000" opacity={0.22} />
        </>
      ) : null}
      {rim ? (
        <g transform="translate(6 -3)" opacity={0.9}>
          <Body outfit={outfit} t={t} turn={turn} gesture={gesture} expression={expression} talking={talking} seed={seed} f={monoF} fl={monoF} mono uid={`${uid}m`} />
        </g>
      ) : null}
      <Body outfit={outfit} t={t} turn={turn} gesture={gesture} expression={expression} talking={talking} seed={seed} f={full} fl={(k) => tones[k] ?? "#FF00FF"} mono={false} uid={uid} />
    </svg>
  );
};
