import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../theme";

/* Reusable environment layers that add depth and ambient motion. */

/** Deterministic pseudo-random in [0,1). */
const rnd = (i: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Palm: React.FC<{ x: number; y: number; h?: number; sway?: number; color?: string }> = ({
  x,
  y,
  h = 160,
  sway = 0,
  color = "#5E6B3A",
}) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ position: "absolute", left: x - h / 2, top: y - h, overflow: "visible" }}>
    <path d="M 50 100 Q 46 60 54 26" stroke="#7A5A3A" strokeWidth={5} fill="none" strokeLinecap="round" />
    <g transform={`rotate(${sway} 54 26)`}>
      {[-150, -110, -70, -30, 10].map((a) => (
        <path
          key={a}
          d="M 54 26 q 18 -10 36 4"
          stroke={color}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          transform={`rotate(${a + 80} 54 26)`}
        />
      ))}
    </g>
  </svg>
);

/**
 * Sky, sun, two parallax dune layers, distant pyramids, birds.
 * `horizon` is the y where the dunes sit; the ground strip is drawn by the scene.
 */
export const DesertBackdrop: React.FC<{ horizon?: number; pyramids?: boolean; palms?: boolean; birds?: boolean }> = ({
  horizon = 780,
  pyramids = true,
  palms = true,
  birds = true,
}) => {
  const frame = useCurrentFrame();
  const drift1 = (frame * 0.15) % 1920;
  const drift2 = (frame * 0.35) % 1920;
  const dune = (h: number, amp: number, phase: number) => {
    let d = `M 0 ${h}`;
    for (let x = 0; x <= 3840; x += 120) d += ` Q ${x + 60} ${h - amp * (0.6 + 0.4 * Math.sin(x / 300 + phase))} ${x + 120} ${h}`;
    return d + ` L 3840 1080 L 0 1080 Z`;
  };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          height: horizon,
          background: `linear-gradient(180deg, #F6E6C4 0%, #F2D9A8 55%, #EBC98E 100%)`,
        }}
      />
      {/* Sun with glow */}
      <div
        style={{
          position: "absolute",
          left: 1500,
          top: 120,
          width: 150,
          height: 150,
          borderRadius: 999,
          background: "#FBEFD0",
          boxShadow: "0 0 80px 40px rgba(251,226,170,0.7)",
        }}
      />
      {birds
        ? [0, 1, 2].map((i) => {
            const bx = ((frame * (1.2 + i * 0.3) + i * 500) % 2200) - 200;
            const by = 220 + i * 40 + Math.sin(frame / 20 + i) * 8;
            const flap = Math.sin(frame / 4 + i) * 6;
            return (
              <svg key={i} width={40} height={20} style={{ position: "absolute", left: bx, top: by }} viewBox="0 0 40 20">
                <path d={`M 2 ${10 - flap} Q 10 4 20 10 Q 30 4 38 ${10 - flap}`} stroke={C.inkSoft} strokeWidth={2.5} fill="none" />
              </svg>
            );
          })
        : null}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${-drift1} 0)`}>
          <path d={dune(horizon - 60, 50, 0)} fill="#E4C48C" />
        </g>
        {pyramids ? (
          <g opacity={0.55}>
            <polygon points={`1180,${horizon - 40} 1290,${horizon - 150} 1400,${horizon - 40}`} fill="#D2B07A" />
            <polygon points={`1290,${horizon - 150} 1400,${horizon - 40} 1290,${horizon - 40}`} fill="#BF9A63" />
            <polygon points={`1380,${horizon - 40} 1450,${horizon - 110} 1520,${horizon - 40}`} fill="#D2B07A" />
            <polygon points={`1450,${horizon - 110} 1520,${horizon - 40} 1450,${horizon - 40}`} fill="#BF9A63" />
          </g>
        ) : null}
        <g transform={`translate(${-drift2} 0)`}>
          <path d={dune(horizon - 10, 35, 2)} fill="#DDBB80" />
        </g>
      </svg>
      {palms ? (
        <>
          <Palm x={1700} y={horizon - 8} h={190} sway={Math.sin(frame / 30) * 3} />
          <Palm x={1800} y={horizon - 4} h={140} sway={Math.sin(frame / 26 + 1) * 3} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Sand ground with ripples and pebbles. */
export const SandGround: React.FC<{ top: number; color?: string; edge?: string; wet?: boolean }> = ({
  top,
  color = C.sand,
  edge = C.sandDark,
  wet,
}) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, background: color, borderTop: `5px solid ${edge}` }}>
    <svg width={1920} height={300} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <path
          key={i}
          d={`M ${rnd(i) * 1800} ${30 + rnd(i, 2) * 220} q 30 -8 60 0 q 30 8 60 0`}
          stroke={edge}
          strokeWidth={3}
          fill="none"
          opacity={0.5}
        />
      ))}
      {Array.from({ length: 40 }).map((_, i) => (
        <ellipse key={`p${i}`} cx={rnd(i, 5) * 1920} cy={20 + rnd(i, 7) * 260} rx={3 + rnd(i, 9) * 5} ry={2 + rnd(i, 3) * 3} fill={wet ? "#8C6B35" : "#B99559"} opacity={0.6} />
      ))}
      {wet ? <rect x={0} y={0} width={1920} height={300} fill={C.nile} opacity={0.08} /> : null}
    </svg>
  </div>
);

/** Soft contact shadow under an object. */
export const Shadow: React.FC<{ x: number; y: number; w: number; opacity?: number }> = ({ x, y, w, opacity = 0.22 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y - 10,
      width: w,
      height: 20,
      borderRadius: "50%",
      background: `radial-gradient(ellipse at center, rgba(42,33,26,${opacity}) 0%, rgba(42,33,26,0) 70%)`,
    }}
  />
);

/** Little puffs of dust that spawn at (x, y) and drift back. */
export const DustPuffs: React.FC<{ x: number; y: number; intensity?: number }> = ({ x, y, intensity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 8 }).map((_, i) => {
        const life = 40;
        const t = ((frame + i * 5) % life) / life;
        const r = 8 + t * 30 * intensity;
        return (
          <circle
            key={i}
            cx={x - t * 90 - rnd(i) * 40}
            cy={y - t * 40 - rnd(i, 3) * 20}
            r={r}
            fill={C.sandDark}
            opacity={(1 - t) * 0.35 * intensity}
          />
        );
      })}
    </svg>
  );
};

/** Whole-frame atmosphere: drifting dust motes and a vignette. */
export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const speed = 0.2 + rnd(i, 4) * 0.5;
          const x = (rnd(i) * 1920 + frame * speed) % 1960 - 20;
          const y = rnd(i, 2) * 1080 + Math.sin(frame / (40 + i) + i) * 20;
          return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i, 6) * 2.5} fill="#FFF6DE" opacity={0.25 + rnd(i, 8) * 0.3} />;
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,40,20,0.28) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Gentle push-in on a beat ("Ken Burns"). */
export const usePushIn = (max = 0.04, over = 600) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, over], [1, 1 + max], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
