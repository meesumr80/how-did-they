import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { ease } from "../lib/anim";
import { GOLD, GLASS } from "./overlays";

/*
 * Set pieces for Episode 3 (surgery before anesthesia), 1650s–1860s.
 * Flat 2D in 1920×1080 space, matching the Roman-world style.
 * Ad-friendly by design: no blood, no wounds — patients are under sheets,
 * diagrams are abstract.
 */

const INK = "#2A1C14";
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const cl = (v: number) => Math.max(0, Math.min(1, v));

/* ------------------------------------------------------------------ */
/* London street, 1840s                                                */
/* ------------------------------------------------------------------ */

/** Row of Georgian brick terraces with chimneys; some windows lit. */
export const Terraces: React.FC<{ y: number; color?: string; h?: number; seed?: number; lit?: number; x0?: number }> = ({ y, color = "#7A4A3A", h = 420, seed = 1, lit = 0.4, x0 = -200 }) => {
  const frame = useCurrentFrame();
  const houses = Array.from({ length: 11 });
  return (
    <svg width={2400} height={h + 160} style={{ position: "absolute", left: x0, top: y - h - 120 }} viewBox={`0 0 2400 ${h + 160}`}>
      {houses.map((_, i) => {
        const w = 200 + rnd(i, seed) * 40;
        const x = i * 230;
        const hh = h - rnd(i, seed + 3) * 80;
        const top = h + 120 - hh;
        const tone = rnd(i, seed + 5) > 0.5 ? color : "#6A3E32";
        return (
          <g key={i}>
            {/* chimney stacks + smoke */}
            <rect x={x + 30} y={top - 44} width={34} height={50} fill="#4A2E26" stroke={INK} strokeWidth={3} />
            <rect x={x + w - 70} y={top - 36} width={30} height={42} fill="#4A2E26" stroke={INK} strokeWidth={3} />
            {[0, 1, 2].map((k) => {
              const t = (frame * 0.6 + k * 40 + i * 13) % 120;
              return <circle key={k} cx={x + 47 + t * 0.5} cy={top - 50 - t * 0.9} r={10 + t * 0.25} fill="#9A949A" opacity={0.35 * (1 - t / 120)} />;
            })}
            <rect x={x} y={top} width={w} height={hh} fill={tone} stroke={INK} strokeWidth={4} />
            {/* brick courses */}
            {Array.from({ length: Math.floor(hh / 26) }).map((__, r) => (
              <line key={r} x1={x} y1={top + r * 26} x2={x + w} y2={top + r * 26} stroke="#000" strokeOpacity={0.08} strokeWidth={2} />
            ))}
            <rect x={x - 6} y={top - 10} width={w + 12} height={14} fill="#CFC6B4" stroke={INK} strokeWidth={3} />
            {/* sash windows */}
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((cIdx) => {
                const wx = x + 26 + cIdx * ((w - 52) / 3 + 2);
                const wy = top + 40 + r * 110;
                if (wy + 80 > top + hh - 110) return null;
                const on = rnd(i * 9 + r * 3 + cIdx, seed + 11) < lit;
                const flick = on ? 0.85 + 0.15 * Math.sin(frame / 9 + i + r) : 0;
                return (
                  <g key={`${r}-${cIdx}`}>
                    <rect x={wx} y={wy} width={44} height={74} fill={on ? "#FFD27A" : "#2E2A38"} opacity={on ? flick : 1} stroke={INK} strokeWidth={3} />
                    <line x1={wx} y1={wy + 37} x2={wx + 44} y2={wy + 37} stroke={INK} strokeWidth={2.5} />
                    <line x1={wx + 22} y1={wy} x2={wx + 22} y2={wy + 74} stroke={INK} strokeWidth={2} />
                    <rect x={wx - 4} y={wy + 74} width={52} height={7} fill="#CFC6B4" />
                  </g>
                );
              }),
            )}
            {/* front door with fanlight */}
            <path d={`M ${x + w / 2 - 30} ${top + hh} L ${x + w / 2 - 30} ${top + hh - 96} A 30 30 0 0 1 ${x + w / 2 + 30} ${top + hh - 96} L ${x + w / 2 + 30} ${top + hh} Z`} fill="#20252E" stroke={INK} strokeWidth={3} />
            <path d={`M ${x + w / 2 - 26} ${top + hh - 96} A 26 26 0 0 1 ${x + w / 2 + 26} ${top + hh - 96} Z`} fill="#FFD27A" opacity={0.7} />
          </g>
        );
      })}
    </svg>
  );
};

/** St Paul's dome on the skyline. */
export const StPauls: React.FC<{ x: number; y: number; h?: number; color?: string }> = ({ x, y, h = 360, color = "#5A5468" }) => {
  const s = h / 360;
  return (
    <svg width={300 * s} height={h} viewBox="0 0 300 360" style={{ position: "absolute", left: x - 150 * s, top: y - h }}>
      <rect x={40} y={240} width={220} height={120} fill={color} />
      <rect x={70} y={200} width={160} height={44} fill={color} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={76 + i * 17} y={206} width={8} height={36} fill="#000" opacity={0.15} />
      ))}
      <path d="M 82 200 Q 82 90 150 84 Q 218 90 218 200 Z" fill={color} />
      <rect x={138} y={40} width={24} height={46} fill={color} />
      <circle cx={150} cy={30} r={9} fill={color} />
      <line x1={150} y1={0} x2={150} y2={22} stroke={color} strokeWidth={5} />
    </svg>
  );
};

/** Gas street lamp with a flickering glow. */
export const GasLamp: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 360 }) => {
  const frame = useCurrentFrame();
  const f = 0.85 + 0.15 * Math.sin(frame / 5) * Math.sin(frame / 13);
  return (
    <>
      <div style={{ position: "absolute", left: x - 170, top: y - h - 170, width: 340, height: 340, borderRadius: 999, background: "radial-gradient(circle, rgba(255,214,130,0.55), rgba(255,190,100,0) 65%)", opacity: f }} />
      <svg width={80} height={h} viewBox={`0 0 80 ${h}`} style={{ position: "absolute", left: x - 40, top: y - h }}>
        <rect x={34} y={60} width={12} height={h - 60} fill="#1E2228" stroke={INK} strokeWidth={2} />
        <rect x={24} y={h - 30} width={32} height={30} fill="#1E2228" />
        <line x1={14} y1={80} x2={66} y2={80} stroke="#1E2228" strokeWidth={6} />
        <path d="M 22 20 L 58 20 L 52 60 L 28 60 Z" fill="#FFE2A0" opacity={f} stroke="#1E2228" strokeWidth={4} />
        <path d="M 16 20 L 40 4 L 64 20 Z" fill="#1E2228" />
      </svg>
    </>
  );
};

/** Drifting fog band. */
export const Fog: React.FC<{ top: number; height?: number; opacity?: number; color?: string }> = ({ top, height = 260, opacity = 0.5, color = "#C9C2C6" }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: -400, right: -400, top, height, opacity, pointerEvents: "none", translate: `${Math.sin(frame / 90) * 60}px 0` }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,0), ${color} 50%, rgba(0,0,0,0))` }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: "absolute", left: `${i * 22}%`, top: `${20 + rnd(i, 5) * 40}%`, width: 700, height: 120, borderRadius: 999, background: color, opacity: 0.35, filter: "blur(30px)", translate: `${((frame * (0.3 + i * 0.1)) % 400) - 200}px 0` }} />
      ))}
    </div>
  );
};

/** Hospital front with a pediment and steps (London or Boston). */
export const HospitalFront: React.FC<{ x: number; y: number; w?: number; name?: string; dome?: boolean; color?: string }> = ({ x, y, w = 900, name = "HOSPITAL", dome = false, color = "#D8CCB4" }) => {
  const h = w * 0.5;
  return (
    <svg width={w} height={h + (dome ? 170 : 40)} viewBox={`0 ${dome ? -170 : -40} ${w} ${h + (dome ? 170 : 40)}`} style={{ position: "absolute", left: x - w / 2, top: y - h - (dome ? 170 : 40) }}>
      {dome ? (
        <>
          <rect x={w / 2 - 110} y={-40} width={220} height={60} fill={color} stroke={INK} strokeWidth={4} />
          <path d={`M ${w / 2 - 100} -40 Q ${w / 2 - 100} -150 ${w / 2} -158 Q ${w / 2 + 100} -150 ${w / 2 + 100} -40 Z`} fill="#B8C4C8" stroke={INK} strokeWidth={4} />
          <rect x={w / 2 - 22} y={-176} width={44} height={22} fill="#E8F2F4" stroke={INK} strokeWidth={3} />
        </>
      ) : null}
      <rect x={0} y={40} width={w} height={h - 40} fill={color} stroke={INK} strokeWidth={4} />
      <path d={`M ${w * 0.28} 40 L ${w / 2} -30 L ${w * 0.72} 40 Z`} fill={color} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={w * 0.3 + i * (w * 0.4 / 5) - 12} y={48} width={24} height={h - 110} fill="#EFE7D6" stroke={INK} strokeWidth={3} />
      ))}
      {Array.from({ length: 8 }).map((_, i) =>
        i < 2 || i > 5 ? <rect key={`w${i}`} x={30 + i * (w - 100) / 7} y={90} width={50} height={80} fill="#3A3E4C" stroke={INK} strokeWidth={3} /> : null,
      )}
      <rect x={w * 0.25} y={h - 62} width={w * 0.5} height={22} fill="#C9BCA2" stroke={INK} strokeWidth={3} />
      <rect x={w * 0.22} y={h - 40} width={w * 0.56} height={40} fill="#BFB196" stroke={INK} strokeWidth={3} />
      <text x={w / 2} y={36} textAnchor="middle" fontFamily={FONT.serif} fontWeight={800} fontSize={w * 0.03} fill={INK} opacity={0.75}>
        {name}
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Operating theatre                                                   */
/* ------------------------------------------------------------------ */

/** Students packed in tiered galleries, drawn as rim-lit silhouettes. */
const Gallery: React.FC<{ tiers?: number; base?: number; dense?: number; light?: string; dark?: string; react?: "none" | "lean" | "laugh" }> = ({ tiers = 4, base = 560, dense = 1, light = "#FFD9A0", dark = "#241A22", react = "none" }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: tiers }).map((_, ti) => {
        const t = tiers - 1 - ti; // draw back rows first
        const y = base - t * 105;
        const sag = 40 + t * 18;
        const scale = 1 - t * 0.12;
        const n = Math.round((24 + t * 3) * dense);
        return (
          <g key={t}>
            {/* tier floor */}
            <path d={`M -40 ${y + 30} Q 960 ${y + 30 + sag} 1960 ${y + 30} L 1960 ${y + 70} Q 960 ${y + 70 + sag} -40 ${y + 70} Z`} fill="#4A3226" stroke={INK} strokeWidth={3} />
            {Array.from({ length: n }).map((__, i) => {
              const u = (i + 0.5) / n;
              const px = -20 + u * 1960 + (rnd(i, t + 2) - 0.5) * 30;
              const py = y + 24 + Math.sin(u * Math.PI) * sag * 0.98;
              const bob = react === "laugh" ? Math.abs(Math.sin(frame / 3 + i)) * -6 : react === "lean" ? Math.sin(frame / 30 + i) * 2 : Math.sin(frame / 40 + i * 1.7) * 1.2;
              const lean = react === "lean" ? (px < 960 ? 6 : -6) : 0;
              const hr = 21 * scale;
              const hat = rnd(i, t + 9) > 0.78;
              const col = rnd(i, t + 4) > 0.5 ? dark : "#33262C";
              return (
                <g key={i} transform={`translate(${px} ${py + bob}) rotate(${lean})`}>
                  <path d={`M ${-30 * scale} 0 Q ${-28 * scale} ${-46 * scale} 0 ${-50 * scale} Q ${28 * scale} ${-46 * scale} ${30 * scale} 0 Z`} fill={col} />
                  <circle cx={0} cy={-66 * scale} r={hr} fill={col} />
                  <path d={`M ${-hr * 0.8} ${-66 * scale - hr * 0.6} A ${hr} ${hr} 0 0 1 ${hr * 0.8} ${-66 * scale - hr * 0.6}`} fill="none" stroke={light} strokeWidth={3} opacity={0.75} />
                  {hat ? <rect x={-14 * scale} y={-66 * scale - hr - 26 * scale} width={28 * scale} height={28 * scale} fill="#120E12" /> : null}
                  {hat ? <rect x={-20 * scale} y={-66 * scale - hr - 2} width={40 * scale} height={5} fill="#120E12" /> : null}
                </g>
              );
            })}
            {/* railing */}
            <path d={`M -40 ${y + 6} Q 960 ${y + 6 + sag} 1960 ${y + 6}`} fill="none" stroke="#7A5233" strokeWidth={10} />
            <path d={`M -40 ${y + 6} Q 960 ${y + 6 + sag} 1960 ${y + 6}`} fill="none" stroke="#C99A62" strokeWidth={2} opacity={0.6} />
            {Array.from({ length: 34 }).map((__, i) => {
              const u = i / 33;
              const px = -40 + u * 2000;
              const py = y + 6 + 4 * sag * u * (1 - u);
              return <line key={`b${i}`} x1={px} y1={py} x2={px} y2={py + 28} stroke="#6A4630" strokeWidth={4} />;
            })}
          </g>
        );
      })}
    </svg>
  );
};

/** Wooden operating table. Top surface at y. */
export const OperatingTable: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 460 }) => (
  <svg width={w + 40} height={170} viewBox={`-20 0 ${w + 40} 170`} style={{ position: "absolute", left: x - w / 2 - 20, top: y - 10 }}>
    <rect x={0} y={10} width={w} height={26} rx={4} fill="#6E4A30" stroke={INK} strokeWidth={4} />
    <rect x={0} y={10} width={w} height={8} fill="#8E6440" />
    {[24, w - 44].map((lx) => (
      <rect key={lx} x={lx} y={36} width={20} height={130} fill="#5A3A24" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={20} y={110} width={w - 40} height={10} fill="#5A3A24" stroke={INK} strokeWidth={2} />
  </svg>
);

/** A patient lying on their back under a sheet, head on the left. y = table top. */
export const LyingPatient: React.FC<{ x: number; y: number; asleep?: number; worried?: boolean; squirm?: number; skin?: string }> = ({ x, y, asleep = 0, worried = true, squirm = 0, skin = "#D9A17A" }) => {
  const frame = useCurrentFrame();
  const shake = squirm * Math.sin(frame / 2.2) * 4;
  const breathe = Math.sin(frame / (asleep > 0.5 ? 26 : 12)) * (asleep > 0.5 ? 4 : 2);
  const hx = x - 170;
  const hy = y - 44 + shake * 0.5;
  return (
    <svg width={520} height={200} viewBox={`${x - 260} ${y - 140} 520 200`} style={{ position: "absolute", left: x - 260, top: y - 140, overflow: "visible" }}>
      {/* pillow */}
      <ellipse cx={hx - 6} cy={y - 14} rx={56} ry={20} fill="#F2EEE6" stroke={INK} strokeWidth={3} />
      {/* body under sheet */}
      <path
        d={`M ${x - 140} ${y} L ${x - 140} ${y - 56 - breathe} Q ${x - 40} ${y - 84 - breathe + shake} ${x + 40} ${y - 62} Q ${x + 120} ${y - 50} ${x + 190} ${y - 60 + shake} Q ${x + 214} ${y - 40} ${x + 210} ${y} Z`}
        fill="#EFEAE0"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d={`M ${x - 80} ${y - 70 - breathe} Q ${x - 60} ${y - 30} ${x - 70} ${y}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={4} />
      <path d={`M ${x + 60} ${y - 58} Q ${x + 80} ${y - 30} ${x + 70} ${y}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={4} />
      <path d={`M ${x - 140} ${y - 50} L ${x + 210} ${y - 50}`} stroke="#000" strokeOpacity={0.06} strokeWidth={10} />
      {/* head in profile, facing up */}
      <g transform={`rotate(${shake * 1.5} ${hx} ${hy})`}>
        <circle cx={hx} cy={hy} r={36} fill={skin} stroke={INK} strokeWidth={3.5} />
        <path d={`M ${hx - 36} ${hy + 4} Q ${hx - 40} ${hy - 30} ${hx - 6} ${hy - 30} Q ${hx - 26} ${hy - 14} ${hx - 30} ${hy + 14} Z`} fill="#3D2616" />
        {/* nose up */}
        <path d={`M ${hx + 14} ${hy - 34} q 6 -8 12 -2`} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        {/* eye */}
        {asleep > 0.5 ? (
          <path d={`M ${hx + 4} ${hy - 18} q 7 5 14 0`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx={hx + 11} cy={hy - 18} rx={6} ry={7} fill="#FFF" stroke={INK} strokeWidth={1.8} />
            <circle cx={hx + 13} cy={hy - 19} r={3.2} fill={INK} />
            <line x1={hx + 2} y1={hy - 30 + (worried ? -2 : 0)} x2={hx + 20} y2={hy - 27 + (worried ? 3 : 0)} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          </>
        )}
        {/* mouth */}
        {asleep > 0.5 ? (
          <path d={`M ${hx + 22} ${hy - 4} q 3 4 0 8`} fill="none" stroke={INK} strokeWidth={2} />
        ) : (
          <path d={`M ${hx + 24} ${hy - 8} q ${worried ? -4 : 4} 6 0 12`} fill="none" stroke={INK} strokeWidth={2.2} />
        )}
      </g>
      {/* sleep "z"s */}
      {asleep > 0.5
        ? [0, 1, 2].map((i) => {
            const t = ((frame + i * 25) % 75) / 75;
            return (
              <text key={i} x={hx + 40 + t * 40} y={hy - 50 - t * 70} fontFamily={FONT.serif} fontWeight={800} fontSize={26 + t * 16} fill="#FFF7E8" opacity={(1 - t) * asleep}>
                z
              </text>
            );
          })
        : null}
    </svg>
  );
};

/**
 * Tiered teaching theatre, seen from the floor. `variant` "boston" = the Ether Dome:
 * paler walls and a domed skylight.
 */
export const TheatreBackdrop: React.FC<{ variant?: "london" | "boston"; react?: "none" | "lean" | "laugh"; tiers?: number }> = ({ variant = "london", react = "none", tiers = 4 }) => {
  const frame = useCurrentFrame();
  const boston = variant === "boston";
  const wall = boston ? "#CBBFA6" : "#5A3A2A";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${boston ? "#E7DEC8" : "#3A2620"} 0%, ${wall} 60%, ${boston ? "#9A8C74" : "#2A1C16"} 100%)` }} />
      {/* skylight / dome */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {boston ? (
          <>
            <path d="M 260 230 Q 960 -260 1660 230" fill="#DCD2BC" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 9 }).map((_, i) => {
              const u = (i + 1) / 10;
              const x = 260 + u * 1400;
              return <path key={i} d={`M ${x} ${230 - 4 * 250 * u * (1 - u) * 0.98} L 960 -10`} stroke="#B8AC92" strokeWidth={3} />;
            })}
            <ellipse cx={960} cy={30} rx={220} ry={60} fill="#FFF8E2" stroke={INK} strokeWidth={4} />
          </>
        ) : (
          <>
            <path d="M 560 0 L 1360 0 L 1240 120 L 680 120 Z" fill="#FFF1CF" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={i} x1={580 + i * 127} y1={0} x2={690 + i * 92} y2={120} stroke="#8A6A4A" strokeWidth={4} />
            ))}
          </>
        )}
      </svg>
      {/* light shaft */}
      <div
        style={{
          position: "absolute",
          left: 960 - 520,
          top: 0,
          width: 1040,
          height: 1080,
          background: `linear-gradient(180deg, rgba(255,240,200,${boston ? 0.45 : 0.4}), rgba(255,230,180,0.08) 80%)`,
          clipPath: "polygon(30% 0, 70% 0, 92% 100%, 8% 100%)",
          opacity: 0.85 + 0.1 * Math.sin(frame / 50),
          mixBlendMode: "screen",
        }}
      />
      <Gallery tiers={tiers} base={560} light={boston ? "#FFF6DA" : "#FFD9A0"} dark={boston ? "#3A3238" : "#241A22"} react={react} />
      {/* floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, bottom: 0, background: `linear-gradient(180deg, ${boston ? "#8C7A62" : "#4A3022"}, ${boston ? "#6A5A46" : "#2A1A12"})` }}>
        <svg width={1920} height={440}>
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={i} x1={960 + (i - 8) * 60} y1={0} x2={960 + (i - 8) * 260} y2={440} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />
          ))}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 960 - 420, top: 760, width: 840, height: 180, borderRadius: 999, background: "radial-gradient(ellipse, rgba(255,236,190,0.45), rgba(0,0,0,0) 70%)" }} />
    </AbsoluteFill>
  );
};

/** Closed wooden instrument case (no instruments shown). */
export const InstrumentCase: React.FC<{ x: number; y: number; open?: boolean }> = ({ x, y }) => (
  <svg width={240} height={150} viewBox="0 0 240 150" style={{ position: "absolute", left: x - 120, top: y - 150 }}>
    <rect x={20} y={70} width={200} height={70} rx={6} fill="#6A3E24" stroke={INK} strokeWidth={4} />
    <rect x={20} y={56} width={200} height={20} rx={6} fill="#7E4C2C" stroke={INK} strokeWidth={4} />
    <rect x={108} y={86} width={24} height={14} rx={3} fill="#D9B35A" stroke={INK} strokeWidth={2} />
    <rect x={0} y={138} width={240} height={12} fill="#4A3022" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Pocket watch / gauges / body diagram                                */
/* ------------------------------------------------------------------ */

/** Big pocket watch. `seconds` = elapsed seconds shown by the hands. */
export const PocketWatch: React.FC<{ x: number; y: number; size?: number; seconds: number; label?: string }> = ({ x, y, size = 420, seconds, label }) => {
  const s = size / 420;
  const secA = (seconds % 60) * 6;
  const minA = (seconds / 60) * 6 + 300;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size + 80 * s }}>
      <svg width={size} height={size + 80 * s} viewBox="0 -80 420 500">
        <path d="M 210 -80 Q 150 -60 180 -30" fill="none" stroke="#C9A24A" strokeWidth={8} strokeDasharray="14 6" />
        <rect x={188} y={-30} width={44} height={34} rx={8} fill="#D9B35A" stroke={INK} strokeWidth={4} />
        <circle cx={210} cy={210} r={204} fill="#C9A24A" stroke={INK} strokeWidth={6} />
        <circle cx={210} cy={210} r={180} fill="#FFF8E8" stroke="#8A6A2A" strokeWidth={4} />
        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i * 6 * Math.PI) / 180;
          const r1 = i % 5 === 0 ? 150 : 162;
          return <line key={i} x1={210 + Math.sin(a) * r1} y1={210 - Math.cos(a) * r1} x2={210 + Math.sin(a) * 172} y2={210 - Math.cos(a) * 172} stroke={INK} strokeWidth={i % 5 === 0 ? 5 : 2} />;
        })}
        {["XII", "III", "VI", "IX"].map((n, i) => {
          const a = (i * 90 * Math.PI) / 180;
          return (
            <text key={n} x={210 + Math.sin(a) * 118} y={222 - Math.cos(a) * 118} textAnchor="middle" fontFamily={FONT.serif} fontWeight={800} fontSize={34} fill={INK}>
              {n}
            </text>
          );
        })}
        <line x1={210} y1={210} x2={210 + Math.sin((minA * Math.PI) / 180) * 110} y2={210 - Math.cos((minA * Math.PI) / 180) * 110} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1={210} y1={210} x2={210 + Math.sin((secA * Math.PI) / 180) * 160} y2={210 - Math.cos((secA * Math.PI) / 180) * 160} stroke="#B3261E" strokeWidth={4} strokeLinecap="round" />
        <circle cx={210} cy={210} r={12} fill={INK} />
        <ellipse cx={150} cy={120} rx={70} ry={34} fill="#FFF" opacity={0.25} transform="rotate(-30 150 120)" />
      </svg>
      {label ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: size + 70 * s, textAlign: "center", fontFamily: FONT.sans, fontWeight: 800, fontSize: 34 * s, color: GOLD, letterSpacing: 3, whiteSpace: "nowrap", textShadow: "0 3px 12px rgba(0,0,0,0.6)" }}>{label}</div>
      ) : null}
    </div>
  );
};

/** Semicircle dial gauge, 0..1. */
export const Gauge: React.FC<{ x: number; y: number; value: number; label: string; color?: string; size?: number; left?: string; right?: string; delay?: number }> = ({ x, y, value, label, color = "#E0634F", size = 360, left = "low", right = "high", delay = 0 }) => {
  const frame = useCurrentFrame();
  const o = ease(frame, delay, 14);
  const a = -90 + 180 * cl(value);
  const r = 150;
  const arc = (from: number, to: number) => {
    const p = (d: number) => [180 + Math.cos(((d - 180) * Math.PI) / 180) * r, 180 + Math.sin(((d - 180) * Math.PI) / 180) * r];
    const [x1, y1] = p(from);
    const [x2, y2] = p(to);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, opacity: o, background: GLASS, borderRadius: 24, padding: "18px 0 14px" }}>
      <svg width={size} height={size * 0.62} viewBox="0 0 360 220">
        <path d={arc(0, 60)} stroke="#7CE0A3" strokeWidth={22} fill="none" />
        <path d={arc(60, 120)} stroke="#F2C26B" strokeWidth={22} fill="none" />
        <path d={arc(120, 180)} stroke={color} strokeWidth={22} fill="none" />
        <line x1={180} y1={180} x2={180 + Math.sin((a * Math.PI) / 180) * 130} y2={180 - Math.cos((a * Math.PI) / 180) * 130} stroke="#FFF7E8" strokeWidth={8} strokeLinecap="round" />
        <circle cx={180} cy={180} r={14} fill="#FFF7E8" />
        <text x={30} y={214} fontFamily={FONT.sans} fontWeight={700} fontSize={20} fill="#C9BFAE">
          {left}
        </text>
        <text x={330} y={214} textAnchor="end" fontFamily={FONT.sans} fontWeight={700} fontSize={20} fill="#C9BFAE">
          {right}
        </text>
      </svg>
      <div style={{ textAlign: "center", fontFamily: FONT.sans, fontWeight: 800, fontSize: 32, color: "#FFF7E8", letterSpacing: 1 }}>{label}</div>
    </div>
  );
};

/** Front-view body outline: limbs "possible", chest/abdomen "off limits". */
export const BodyZones: React.FC<{ show: number; nogo: number; edges: number; x?: number; y?: number }> = ({ show, nogo, edges, x = 960, y = 540 }) => {
  const frame = useCurrentFrame();
  const hatchId = `bodyzone-hatch-${React.useId().replace(/:/g, "")}`;
  const pulse = 0.6 + 0.4 * Math.sin(frame / 8);
  return (
    <svg width={600} height={860} viewBox="0 0 600 860" style={{ position: "absolute", left: x - 300, top: y - 430, opacity: show }}>
      <defs>
        <pattern id={hatchId} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill="#5A1E22" />
          <line x1={0} y1={0} x2={0} y2={18} stroke="#E0634F" strokeWidth={6} />
        </pattern>
      </defs>
      {/* outline */}
      <g fill="#2B3644" stroke="#9FB6C8" strokeWidth={4} strokeLinejoin="round">
        <circle cx={300} cy={90} r={62} />
        <rect x={270} y={146} width={60} height={30} />
        <path d="M 190 180 Q 300 160 410 180 L 420 470 Q 300 500 180 470 Z" />
        <path d="M 190 186 L 110 420 L 140 430 L 214 240 Z" />
        <path d="M 410 186 L 490 420 L 460 430 L 386 240 Z" />
        <path d="M 196 470 L 220 820 L 280 820 L 296 488 Z" />
        <path d="M 404 470 L 380 820 L 320 820 L 304 488 Z" />
      </g>
      {/* no-go torso */}
      <path d="M 196 188 Q 300 170 404 188 L 412 462 Q 300 490 188 462 Z" fill={`url(#${hatchId})`} opacity={nogo * (0.7 + 0.2 * pulse)} />
      {/* possible edges */}
      <g opacity={edges} fill="none" stroke="#7CE0A3" strokeWidth={10} strokeLinecap="round">
        <path d="M 120 410 L 196 196" opacity={pulse} />
        <path d="M 480 410 L 404 196" opacity={pulse} />
        <path d="M 230 800 L 208 500" opacity={pulse} />
        <path d="M 370 800 L 392 500" opacity={pulse} />
        <circle cx={300} cy={90} r={70} opacity={0.5 * pulse} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Interiors                                                           */
/* ------------------------------------------------------------------ */

/** Panelled room with a sash window, desk and candle. Used for Pepys (1658) and Burney (1812). */
export const PeriodRoom: React.FC<{ wall?: string; panel?: string; night?: boolean; desk?: boolean; candleX?: number; feast?: boolean }> = ({ wall = "#5E6E62", panel = "#4A584E", night = true, desk = true, candleX = 1240, feast = false }) => {
  const frame = useCurrentFrame();
  const f = 0.85 + 0.15 * Math.sin(frame / 4) * Math.sin(frame / 11);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: wall }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* dado panels */}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={40 + i * 320} y={640} width={280} height={240} rx={6} fill={panel} stroke="#000" strokeOpacity={0.25} strokeWidth={4} />
        ))}
        <rect x={0} y={620} width={1920} height={20} fill="#3A2A20" />
        {/* window */}
        <rect x={250} y={170} width={360} height={430} fill={night ? "#1C2A4A" : "#BFD6E6"} stroke="#EDE4D0" strokeWidth={16} />
        <line x1={430} y1={170} x2={430} y2={600} stroke="#EDE4D0" strokeWidth={8} />
        <line x1={250} y1={385} x2={610} y2={385} stroke="#EDE4D0" strokeWidth={10} />
        {night ? <circle cx={540} cy={250} r={26} fill="#F4F1E6" opacity={0.8} /> : null}
        <path d="M 200 150 L 250 150 L 270 620 L 200 640 Z" fill="#7A2E34" />
        <path d="M 660 150 L 610 150 L 590 620 L 660 640 Z" fill="#7A2E34" />
        {/* portrait frame */}
        <rect x={1380} y={210} width={240} height={300} fill="#3A2A20" stroke="#C9A24A" strokeWidth={12} />
        <circle cx={1500} cy={330} r={60} fill="#6A5446" />
        <rect x={1440} y={390} width={120} height={110} rx={40} fill="#4A3A30" />
        {/* floor */}
        <rect x={0} y={880} width={1920} height={200} fill="#3A2618" />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={i * 200} y1={880} x2={i * 200 - 60} y2={1080} stroke="#000" strokeOpacity={0.2} strokeWidth={3} />
        ))}
      </svg>
      {/* candle glow */}
      <div style={{ position: "absolute", left: candleX - 420, top: 300, width: 840, height: 840, borderRadius: 999, background: "radial-gradient(circle, rgba(255,200,120,0.5), rgba(255,170,90,0) 62%)", opacity: f, mixBlendMode: "screen" }} />
      {desk || feast ? (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {feast ? (
            <>
              <rect x={520} y={760} width={880} height={30} fill="#6E4A30" stroke={INK} strokeWidth={4} />
              <rect x={540} y={790} width={840} height={120} fill="#E9E2D2" stroke={INK} strokeWidth={3} />
              <ellipse cx={760} cy={750} rx={90} ry={26} fill="#C9C2B4" stroke={INK} strokeWidth={3} />
              <ellipse cx={760} cy={734} rx={64} ry={30} fill="#B06A3A" stroke={INK} strokeWidth={3} />
              <ellipse cx={1010} cy={752} rx={70} ry={20} fill="#C9C2B4" stroke={INK} strokeWidth={3} />
              <circle cx={990} cy={738} r={18} fill="#8E2A3A" stroke={INK} strokeWidth={2} />
              <circle cx={1024} cy={736} r={16} fill="#6E8E3A" stroke={INK} strokeWidth={2} />
              <path d="M 1150 760 L 1160 700 L 1200 700 L 1210 760 Z" fill="#7A1E2A" stroke={INK} strokeWidth={3} />
            </>
          ) : (
            <>
              <rect x={900} y={760} width={640} height={26} fill="#6E4A30" stroke={INK} strokeWidth={4} />
              <rect x={930} y={786} width={20} height={110} fill="#5A3A24" />
              <rect x={1490} y={786} width={20} height={110} fill="#5A3A24" />
              <path d="M 1000 758 L 1180 750 L 1190 760 L 1010 766 Z" fill="#F4EEDC" stroke={INK} strokeWidth={2} />
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={1020} y1={755 + i * 2.4} x2={1150 - i * 20} y2={752 + i * 2.4} stroke="#6A5A4A" strokeWidth={1.2} />
              ))}
              <rect x={1300} y={736} width={26} height={22} rx={4} fill="#20232A" />
            </>
          )}
          {/* candle */}
          <rect x={candleX - 30} y={feast ? 744 : 752} width={60} height={10} rx={4} fill="#C9A24A" stroke={INK} strokeWidth={2} />
          <rect x={candleX - 9} y={feast ? 680 : 688} width={18} height={66} fill="#F4EEDC" stroke={INK} strokeWidth={2} />
          <ellipse cx={candleX} cy={(feast ? 668 : 676) + Math.sin(frame / 3) * 1.5} rx={7 + Math.sin(frame / 2) * 1.2} ry={14} fill="#FFD27A" />
          <ellipse cx={candleX} cy={feast ? 672 : 680} rx={3} ry={7} fill="#FFF7E0" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** Apothecary shelves with labelled bottles. `glow` lights one label (0 brandy, 1 laudanum, 2 sponge). */
export const Apothecary: React.FC<{ glow?: number; show?: number }> = ({ glow = -1, show = 1 }) => {
  const frame = useCurrentFrame();
  const labels = ["BRANDY", "LAUDANUM", "SPONGE"];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A2A22, #1E1612)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[260, 500, 740].map((sy, r) => (
          <g key={sy}>
            <rect x={160} y={sy} width={1600} height={22} fill="#6E4A30" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 14 }).map((_, i) => {
              const bx = 210 + i * 112;
              const h = 90 + rnd(i, r + 3) * 70;
              const col = ["#7A4A22", "#3E5A4A", "#5A3A5A", "#8A6A3A", "#2E4A6A"][Math.floor(rnd(i, r) * 5)];
              return (
                <g key={i} opacity={show}>
                  <path d={`M ${bx} ${sy} L ${bx} ${sy - h + 30} Q ${bx} ${sy - h + 10} ${bx + 22} ${sy - h + 8} L ${bx + 22} ${sy - h - 8} L ${bx + 40} ${sy - h - 8} L ${bx + 40} ${sy - h + 8} Q ${bx + 62} ${sy - h + 10} ${bx + 62} ${sy - h + 30} L ${bx + 62} ${sy} Z`} fill={col} stroke={INK} strokeWidth={3} opacity={0.9} />
                  <rect x={bx + 8} y={sy - h * 0.55} width={46} height={26} fill="#EFE4C8" opacity={0.85} />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      {/* three hero items on the counter */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", gap: 120 }}>
        {labels.map((l, i) => {
          const on = glow === i;
          return (
            <div key={l} style={{ textAlign: "center", opacity: ease(frame, i * 6, 12) }}>
              <svg width={150} height={150} viewBox="0 0 150 150" style={{ filter: on ? "drop-shadow(0 0 24px rgba(255,210,120,0.9))" : "brightness(0.7)" }}>
                {i === 2 ? (
                  <>
                    <ellipse cx={75} cy={120} rx={66} ry={18} fill="#8A7A6A" stroke={INK} strokeWidth={4} />
                    <ellipse cx={75} cy={98} rx={50} ry={32} fill="#C9A85E" stroke={INK} strokeWidth={4} />
                    {Array.from({ length: 10 }).map((_, k) => (
                      <circle key={k} cx={45 + rnd(k, 3) * 60} cy={80 + rnd(k, 4) * 34} r={3 + rnd(k, 5) * 3} fill="#8E6E34" />
                    ))}
                  </>
                ) : (
                  <>
                    <path d={`M 55 20 L 95 20 L 95 50 Q 128 62 126 100 L 126 140 L 24 140 L 24 100 Q 22 62 55 50 Z`} fill={i === 0 ? "#8A4A1E" : "#3A2A3E"} stroke={INK} strokeWidth={4} />
                    <rect x={52} y={6} width={46} height={18} rx={4} fill="#5A3A24" stroke={INK} strokeWidth={3} />
                    <rect x={36} y={82} width={78} height={40} fill="#F2E6C8" stroke={INK} strokeWidth={2} />
                  </>
                )}
              </svg>
              <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: on ? GOLD : "#B9AE9A", marginTop: 6 }}>{l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Medieval stone room with an arched window, for the sleeping sponge. */
export const MedievalRoom: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7E6E58, #5A4C3C)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 12 }).map((_, r) =>
        Array.from({ length: 12 }).map((__, i) => (
          <rect key={`${r}-${i}`} x={i * 170 + (r % 2) * 85 - 60} y={r * 70} width={166} height={66} fill="#000" opacity={0.04 + rnd(i * 12 + r, 3) * 0.06} />
        )),
      )}
      <path d="M 1260 620 L 1260 300 Q 1360 160 1460 300 L 1460 620 Z" fill="#C9DCE6" stroke="#4A3E30" strokeWidth={18} />
      <line x1={1360} y1={190} x2={1360} y2={620} stroke="#4A3E30" strokeWidth={8} />
      <rect x={0} y={860} width={1920} height={220} fill="#4A3E30" />
      <rect x={300} y={760} width={720} height={28} fill="#6E4A30" stroke={INK} strokeWidth={4} />
      <rect x={330} y={788} width={22} height={90} fill="#5A3A24" />
      <rect x={970} y={788} width={22} height={90} fill="#5A3A24" />
      <path d="M 520 760 Q 520 720 560 716 L 640 716 Q 680 720 680 760 Z" fill="#8A7A6A" stroke={INK} strokeWidth={3} />
      <ellipse cx={600} cy={716} rx={80} ry={14} fill="#5A6A4A" stroke={INK} strokeWidth={3} />
      {/* herbs hanging */}
      {[380, 460, 820, 900].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={0} x2={x} y2={180 + i * 10} stroke="#3A2E22" strokeWidth={3} />
          <path d={`M ${x - 26} ${180 + i * 10} Q ${x} ${280 + i * 10} ${x + 26} ${180 + i * 10} Z`} fill={i % 2 ? "#6E7E4A" : "#8A7A4A"} stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </svg>
    <div style={{ position: "absolute", left: 1360 - 380, top: 140, width: 760, height: 900, background: "linear-gradient(180deg, rgba(255,240,200,0.35), rgba(255,240,200,0))", clipPath: "polygon(36% 0, 64% 0, 40% 100%, 0 100%)", mixBlendMode: "screen" }} />
  </AbsoluteFill>
);

/** Edo-period room: shoji screens, tatami, a scroll alcove, a futon. */
export const EdoRoom: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "#E8D9B4" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {/* shoji grid */}
      {[0, 1, 2, 3].map((p) => (
        <g key={p}>
          <rect x={60 + p * 300} y={120} width={290} height={560} fill="#F6EED8" stroke="#5A3E26" strokeWidth={12} />
          {[1, 2, 3].map((i) => (
            <line key={`v${i}`} x1={60 + p * 300 + i * 72} y1={120} x2={60 + p * 300 + i * 72} y2={680} stroke="#7A5A3A" strokeWidth={4} />
          ))}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <line key={`h${i}`} x1={60 + p * 300} y1={120 + i * 80} x2={350 + p * 300} y2={120 + i * 80} stroke="#7A5A3A" strokeWidth={4} />
          ))}
        </g>
      ))}
      {/* tokonoma alcove + hanging scroll */}
      <rect x={1300} y={120} width={520} height={560} fill="#CDB98E" stroke="#5A3E26" strokeWidth={12} />
      <rect x={1500} y={170} width={120} height={360} fill="#F4EEDC" stroke="#5A3E26" strokeWidth={4} />
      <path d="M 1540 220 Q 1560 300 1530 360 M 1580 240 Q 1570 330 1590 420" stroke="#2A2A2A" strokeWidth={6} fill="none" />
      <rect x={1490} y={160} width={140} height={14} fill="#5A3E26" />
      <rect x={1400} y={600} width={120} height={60} rx={10} fill="#6E8E6A" stroke="#5A3E26" strokeWidth={4} />
      <rect x={0} y={60} width={1920} height={60} fill="#5A3E26" />
      {/* tatami */}
      <rect x={0} y={680} width={1920} height={400} fill="#BFB07A" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 480} y={680} width={480} height={400} fill="none" stroke="#3E4A2A" strokeWidth={8} />
      ))}
    </svg>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Winter battlefield (Larrey, Eylau 1807)                             */
/* ------------------------------------------------------------------ */

export const Snow: React.FC<{ count?: number; speed?: number }> = ({ count = 120, speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const z = 0.4 + rnd(i, 3) * 0.9;
        const x = (rnd(i) * 2100 + Math.sin(frame / 30 + i) * 30 * z + frame * 0.6 * speed) % 2000 - 40;
        const y = (rnd(i, 2) * 1200 + frame * 2.2 * z * speed) % 1180 - 50;
        return <circle key={i} cx={x} cy={y} r={2 + z * 3} fill="#FFF" opacity={0.5 + 0.4 * z} />;
      })}
    </svg>
  );
};

export const WinterCamp: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #9AA8BC 0%, #C9D2DE 55%, #E8EDF2 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d="M 0 560 Q 400 500 800 540 T 1500 520 T 1920 540 L 1920 1080 L 0 1080 Z" fill="#DDE4EC" />
        <path d="M 0 640 Q 500 600 1000 650 T 1920 620 L 1920 1080 L 0 1080 Z" fill="#F2F5F8" />
        {/* bare trees */}
        {[140, 1700, 1820].map((x, i) => (
          <g key={x} stroke="#4A4E58" strokeWidth={8} fill="none" strokeLinecap="round">
            <line x1={x} y1={620} x2={x} y2={360 + i * 30} />
            <line x1={x} y1={460} x2={x - 60} y2={400} />
            <line x1={x} y1={500} x2={x + 70} y2={430} />
          </g>
        ))}
        {/* tents */}
        {[[480, 600, 1], [760, 580, 0.8], [1260, 600, 1.1]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -140 0 L 0 -150 L 140 0 Z" fill="#D9D0BC" stroke="#3A3E48" strokeWidth={5} />
            <path d="M -30 0 L 0 -150 L 30 0 Z" fill="#2E3340" />
            <path d="M -140 0 L 0 -150 L -40 0 Z" fill="#000" opacity={0.08} />
          </g>
        ))}
        {/* campfire smoke */}
        {[0, 1, 2, 3].map((k) => {
          const t = (frame * 0.7 + k * 35) % 140;
          return <circle key={k} cx={1000 + t * 0.4} cy={620 - t * 2} r={16 + t * 0.4} fill="#8A8E96" opacity={0.4 * (1 - t / 140)} />;
        })}
        <ellipse cx={1000} cy={630} rx={40} ry={10} fill="#FF9A4A" opacity={0.6 + 0.3 * Math.sin(frame / 3)} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Diagrams                                                            */
/* ------------------------------------------------------------------ */

/** Arm outline: thumb presses on the nerve/artery, a numb wave runs down. */
export const ArmPressure: React.FC<{ press: number; numb: number }> = ({ press, numb }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path d="M 260 420 Q 700 380 1100 440 L 1500 470 Q 1620 470 1660 500 Q 1640 560 1500 560 L 1100 560 Q 700 600 260 600 Z" fill="#2B3644" stroke="#9FB6C8" strokeWidth={5} strokeLinejoin="round" />
      {/* nerve */}
      <path d="M 260 470 Q 700 450 1100 490 L 1560 510" fill="none" stroke="#F2C26B" strokeWidth={10} strokeLinecap="round" />
      {/* artery */}
      <path d="M 260 530 Q 700 520 1100 530 L 1560 530" fill="none" stroke="#D2554A" strokeWidth={10} strokeLinecap="round" opacity={1 - 0.6 * press} />
      {/* numb wave */}
      <path d="M 560 480 Q 900 470 1100 500 L 1560 515" fill="none" stroke="#9ED8F5" strokeWidth={22} strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - numb)} opacity={0.75} />
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((frame / 40 + i / 6) % 1) * numb;
        return <circle key={i} cx={560 + t * 1000} cy={490 + t * 25} r={10} fill="#DFF4FF" opacity={numb * (1 - t)} />;
      })}
      {/* pressing thumb */}
      <g transform={`translate(560 ${300 + press * 110})`}>
        <path d="M -50 -260 L 50 -260 L 50 -20 Q 0 30 -50 -20 Z" fill="#C68A5E" stroke="#2A1C14" strokeWidth={5} />
        <ellipse cx={0} cy={-40} rx={30} ry={22} fill="#E2B48E" />
      </g>
      {Array.from({ length: 3 }).map((_, i) => (
        <circle key={i} cx={560} cy={460} r={30 + i * 26 + ((frame * 1.5) % 26)} fill="none" stroke="#F2C26B" strokeWidth={3} opacity={press * (0.6 - i * 0.18)} />
      ))}
    </svg>
  );
};

/** Dose dial: too little ↔ too much, with a narrow, wobbling safe zone. */
export const DoseDial: React.FC<{ show: number; needle: number }> = ({ show, needle }) => {
  const frame = useCurrentFrame();
  const wob = Math.sin(frame / 14) * 6;
  const a = -80 + 160 * cl(needle);
  return (
    <svg width={900} height={560} viewBox="0 0 900 560" style={{ position: "absolute", left: 510, top: 200, opacity: show }}>
      <path d="M 90 470 A 360 360 0 0 1 810 470" fill="none" stroke="#5A6470" strokeWidth={70} />
      <path d="M 90 470 A 360 360 0 0 1 300 160" fill="none" stroke="#7A8A9A" strokeWidth={70} />
      <path d="M 600 160 A 360 360 0 0 1 810 470" fill="none" stroke="#B3261E" strokeWidth={70} />
      <path d={`M ${418 + wob} 112 A 360 360 0 0 1 ${488 + wob} 112`} fill="none" stroke="#7CE0A3" strokeWidth={70} />
      <line x1={450} y1={470} x2={450 + Math.sin((a * Math.PI) / 180) * 300} y2={470 - Math.cos((a * Math.PI) / 180) * 300} stroke="#FFF7E8" strokeWidth={12} strokeLinecap="round" />
      <circle cx={450} cy={470} r={24} fill="#FFF7E8" />
      <text x={110} y={540} fontFamily={FONT.sans} fontWeight={800} fontSize={34} fill="#C9D2DC">
        TOO LITTLE
      </text>
      <text x={790} y={540} textAnchor="end" fontFamily={FONT.sans} fontWeight={800} fontSize={34} fill="#FF8A7A">
        TOO MUCH
      </text>
      <text x={450} y={56} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={30} fill="#7CE0A3">
        the right dose?
      </text>
    </svg>
  );
};

/** Germs wriggling in a microscope view (700×700 box). */
export const Germs: React.FC<{ n?: number; grow: number }> = ({ n = 60, grow }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect width={700} height={700} fill="#2A3A2E" />
      {Array.from({ length: n }).map((_, i) => {
        const vis = rnd(i, 7) < 0.25 + 0.75 * grow;
        if (!vis) return null;
        const x = 60 + rnd(i) * 580 + Math.sin(frame / 20 + i) * 8;
        const y = 60 + rnd(i, 2) * 580 + Math.cos(frame / 24 + i) * 8;
        const rod = rnd(i, 3) > 0.5;
        const rot = rnd(i, 4) * 180 + Math.sin(frame / 30 + i) * 20;
        return rod ? (
          <rect key={i} x={x - 22} y={y - 8} width={44} height={16} rx={8} fill="#9AD07A" stroke="#0E1A10" strokeWidth={3} transform={`rotate(${rot} ${x} ${y})`} />
        ) : (
          <circle key={i} cx={x} cy={y} r={11} fill="#D8C86A" stroke="#0E1A10" strokeWidth={3} />
        );
      })}
    </g>
  );
};

/** Stylised Atlantic: Boston → London, with a ship crossing. */
export const AtlanticMap: React.FC<{ ship: number; london: number }> = ({ ship, london }) => {
  const frame = useCurrentFrame();
  const p = cl(ship);
  // quadratic route
  const P0 = [430, 560];
  const P1 = [960, 300];
  const P2 = [1500, 400];
  const bx = (1 - p) * (1 - p) * P0[0] + 2 * (1 - p) * p * P1[0] + p * p * P2[0];
  const by = (1 - p) * (1 - p) * P0[1] + 2 * (1 - p) * p * P1[1] + p * p * P2[1];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2C5A70 0%, #12283A 80%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <path key={i} d={`M ${(i * 137) % 1920} ${120 + ((i * 53) % 800)} q 20 -6 40 0`} stroke="#9ED0E6" strokeOpacity={0.25} strokeWidth={3} fill="none" />
        ))}
        {/* North America */}
        <path d="M -40 120 L 260 140 Q 380 260 360 420 Q 420 520 430 600 Q 380 700 300 820 L 200 980 L -40 980 Z" fill="#C9B88E" stroke="#2A1C14" strokeWidth={4} />
        {/* Britain + Europe */}
        <path d="M 1440 240 Q 1500 200 1520 280 Q 1560 340 1520 420 Q 1480 440 1450 400 Q 1470 330 1440 240 Z" fill="#C9B88E" stroke="#2A1C14" strokeWidth={4} />
        <path d="M 1380 300 Q 1400 280 1420 320 Q 1410 360 1380 350 Z" fill="#C9B88E" stroke="#2A1C14" strokeWidth={4} />
        <path d="M 1600 360 Q 1700 300 1980 320 L 1980 980 L 1700 980 Q 1640 760 1560 620 Q 1620 520 1600 360 Z" fill="#C9B88E" stroke="#2A1C14" strokeWidth={4} />
        <path d={`M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} fill="none" stroke="#F2C26B" strokeWidth={6} strokeDasharray="18 14" opacity={0.9} />
        <circle cx={P0[0]} cy={P0[1]} r={14} fill="#F2C26B" stroke="#2A1C14" strokeWidth={4} />
        <circle cx={P2[0]} cy={P2[1]} r={14} fill="#F2C26B" stroke="#2A1C14" strokeWidth={4} opacity={0.4 + 0.6 * london} />
        <g transform={`translate(${bx} ${by + Math.sin(frame / 6) * 4})`}>
          <path d="M -40 0 L 40 0 L 28 18 L -28 18 Z" fill="#5A3A24" stroke="#2A1C14" strokeWidth={3} />
          <line x1={0} y1={0} x2={0} y2={-62} stroke="#2A1C14" strokeWidth={4} />
          <path d="M 2 -58 L 34 -12 L 2 -12 Z" fill="#F4EEDC" stroke="#2A1C14" strokeWidth={3} />
          <path d="M -2 -52 L -30 -14 L -2 -14 Z" fill="#F4EEDC" stroke="#2A1C14" strokeWidth={3} />
        </g>
      </svg>
      <MapLabel x={P0[0] + 30} y={P0[1] + 40} title="Boston" sub="16 Oct 1846" o={1} />
      <MapLabel x={P2[0] - 330} y={P2[1] + 60} title="London" sub="21 Dec 1846" o={london} />
    </AbsoluteFill>
  );
};

const MapLabel: React.FC<{ x: number; y: number; title: string; sub: string; o: number }> = ({ x, y, title, sub, o }) => (
  <div style={{ position: "absolute", left: x, top: y, background: GLASS, borderRadius: 12, padding: "10px 20px", borderLeft: `5px solid ${GOLD}`, opacity: o }}>
    <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 44, color: "#FFF7E8" }}>{title}</div>
    <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: GOLD }}>{sub}</div>
  </div>
);

/** Horizontal timeline; each item appears at its own frame. */
export const Timeline: React.FC<{ items: { year: string; text: string; at: number; color?: string; strike?: boolean }[]; y?: number; from?: number; to?: number }> = ({ items, y = 520, from = 180, to = 1740 }) => {
  const frame = useCurrentFrame();
  const draw = ease(frame, 0, 30);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <line x1={from} y1={y} x2={from + (to - from) * draw} y2={y} stroke="#EDE3D0" strokeWidth={6} strokeLinecap="round" />
      {items.map((it, i) => {
        const x = from + ((to - from) * (i + 0.5)) / items.length;
        const o = ease(frame, it.at, 14);
        const up = i % 2 === 0;
        const col = it.color ?? GOLD;
        return (
          <g key={it.year + it.text} opacity={o}>
            <circle cx={x} cy={y} r={18 * o} fill={col} stroke="#0B0B0E" strokeWidth={4} />
            <line x1={x} y1={y} x2={x} y2={up ? y - 90 : y + 90} stroke={col} strokeWidth={4} />
            <text x={x} y={up ? y - 150 : y + 160} textAnchor="middle" fontFamily={FONT.serif} fontWeight={800} fontSize={64} fill="#FFF7E8">
              {it.year}
            </text>
            <text x={x} y={up ? y - 106 : y + 206} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={30} fill={col}>
              {it.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** Aged newspaper clipping with a headline. */
export const Clipping: React.FC<{ headline: string; sub?: string; x?: number; y?: number; w?: number; rot?: number; delay?: number }> = ({ headline, sub, x = 960, y = 470, w = 900, rot = -3, delay = 0 }) => {
  const frame = useCurrentFrame();
  const o = ease(frame, delay, 16);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        translate: "-50% -50%",
        rotate: `${rot + (1 - o) * -6}deg`,
        scale: String(0.9 + 0.1 * o),
        opacity: o,
        background: "linear-gradient(160deg, #EFE3C6, #D9C79E)",
        padding: "30px 40px 40px",
        boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
        clipPath: "polygon(0 2%, 4% 0, 30% 1.5%, 60% 0, 96% 1%, 100% 4%, 99% 40%, 100% 96%, 94% 100%, 50% 98.5%, 8% 100%, 0 97%, 1% 50%)",
      }}
    >
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 22, letterSpacing: 6, color: "#5A4630", borderBottom: "3px double #5A4630", paddingBottom: 8, textAlign: "center" }}>THE LONDON GAZETTEER</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 56, color: "#2A1C14", lineHeight: 1.06, marginTop: 16, textAlign: "center" }}>{headline}</div>
      {sub ? <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 28, color: "#4A3A2A", marginTop: 12, textAlign: "center" }}>{sub}</div> : null}
      <div style={{ display: "flex", gap: 24, marginTop: 22 }}>
        {[0, 1, 2].map((col) => (
          <div key={col} style={{ flex: 1 }}>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{ height: 8, background: "#7A6A50", opacity: 0.35, marginTop: 10, width: `${70 + rnd(i + col * 7, 3) * 30}%` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
