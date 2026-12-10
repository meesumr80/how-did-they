import React from "react";
import { useCurrentFrame } from "remotion";

/* Outlined props for Ep04, drawn to match the outlined cast (thick ink lines, flat colour). */

export const INK = "#1E1A1C";
export const WATER = "#5FB2D0";
export const WATER_LIGHT = "#BDE9F5";

/**
 * The chorobates: a long wooden levelling table with a water groove on top.
 * `fill` 0..1 fills the groove; `tilt` in degrees (water stays level while the table tilts).
 */
export const Chorobates: React.FC<{ x: number; y: number; w?: number; fill?: number; tilt?: number }> = ({ x, y, w = 300, fill = 1, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const shimmer = Math.sin(frame / 8) * 0.6;
  const clip = `groove-${React.useId().replace(/:/g, "")}`;
  return (
    <svg width={w} height={w * 0.34} viewBox="0 0 300 102" style={{ position: "absolute", left: x, top: y - w * 0.34, overflow: "visible" }}>
      <g transform={`rotate(${tilt} 150 90)`}>
        {[24, 270].map((lx) => (
          <g key={lx}>
            <rect x={lx - 7} y={22} width={14} height={70} rx={3} fill="#8A5E36" stroke={INK} strokeWidth={5} />
            <line x1={lx} y1={32} x2={lx + (lx < 150 ? 32 : -32)} y2={74} stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* plumb lines on the sides */}
        {[52, 248].map((px) => (
          <g key={px}>
            <line x1={px} y1={26} x2={px + Math.sin((-tilt * Math.PI) / 180) * 44} y2={70} stroke={INK} strokeWidth={2} />
            <circle cx={px + Math.sin((-tilt * Math.PI) / 180) * 44} cy={72} r={4} fill="#C9A24E" stroke={INK} strokeWidth={2} />
          </g>
        ))}
        <rect x={4} y={8} width={292} height={20} rx={4} fill="#B07A48" stroke={INK} strokeWidth={6} />
        <rect x={40} y={10} width={220} height={7} rx={3} fill="#4A3020" />
      </g>
      {/* water in the groove stays horizontal: clip to the groove, draw a level line */}
      <clipPath id={clip}>
        <rect x={40} y={10} width={220} height={7} rx={3} transform={`rotate(${tilt} 150 90)`} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x={0} y={17 - 9 * fill + shimmer * 0.2 + Math.sin((tilt * Math.PI) / 180) * 0} width={300} height={40} fill={WATER} />
        <rect x={0} y={17 - 9 * fill} width={300} height={1.5} fill={WATER_LIGHT} />
      </g>
    </svg>
  );
};

/** Public street fountain: stone basin, lion spout, animated water arc. */
export const Fountain: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 320 }) => {
  const frame = useCurrentFrame();
  const h = w * 0.9;
  return (
    <svg width={w} height={h} viewBox="0 0 320 288" style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible" }}>
      {/* back slab with spout */}
      <rect x={110} y={20} width={100} height={170} rx={8} fill="#D8C6A2" stroke={INK} strokeWidth={6} />
      <circle cx={160} cy={74} r={24} fill="#C9A24E" stroke={INK} strokeWidth={5} />
      <rect x={154} y={92} width={12} height={16} fill="#8A6A3A" stroke={INK} strokeWidth={3} />
      {/* water stream */}
      <path d={`M 160 106 Q 168 150 ${172 + Math.sin(frame / 5) * 2} 196`} stroke={WATER} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={`M 160 106 Q 168 150 ${172 + Math.sin(frame / 5) * 2} 196`} stroke={WATER_LIGHT} strokeWidth={4} fill="none" strokeDasharray="10 16" strokeDashoffset={-frame * 3} strokeLinecap="round" />
      {/* basin */}
      <path d="M 14 186 L 306 186 L 292 270 L 28 270 Z" fill="#CDB892" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={24} y={190} width={272} height={16} fill={WATER} />
      {Array.from({ length: 6 }).map((_, i) => {
        const r = ((frame * 0.8 + i * 14) % 60) / 60;
        return <ellipse key={i} cx={172} cy={198} rx={10 + r * 90} ry={3 + r * 6} fill="none" stroke={WATER_LIGHT} strokeWidth={2} opacity={1 - r} />;
      })}
      <rect x={14} y={180} width={292} height={12} rx={4} fill="#E2D1AE" stroke={INK} strokeWidth={6} />
    </svg>
  );
};

/** A spring flowing out of rocks high in the hills. */
export const Spring: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 260 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={w} height={w * 0.6} viewBox="0 0 260 156" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.6, overflow: "visible" }}>
      <path d="M 10 150 L 40 70 L 100 40 L 160 50 L 220 80 L 250 150 Z" fill="#A89478" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 100 40 L 130 80 L 160 50" fill="none" stroke={INK} strokeWidth={4} />
      <ellipse cx={130} cy={96} rx={22} ry={14} fill="#2A2420" />
      <path d="M 130 104 Q 134 130 150 156" stroke={WATER} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 130 104 Q 134 130 150 156" stroke={WATER_LIGHT} strokeWidth={4} fill="none" strokeDasharray="8 14" strokeDashoffset={-frame * 3} />
    </svg>
  );
};

/** Clay oil lamp with a flickering flame. */
export const OilLamp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const frame = useCurrentFrame();
  const f = 1 + Math.sin(frame / 3) * 0.08 + Math.sin(frame / 7) * 0.05;
  return (
    <svg width={120 * s} height={110 * s} viewBox="0 0 120 110" style={{ position: "absolute", left: x - 60 * s, top: y - 110 * s, overflow: "visible" }}>
      <circle cx={92} cy={40} r={60} fill="#FFC870" opacity={0.18} />
      <path d={`M 92 ${60 - 30 * f} Q 104 48 92 62 Q 80 48 92 ${60 - 30 * f} Z`} fill="#FFD27A" stroke="#E0822E" strokeWidth={3} />
      <path d="M 14 84 Q 14 60 60 60 L 96 64 Q 104 70 96 78 L 60 98 Q 14 104 14 84 Z" fill="#B0663A" stroke={INK} strokeWidth={5} />
      <circle cx={48} cy={74} r={7} fill="#4A2A18" />
    </svg>
  );
};

/** A writing desk with scrolls. */
export const Desk: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 520 }) => (
  <svg width={w} height={w * 0.42} viewBox="0 0 520 218" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.42, overflow: "visible" }}>
    <rect x={20} y={40} width={480} height={26} rx={6} fill="#8A5A34" stroke={INK} strokeWidth={6} />
    {[50, 450].map((lx) => (
      <rect key={lx} x={lx} y={64} width={24} height={150} fill="#6E4428" stroke={INK} strokeWidth={6} />
    ))}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={300 + i * 52} y={14 - (i % 2) * 6} width={46} height={28} rx={12} fill="#EFE2C4" stroke={INK} strokeWidth={4} />
        <circle cx={300 + i * 52} cy={28 - (i % 2) * 6} r={8} fill="#C9A26A" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <rect x={90} y={20} width={150} height={22} rx={3} fill="#F4EAD2" stroke={INK} strokeWidth={4} />
  </svg>
);
