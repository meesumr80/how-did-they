import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import { Graded } from "../../cinematic/look";
import { GOLD } from "../../cinematic/overlays";
import { INK, WATER, WATER_LIGHT } from "./props";

/* Engineering diagrams for Ep04: warm "survey paper" board, ink lines, water in blue. */

const PAPER = "#EFE3C6";
const LINE = "#3A2E26";
const RED = "#C8553D";
const GREEN = "#4E8A5A";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: "start" | "middle" | "end"; o?: number; weight?: number }> = ({
  x,
  y,
  children,
  size = 34,
  color = LINE,
  anchor = "middle",
  o = 1,
  weight = 800,
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT.sans} fontWeight={weight} fontSize={size} fill={color} opacity={o}>
    {children}
  </text>
);

/** Board: graph-paper backdrop graded like an old survey sheet. */
export const Board: React.FC<{ children: React.ReactNode; title?: string; note?: string }> = ({ children, title, note }) => (
  <Graded grade="fresco" grain>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${PAPER} 0%, #D9C59C 100%)` }} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 49 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={1080} stroke="#8A6A44" strokeOpacity={i % 5 === 0 ? 0.16 : 0.07} />
      ))}
      {Array.from({ length: 28 }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={1920} y2={i * 40} stroke="#8A6A44" strokeOpacity={i % 5 === 0 ? 0.16 : 0.07} />
      ))}
    </svg>
    {title ? (
      <div style={{ position: "absolute", left: 90, top: 110, fontFamily: FONT.serif, fontWeight: 800, fontSize: 52, color: LINE }}>{title}</div>
    ) : null}
    {note ? <div style={{ position: "absolute", left: 94, top: 178, fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: "#7A5E40", fontStyle: "italic" }}>{note}</div> : null}
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {children}
    </svg>
  </Graded>
);

/** Flowing water stroke along a path. */
const Flow: React.FC<{ d: string; w?: number; draw?: number; len?: number }> = ({ d, w = 16, draw = 1, len = 4000 }) => {
  const frame = useCurrentFrame();
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={WATER} strokeWidth={w} strokeDasharray={`${len * draw} ${len}`} />
      {draw > 0.98 ? <path d={d} stroke={WATER_LIGHT} strokeWidth={w * 0.3} strokeDasharray="18 34" strokeDashoffset={-frame * 3} /> : null}
    </g>
  );
};

/* ------------------------------------------------------------------ */

/** Cross-section of the landscape: most of the channel runs underground. `reveal` 0..1 makes the soil transparent. */
export const HiddenChannel: React.FC<{ reveal: number }> = ({ reveal }) => {
  const ground = "M 0 520 C 200 470 360 440 520 470 C 700 500 760 760 900 780 C 1040 800 1080 540 1260 500 C 1440 460 1600 560 1920 600 L 1920 1080 L 0 1080 Z";
  // channel: underground, gently falling, across the valley on a bridge
  const ch = "M 60 560 C 300 540 520 556 700 590 L 1120 610 C 1300 630 1600 660 1880 690";
  return (
    <Board title="What an aqueduct really looks like" note="schematic · not to scale">
      <path d={ground} fill="#B59A6E" stroke={INK} strokeWidth={6} opacity={1 - 0.55 * reveal} />
      <path d="M 0 520 C 200 470 360 440 520 470 C 700 500 760 760 900 780 C 1040 800 1080 540 1260 500 C 1440 460 1600 560 1920 600" fill="none" stroke={GREEN} strokeWidth={14} />
      {/* bridge across the valley */}
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M ${720 + i * 66} 600 l 66 0 l 0 ${190 - Math.abs(i - 2.5) * 20} l -12 0 l 0 -120 a 21 21 0 0 0 -42 0 l 0 120 l -12 0 Z`} fill="#D8C6A2" stroke={INK} strokeWidth={4} />
      ))}
      <path d={ch} fill="none" stroke={INK} strokeWidth={26} opacity={reveal} />
      <g opacity={reveal}>
        <Flow d={ch} w={14} />
      </g>
      <Label x={360} y={640} o={reveal}>underground channel</Label>
      <Label x={1500} y={740} o={reveal}>underground channel</Label>
      <Label x={918} y={560} color={RED}>the part we picture</Label>
    </Board>
  );
};

/** The slope problem. mode: "ok" | "steep" | "shallow" | "uphill". */
export const SlopeDiagram: React.FC<{ mode: "ok" | "steep" | "shallow" | "uphill" }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const drop = mode === "steep" ? 340 : mode === "shallow" ? 40 : 150;
  const y0 = 420;
  const d = mode === "uphill" ? `M 200 ${y0} L 900 ${y0 + 120} L 1300 ${y0 + 60} L 1720 ${y0 + 160}` : `M 200 ${y0} L 1720 ${y0 + drop}`;
  const speed = mode === "steep" ? 9 : mode === "shallow" ? 0.8 : 3;
  const title = { ok: "Water only flows downhill", steep: "Too steep: the water tears the channel apart", shallow: "Too shallow: it slows and drops its mud", uphill: "Any uphill stretch: it backs up and spills" }[mode];
  return (
    <Board title={title}>
      <path d={d} fill="none" stroke={INK} strokeWidth={44} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#CDB892" strokeWidth={32} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={WATER} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={WATER_LIGHT} strokeWidth={5} strokeDasharray="20 40" strokeDashoffset={-frame * speed} strokeLinejoin="round" />
      {mode === "steep"
        ? [0.35, 0.6, 0.85].map((t, i) => (
            <g key={i} transform={`translate(${200 + 1520 * t} ${y0 + drop * t})`}>
              <path d="M -20 -40 l 14 22 l -10 6 l 18 30" stroke={RED} strokeWidth={6} fill="none" opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 6 + i))} />
            </g>
          ))
        : null}
      {mode === "shallow"
        ? Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={300 + i * 100} cy={y0 + 40 * ((300 + i * 100 - 200) / 1520) + 8} rx={30} ry={6 + Math.min(10, frame / 20)} fill="#7A5A3A" opacity={0.75} />)
        : null}
      {mode === "uphill" ? (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const t = ((frame * 0.7 + i * 12) % 50) / 50;
            return <circle key={i} cx={900 - 10 + i * 6} cy={y0 + 100 - t * 90} r={8 - t * 5} fill={WATER} opacity={1 - t} />;
          })}
          <path d={`M 880 ${y0 + 110} q -20 60 -10 120`} stroke={WATER} strokeWidth={10} fill="none" strokeDasharray="14 10" strokeDashoffset={-frame * 2} />
          <Label x={900} y={y0 + 300} color={RED}>spills over</Label>
        </g>
      ) : null}
      <Label x={200} y={y0 - 60} anchor="start" size={30}>spring</Label>
      <Label x={1720} y={y0 + (mode === "uphill" ? 160 : drop) + 90} anchor="end" size={30}>city</Label>
    </Board>
  );
};

/** A drop the thickness of your thumb across a football field (vertical exaggerated in the zoom circle). */
export const ThumbField: React.FC<{ k: number }> = ({ k }) => (
  <Board title="2–3 cm of fall every 100 metres" note="field drawn to scale · drop magnified in the circle">
    {/* field side-on */}
    <rect x={200} y={600} width={1520} height={40} fill="#5E9A4E" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 11 }).map((_, i) => (
      <line key={i} x1={200 + i * 152} y1={600} x2={200 + i * 152} y2={640} stroke="#EAF5E0" strokeWidth={4} />
    ))}
    <path d="M 200 690 L 1720 690" stroke={LINE} strokeWidth={4} markerEnd="" />
    <Label x={960} y={740}>100 m · one football field</Label>
    {/* zoom circle at the far end */}
    <g opacity={k}>
      <circle cx={1500} cy={360} r={190} fill="#F6EEDB" stroke={INK} strokeWidth={8} />
      <line x1={1640} y1={490} x2={1712} y2={600} stroke={INK} strokeWidth={6} />
      <line x1={1330} y1={300} x2={1670} y2={300} stroke={LINE} strokeWidth={4} strokeDasharray="12 10" />
      <line x1={1330} y1={300 + 70 * k} x2={1670} y2={300 + 70 * k} stroke={WATER} strokeWidth={10} />
      <path d={`M 1600 300 L 1600 ${300 + 70 * k}`} stroke={RED} strokeWidth={6} />
      {/* thumb */}
      <path d={`M 1400 ${470} Q 1392 ${300} 1430 ${292} Q 1468 ${290} 1466 ${330} L 1462 ${470} Z`} fill="#E2B48E" stroke={INK} strokeWidth={6} />
      <path d={`M 1408 ${318} Q 1432 ${304} 1458 ${318}`} fill="none" stroke={INK} strokeWidth={4} />
      <Label x={1500} y={430} size={30}>≈ a thumb's thickness</Label>
    </g>
  </Board>
);

/** Elevation profile: height is the fuel. A water drop travels and the height budget drains. */
export const HeightFuel: React.FC<{ k: number }> = ({ k }) => {
  const x = 220 + 1460 * k;
  const y = 320 + 380 * k;
  return (
    <Board title="Height was the only fuel" note="schematic">
      <path d="M 120 300 C 200 280 220 320 240 330 L 1700 720 L 1800 740 L 1800 900 L 120 900 Z" fill="#B59A6E" stroke={INK} strokeWidth={6} />
      <path d="M 220 320 L 1680 700" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M 220 320 L 1680 700" stroke={WATER} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${1510 * k} 3000`} />
      <circle cx={x} cy={y} r={20} fill={WATER} stroke={INK} strokeWidth={5} />
      <Label x={220} y={260} anchor="start">spring, high in the hills</Label>
      <Label x={1680} y={790} anchor="end">city</Label>
      {/* budget gauge */}
      <rect x={1520} y={200} width={60} height={300} rx={10} fill="#F6EEDB" stroke={INK} strokeWidth={6} />
      <rect x={1528} y={208 + 284 * k} width={44} height={284 * (1 - k)} rx={6} fill={GOLD} />
      <Label x={1550} y={180} size={28}>height left</Label>
    </Board>
  );
};

/** The chorobates up close: the water line shows level even when the table tilts. */
export const ChorobatesClose: React.FC<{ fill: number; tilt: number; showLine?: number }> = ({ fill, tilt, showLine = 0 }) => {
  const frame = useCurrentFrame();
  const t = (tilt * Math.PI) / 180;
  const clip = `cho-${React.useId().replace(/:/g, "")}`;
  return (
    <Board title="The chorobates: a level made of water" note="reconstruction from Vitruvius' description">
      <g transform={`rotate(${tilt} 960 640)`}>
        {[420, 1500].map((lx) => (
          <g key={lx}>
            <rect x={lx - 26} y={520} width={52} height={320} rx={8} fill="#8A5E36" stroke={INK} strokeWidth={8} />
            <line x1={lx} y1={560} x2={lx + (lx < 960 ? 120 : -120)} y2={760} stroke={INK} strokeWidth={10} />
          </g>
        ))}
        <rect x={300} y={460} width={1320} height={80} rx={12} fill="#B07A48" stroke={INK} strokeWidth={9} />
        <rect x={420} y={466} width={1080} height={32} rx={8} fill="#4A3020" />
      </g>
      <clipPath id={clip}>
        <rect x={420} y={466} width={1080} height={32} rx={8} transform={`rotate(${tilt} 960 640)`} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x={300} y={498 - 26 * fill + Math.sin(t) * 0 + Math.sin(frame / 7) * 0.8} width={1320} height={200} fill={WATER} />
        <rect x={300} y={498 - 26 * fill} width={1320} height={4} fill={WATER_LIGHT} />
      </g>
      {showLine > 0 ? <line x1={100} y1={498 - 26 * fill} x2={1820} y2={498 - 26 * fill} stroke={GOLD} strokeWidth={5} strokeDasharray="22 14" opacity={showLine} /> : null}
      {showLine > 0 ? (
        <Label x={1820} y={440 - 26 * fill} anchor="end" color="#8A5A20" o={showLine}>
          a perfectly level line
        </Label>
      ) : null}
    </Board>
  );
};

/** Survey in steps: level sightings step down the slope, each measuring a small fall. */
export const StepSurvey: React.FC<{ k: number }> = ({ k }) => {
  const steps = 6;
  return (
    <Board title="Measure the fall, one step at a time" note="schematic">
      <path d="M 100 330 C 600 420 1200 560 1820 760 L 1820 980 L 100 980 Z" fill="#B59A6E" stroke={INK} strokeWidth={6} />
      {Array.from({ length: steps }).map((_, i) => {
        const o = interpolate(k, [i / steps, (i + 0.6) / steps], [0, 1], clamp);
        const x = 160 + i * 280;
        const yTop = 330 + (x - 100) * (x - 100) * 0.00008 + (x - 100) * 0.12;
        const yNext = 330 + (x + 280 - 100) * (x + 280 - 100) * 0.00008 + (x + 280 - 100) * 0.12;
        return (
          <g key={i} opacity={o}>
            <line x1={x} y1={yTop - 30} x2={x + 280} y2={yTop - 30} stroke={GOLD} strokeWidth={5} strokeDasharray="14 10" />
            <line x1={x + 280} y1={yTop - 30} x2={x + 280} y2={yNext} stroke={RED} strokeWidth={6} />
            <rect x={x + 10} y={yTop - 52} width={120} height={16} rx={4} fill="#B07A48" stroke={INK} strokeWidth={4} />
            <Label x={x + 300} y={(yTop + yNext) / 2} anchor="start" size={26} color={RED}>
              fall
            </Label>
          </g>
        );
      })}
    </Board>
  );
};

/** Map view: the channel winds around a valley and tunnels through a hill. */
export const RouteMap: React.FC<{ k: number; detour?: boolean }> = ({ k, detour = false }) => {
  const route = "M 140 260 C 360 250 420 380 540 420 C 680 470 640 700 820 740 C 980 770 1000 520 1120 500 L 1480 520 C 1620 530 1700 700 1800 820";
  return (
    <Board title={detour ? "Too wide to go around" : "Go around, or go through"} note="schematic map">
      {/* contour rings */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={`v${i}`} cx={760} cy={560} rx={120 + i * 70} ry={90 + i * 50} fill="none" stroke="#6E8E5A" strokeWidth={4} opacity={0.6} />
      ))}
      <Label x={760} y={570} size={30} color="#4E6E3A">valley</Label>
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={`h${i}`} cx={1300} cy={520} rx={60 + i * 50} ry={50 + i * 36} fill={i === 0 ? "#B59A6E" : "none"} stroke="#8A6A44" strokeWidth={4} opacity={0.75} />
      ))}
      <Label x={1300} y={380} size={30} color="#7A5A34">hill</Label>
      <path d={route} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${3000 * k} 4000`} />
      <path d={route} fill="none" stroke={WATER} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${3000 * k} 4000`} />
      {/* tunnel segment dashed */}
      <path d="M 1120 500 L 1480 520" stroke={PAPER} strokeWidth={8} strokeDasharray="18 16" opacity={k > 0.65 ? 1 : 0} />
      <Label x={1300} y={600} size={28} o={k > 0.7 ? 1 : 0}>tunnel</Label>
      {detour ? (
        <g>
          <path d="M 540 420 L 1120 500" stroke={RED} strokeWidth={8} strokeDasharray="20 14" />
          <Label x={830} y={430} color={RED} size={30}>bridge: short</Label>
          <Label x={700} y={820} color={RED} size={30}>detour: kilometres of height</Label>
        </g>
      ) : null}
    </Board>
  );
};

/** Nîmes long profile: ~50 km, ~12 m fall; real slope uneven. `uneven` 0..1 morphs the ideal line into the real one. */
export const NimesProfile: React.FC<{ k: number; uneven: number }> = ({ k, uneven }) => {
  const x0 = 240;
  const x1 = 1700;
  const y0 = 340;
  const y1 = 760;
  const pts = Array.from({ length: 51 }).map((_, i) => {
    const t = i / 50;
    // illustrative: steeper early, very flat stretch around the bridge, steeper again
    const real = t < 0.4 ? t * 1.35 : t < 0.7 ? 0.54 + (t - 0.4) * 0.25 : 0.615 + (t - 0.7) * 1.28;
    const v = t + (real - t) * uneven;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * v] as const;
  });
  const shown = pts.slice(0, Math.max(2, Math.round(51 * k)));
  return (
    <Board title="Nîmes: about 50 km, about 12 m of fall" note={uneven > 0 ? "shape illustrative · after Fabre, Fiches & Paillet" : "schematic"}>
      <line x1={x0} y1={y0 - 40} x2={x0} y2={y1 + 30} stroke={LINE} strokeWidth={4} />
      <line x1={x0} y1={y1 + 30} x2={x1 + 40} y2={y1 + 30} stroke={LINE} strokeWidth={4} />
      <Label x={x0 - 20} y={y0 + 10} anchor="end" size={26}>spring</Label>
      <Label x={x0 - 20} y={y1 + 10} anchor="end" size={26}>−12 m</Label>
      <Label x={x1} y={y1 + 80} anchor="end" size={26}>50 km →</Label>
      <polyline points={shown.map((p) => p.join(",")).join(" ")} fill="none" stroke={INK} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={shown.map((p) => p.join(",")).join(" ")} fill="none" stroke={WATER} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      {uneven > 0.5 ? (
        <g opacity={(uneven - 0.5) * 2}>
          <Label x={560} y={480} size={28} color={RED}>steeper</Label>
          <Label x={1100} y={660} size={28} color={RED}>almost flat</Label>
        </g>
      ) : null}
    </Board>
  );
};

/** The castellum divisorium at Nîmes: a round basin, water split into pipes. */
export const Castellum: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  const holes = 10;
  return (
    <Board title="Castellum divisorium · Nîmes" note="still visible today · schematic plan">
      <g transform="translate(960 600) scale(0.72) translate(-960 -560)">
      <path d="M 960 120 L 960 300" stroke={INK} strokeWidth={60} />
      <path d="M 960 120 L 960 300" stroke={WATER} strokeWidth={40} strokeDasharray="20 18" strokeDashoffset={-frame * 3} />
      <circle cx={960} cy={560} r={260} fill="#D8C6A2" stroke={INK} strokeWidth={10} />
      <circle cx={960} cy={560} r={220} fill={WATER} opacity={0.4 + 0.6 * k} />
      {Array.from({ length: 8 }).map((_, i) => {
        const r = ((frame * 0.6 + i * 18) % 120) / 120;
        return <circle key={i} cx={960} cy={560} r={30 + r * 180} fill="none" stroke={WATER_LIGHT} strokeWidth={3} opacity={(1 - r) * k} />;
      })}
      {Array.from({ length: holes }).map((_, i) => {
        const a = Math.PI * (0.15 + (0.7 * i) / (holes - 1));
        const cx = 960 - Math.cos(a) * 260;
        const cy = 560 + Math.sin(a) * 260;
        const ex = 960 - Math.cos(a) * 470;
        const ey = 560 + Math.sin(a) * 470;
        const o = interpolate(k, [0.2 + i * 0.05, 0.35 + i * 0.05], [0, 1], clamp);
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={INK} strokeWidth={26} />
            <line x1={cx} y1={cy} x2={cx + (ex - cx) * o} y2={cy + (ey - cy) * o} stroke={WATER} strokeWidth={14} />
            <circle cx={cx} cy={cy} r={16} fill="#2A2420" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <Label x={1400} y={300} anchor="start" size={30}>aqueduct in</Label>
      <Label x={1400} y={900} anchor="start" size={30}>pipes to the city</Label>
          </g>
    </Board>
  );
};

/** An illegal tap: a secret small pipe drilled into the supply. */
export const IllegalTap: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  return (
    <Board title="Water thieves" note="Frontinus, De aquaeductu · schematic">
      <rect x={100} y={480} width={1720} height={90} rx={45} fill="#8E8A86" stroke={INK} strokeWidth={8} />
      <rect x={120} y={505} width={1680} height={40} rx={20} fill={WATER} />
      <rect x={120} y={516} width={1680} height={8} fill={WATER_LIGHT} strokeDasharray="20 30" />
      <g opacity={k}>
        <path d="M 1000 480 L 1000 300 L 1500 300" fill="none" stroke={INK} strokeWidth={32} strokeLinejoin="round" />
        <path d="M 1000 480 L 1000 300 L 1500 300" fill="none" stroke={WATER} strokeWidth={14} strokeLinejoin="round" strokeDasharray="20 16" strokeDashoffset={-frame * 3} />
        <Label x={1520} y={290} anchor="start" color={RED}>
          secret pipe
        </Label>
      </g>
    </Board>
  );
};

/**
 * The inverted siphon: a sealed pipe down one side, across the bottom (on a low bridge),
 * and up the other side, rising almost — never quite — to its starting height.
 * `k` 0..1 fills the pipe.
 */
export const Siphon: React.FC<{ k: number; showLine?: number; labels?: number }> = ({ k, showLine = 0, labels = 1 }) => {
  const frame = useCurrentFrame();
  const pipe = "M 380 330 C 470 330 520 520 600 700 C 660 820 720 840 800 840 L 1120 840 C 1200 840 1260 820 1320 700 C 1400 520 1450 360 1540 360";
  const len = 1900;
  return (
    <Board title="The inverted siphon" note="schematic · not to scale">
      <g transform="translate(0 90)">
      <path d="M 0 330 L 380 330 C 480 340 560 640 700 860 L 1220 860 C 1360 640 1440 380 1540 380 L 1920 380 L 1920 1080 L 0 1080 Z" fill="#B59A6E" stroke={INK} strokeWidth={6} />
      {/* header tank and receiving tank */}
      <rect x={240} y={240} width={150} height={110} fill="#D8C6A2" stroke={INK} strokeWidth={7} />
      <rect x={250} y={250 + 50 * (1 - Math.min(1, k * 3))} width={130} height={92 - 50 * (1 - Math.min(1, k * 3))} fill={WATER} />
      <rect x={1530} y={270} width={150} height={110} fill="#D8C6A2" stroke={INK} strokeWidth={7} />
      <rect x={1540} y={378 - 60 * interpolate(k, [0.85, 1], [0, 1], clamp)} width={130} height={60 * interpolate(k, [0.85, 1], [0, 1], clamp)} fill={WATER} />
      {/* low bridge (venter) */}
      {Array.from({ length: 5 }).map((_, i) => (
        <path key={i} d={`M ${800 + i * 64} 852 l 64 0 l 0 10 l -10 0 a 22 22 0 0 0 -44 0 l -10 0 Z`} fill="#D8C6A2" stroke={INK} strokeWidth={3} />
      ))}
      <path d={pipe} fill="none" stroke="#5E5A58" strokeWidth={34} strokeLinecap="round" />
      <path d={pipe} fill="none" stroke="#8E8A86" strokeWidth={24} strokeLinecap="round" />
      <path d={pipe} fill="none" stroke={WATER} strokeWidth={16} strokeLinecap="round" strokeDasharray={`${len * k} ${len}`} />
      {k > 0.99 ? <path d={pipe} fill="none" stroke={WATER_LIGHT} strokeWidth={5} strokeDasharray="16 30" strokeDashoffset={-frame * 3} /> : null}
      {showLine > 0 ? (
        <g opacity={showLine}>
          <line x1={240} y1={300} x2={1760} y2={300} stroke={GOLD} strokeWidth={5} strokeDasharray="20 14" />
          <Label x={620} y={284} anchor="start" color="#8A5A20" size={28}>
            starting height
          </Label>
          <path d="M 1720 300 L 1720 330" stroke={RED} strokeWidth={6} />
          <Label x={1740} y={346} anchor="start" color={RED} size={26}>
            a little lower
          </Label>
        </g>
      ) : null}
      <g opacity={labels}>
        <Label x={315} y={220} size={28}>header tank</Label>
        <Label x={1605} y={250} size={28}>receiving tank</Label>
        <Label x={960} y={940} size={28}>sealed pipe on a low bridge</Label>
      </g>
          </g>
    </Board>
  );
};

/** Schematic of Lyon's aqueducts with siphon crossings. */
export const LyonMap: React.FC<{ k: number }> = ({ k }) => {
  const lines = [
    { d: "M 960 540 C 1200 620 1400 760 1760 900", name: "Gier" },
    { d: "M 960 540 C 760 500 520 380 200 300", name: "Brévenne" },
    { d: "M 960 540 C 820 620 640 720 380 880", name: "Yzeron" },
    { d: "M 960 540 C 1020 400 1080 280 1200 140", name: "Mont d'Or" },
  ];
  return (
    <Board title="Lugdunum (Lyon): four aqueducts" note="schematic map · siphons marked">
      <path d="M 1100 80 C 1060 300 1100 500 1040 700 C 1000 860 1080 960 1060 1080" fill="none" stroke={WATER} strokeWidth={30} opacity={0.6} />
      <path d="M 1500 80 C 1400 300 1200 500 1060 700" fill="none" stroke={WATER} strokeWidth={22} opacity={0.6} />
      <Label x={1140} y={190} anchor="start" size={26} color="#3A6E86">Saône</Label>
      <Label x={1420} y={220} anchor="start" size={26} color="#3A6E86">Rhône</Label>
      {lines.map((l, i) => {
        const o = interpolate(k, [i * 0.15, i * 0.15 + 0.3], [0, 1], clamp);
        return (
          <g key={l.name}>
            <path d={l.d} fill="none" stroke={INK} strokeWidth={10} strokeDasharray={`${2000 * o} 3000`} />
          </g>
        );
      })}
      {[
        [1300, 700],
        [1520, 810],
        [520, 390],
        [620, 680],
      ].map(([x, y], i) => (
        <g key={i} opacity={interpolate(k, [0.6 + i * 0.08, 0.7 + i * 0.08], [0, 1], clamp)}>
          <circle cx={x} cy={y} r={30} fill={GOLD} stroke={INK} strokeWidth={5} />
          <path d={`M ${x - 16} ${y - 8} q 16 30 32 0`} fill="none" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <circle cx={960} cy={540} r={40} fill="#C8553D" stroke={INK} strokeWidth={6} />
      <Label x={960} y={620} size={34}>Lugdunum</Label>
      <Label x={1760} y={960} anchor="end" size={26}>Gier aqueduct: several siphons</Label>
    </Board>
  );
};

/** Lead pipe cross-section: hard water lays a mineral lining. `k` grows the lining. */
export const LeadPipe: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  return (
    <Board title="Lead pipes and hard water" note="schematic cross-section">
      <circle cx={760} cy={560} r={300} fill="#7E7A78" stroke={INK} strokeWidth={10} />
      <circle cx={760} cy={560} r={240} fill="#E9E2D2" />
      <circle cx={760} cy={560} r={240 - 50 * k} fill={WATER} />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + frame / 200;
        return <circle key={i} cx={760 + Math.cos(a) * (230 - 25 * k)} cy={560 + Math.sin(a) * (230 - 25 * k)} r={8} fill="#F6F0E2" stroke="#BDB39C" strokeWidth={2} opacity={k} />;
      })}
      <g>
        <line x1={1050} y1={420} x2={1250} y2={360} stroke={LINE} strokeWidth={4} />
        <Label x={1270} y={370} anchor="start" size={30}>lead</Label>
        <line x1={980} y1={560} x2={1250} y2={560} stroke={LINE} strokeWidth={4} opacity={k} />
        <Label x={1270} y={570} anchor="start" size={30} o={k}>mineral crust</Label>
        <line x1={860} y1={700} x2={1250} y2={760} stroke={LINE} strokeWidth={4} />
        <Label x={1270} y={770} anchor="start" size={30}>water, always flowing</Label>
      </g>
    </Board>
  );
};
