import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../theme";

/* ------------------------------------------------------------------ */
/* Colour grades                                                       */
/* ------------------------------------------------------------------ */

export type GradeName = "golden" | "dusk" | "day" | "sea" | "lab" | "night" | "fresco" | "gaslight" | "candle" | "winter" | "ether" | "edo";

type Grade = {
  /** Soft-light wash: highlights tint (top) → shadows tint (bottom). */
  top: string;
  bottom: string;
  wash: number;
  /** CSS filter applied to the whole scene. */
  filter: string;
  vignette: number;
  /** Colour of the light catching character edges. */
  rim: string;
};

export const GRADES: Record<GradeName, Grade> = {
  // Roman exteriors: warm Mediterranean late afternoon, slightly teal shadows.
  golden: { top: "#FFC872", bottom: "#2E6170", wash: 0.32, filter: "saturate(1.08) contrast(1.05)", vignette: 0.42, rim: "#FFE3AE" },
  // Openings and endings: amber-magenta sunset.
  dusk: { top: "#FF9F6B", bottom: "#5B3A78", wash: 0.38, filter: "saturate(1.1) contrast(1.06)", vignette: 0.5, rim: "#FFD0A0" },
  day: { top: "#FFE2A8", bottom: "#4F7891", wash: 0.18, filter: "saturate(1.02) contrast(1.03)", vignette: 0.32, rim: "#FFF1D6" },
  // Teal-and-orange for the harbour and sea.
  sea: { top: "#FFB56E", bottom: "#1C5B6E", wash: 0.34, filter: "saturate(1.1) contrast(1.06)", vignette: 0.45, rim: "#FFE0B0" },
  // Modern labs: cool, clean, a touch desaturated.
  lab: { top: "#DDF0FF", bottom: "#2B4A66", wash: 0.26, filter: "saturate(0.88) contrast(1.06)", vignette: 0.38, rim: "#E8F6FF" },
  night: { top: "#7FA6D8", bottom: "#141B36", wash: 0.4, filter: "saturate(0.9) contrast(1.08) brightness(0.92)", vignette: 0.6, rim: "#BFD6FF" },
  // Ancient sources: aged, sepia, low saturation.
  fresco: { top: "#F3D9A4", bottom: "#5A3B22", wash: 0.36, filter: "saturate(0.75) sepia(0.18) contrast(1.04)", vignette: 0.55, rim: "#FFE6BE" },
  // 1840s London operating theatre: skylight + gas, amber highlights, plum-black shadows.
  gaslight: { top: "#FFC27A", bottom: "#2A1A2E", wash: 0.36, filter: "saturate(0.9) contrast(1.08)", vignette: 0.62, rim: "#FFD9A0" },
  // Regency interiors lit by candles.
  candle: { top: "#FFB060", bottom: "#2A1610", wash: 0.42, filter: "saturate(0.92) sepia(0.1) contrast(1.06)", vignette: 0.66, rim: "#FFCF8A" },
  // Napoleonic winter campaign: bleached, cold blue.
  winter: { top: "#E6F0FF", bottom: "#26364F", wash: 0.32, filter: "saturate(0.7) contrast(1.05)", vignette: 0.5, rim: "#F2F8FF" },
  // Boston 1846: clean daylight from the dome's skylight.
  ether: { top: "#FFF6DE", bottom: "#30485A", wash: 0.26, filter: "saturate(0.92) contrast(1.05)", vignette: 0.45, rim: "#FFFBEA" },
  // Edo Japan: paper-screen light, muted greens.
  edo: { top: "#F6E0B0", bottom: "#33463A", wash: 0.3, filter: "saturate(0.85) contrast(1.04)", vignette: 0.48, rim: "#FFF0CC" },
};

const GradeCtx = createContext<GradeName>("golden");
export const useGrade = () => GRADES[useContext(GradeCtx)];

/** Wraps a shot: applies the grade filter, colour wash, vignette and grain. */
export const Graded: React.FC<{ grade: GradeName; children: React.ReactNode; grain?: boolean }> = ({ grade, children, grain = true }) => {
  const g = GRADES[grade];
  const frame = useCurrentFrame();
  const grainId = `cine-grain-${React.useId().replace(/:/g, "")}`;
  return (
    <GradeCtx.Provider value={grade}>
      <AbsoluteFill style={{ filter: g.filter, overflow: "hidden" }}>
        {children}
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, ${g.top} 0%, rgba(0,0,0,0) 55%, ${g.bottom} 100%)`,
            mixBlendMode: "soft-light",
            opacity: g.wash * 2,
            pointerEvents: "none",
          }}
        />
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 50%, rgba(10,6,14,${g.vignette}) 100%)`,
            pointerEvents: "none",
          }}
        />
        {grain ? (
          <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
            <svg width={1920} height={1080} style={{ translate: `${(frame * 37) % 7}px ${(frame * 53) % 5}px` }}>
              <filter id={grainId}>
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width={1930} height={1090} filter={`url(#${grainId})`} />
            </svg>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
    </GradeCtx.Provider>
  );
};

/** Cinematic black bars. */
export const BAR = 64;
export const Letterbox: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR, background: "#000" }} />
  </>
);

/* ------------------------------------------------------------------ */
/* Camera + parallax layers                                            */
/* ------------------------------------------------------------------ */

type Cam = { x: number; y: number; zoom: number; focus: number };
const CamCtx = createContext<Cam>({ x: 0, y: 0, zoom: 1, focus: 0.6 });

/**
 * A shot. `from`/`to` are camera keys (pan in px at depth 1, zoom); the camera
 * eases between them over `dur` frames. `focus` is the depth in focus (0 = sky, 1 = foreground).
 */
export const Camera: React.FC<{
  from?: Partial<Cam>;
  to?: Partial<Cam>;
  dur?: number;
  delay?: number;
  children: React.ReactNode;
}> = ({ from = {}, to = {}, dur = 300, delay = 0, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [delay, delay + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const a: Cam = { x: 0, y: 0, zoom: 1, focus: 0.6, ...from };
  const b: Cam = { ...a, ...to };
  const cam: Cam = {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    zoom: a.zoom + (b.zoom - a.zoom) * e,
    focus: a.focus + (b.focus - a.focus) * e,
  };
  return <CamCtx.Provider value={cam}>{children}</CamCtx.Provider>;
};

/**
 * A parallax layer. depth 0 = infinitely far (sky), 1 = main action plane, >1 = foreground.
 * `dof` adds blur the further the layer is from the camera's focus depth.
 */
export const Layer: React.FC<{ depth: number; dof?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  depth,
  dof = 0,
  children,
  style,
}) => {
  const cam = useContext(CamCtx);
  const z = 1 + (cam.zoom - 1) * depth;
  const blur = dof * Math.abs(depth - cam.focus) * 10;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-cam.x * depth}px, ${-cam.y * depth}px) scale(${z})`,
        transformOrigin: "50% 60%",
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Atmospheric haze band between layers (aerial perspective). */
export const Haze: React.FC<{ top: number; height?: number; color?: string; opacity?: number }> = ({
  top,
  height = 300,
  color = "#FFE7C2",
  opacity = 0.45,
}) => (
  <div
    style={{
      position: "absolute",
      left: -200,
      right: -200,
      top,
      height,
      background: `linear-gradient(180deg, rgba(0,0,0,0), ${color} 55%, rgba(0,0,0,0))`,
      opacity,
      pointerEvents: "none",
    }}
  />
);

/** Light rays from a point (e.g. the sun), slowly breathing. */
export const GodRays: React.FC<{ x: number; y: number; color?: string; opacity?: number }> = ({ x, y, color = "#FFE6B0", opacity = 0.18 }) => {
  const frame = useCurrentFrame();
  const rayId = `ray-fade-${React.useId().replace(/:/g, "")}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
      <defs>
        <radialGradient id={rayId} cx={x} cy={y} r={1400} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={1} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (-150 + i * 16 + Math.sin(frame / 60 + i) * 2) * (Math.PI / 180);
        const w = 0.05 + (i % 3) * 0.02;
        const p1 = [x + Math.cos(a - w) * 2200, y + Math.sin(a - w) * 2200];
        const p2 = [x + Math.cos(a + w) * 2200, y + Math.sin(a + w) * 2200];
        return <polygon key={i} points={`${x},${y} ${p1.join(",")} ${p2.join(",")}`} fill={`url(#${rayId})`} opacity={opacity * (0.6 + 0.4 * Math.sin(frame / 40 + i * 2))} />;
      })}
    </svg>
  );
};

export const SERIF = FONT.serif;
export const SANS = FONT.sans;
