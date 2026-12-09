import React from "react";
import { useCurrentFrame } from "remotion";

/* Roman-world set pieces. All flat 2D, drawn in 1920×1080 space. */

const INK = "#2A1C14";
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type SkyName = "golden" | "dusk" | "day" | "night" | "lab";
const SKIES: Record<SkyName, [string, string, string]> = {
  golden: ["#6FA3C7", "#F7C98B", "#FBE2B4"],
  dusk: ["#4B3B78", "#D9707A", "#FFB77A"],
  day: ["#5E9BD0", "#A9CDE6", "#E6EEF0"],
  night: ["#0E1530", "#243A66", "#3E5A86"],
  lab: ["#C9D6E2", "#DCE5EC", "#E8EEF2"],
};

export const Sky: React.FC<{ kind?: SkyName; sunX?: number; sunY?: number; sun?: boolean; clouds?: boolean; horizon?: number }> = ({
  kind = "golden",
  sunX = 1420,
  sunY = 330,
  sun = true,
  clouds = true,
  horizon = 700,
}) => {
  const frame = useCurrentFrame();
  const [a, b, c] = SKIES[kind];
  const night = kind === "night";
  return (
    <div style={{ position: "absolute", inset: -100 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${a} 0%, ${b} ${((horizon + 100) / 1280) * 80}%, ${c} 100%)` }} />
      {night
        ? Array.from({ length: 70 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: rnd(i) * 2100,
                top: rnd(i, 2) * 600,
                width: 3,
                height: 3,
                borderRadius: 9,
                background: "#FFF",
                opacity: 0.4 + 0.5 * Math.abs(Math.sin(frame / 20 + i)),
              }}
            />
          ))
        : null}
      {sun ? (
        <div
          style={{
            position: "absolute",
            left: sunX + 100 - 90,
            top: sunY + 100 - 90,
            width: 180,
            height: 180,
            borderRadius: 999,
            background: night ? "#F4F1E6" : kind === "dusk" ? "#FFE1A8" : "#FFF4D6",
            boxShadow: night ? "0 0 60px 20px rgba(220,230,255,0.35)" : "0 0 120px 70px rgba(255,214,150,0.65), 0 0 300px 160px rgba(255,190,120,0.3)",
          }}
        />
      ) : null}
      {clouds
        ? [0, 1, 2, 3].map((i) => {
            const cx = ((rnd(i, 4) * 2400 + frame * (0.25 + i * 0.08)) % 2600) - 300;
            const cy = 120 + i * 70 + rnd(i, 6) * 60;
            const col = kind === "dusk" ? "#F6B39A" : night ? "#2C4170" : "#FFF3DE";
            return (
              <svg key={i} width={420} height={120} viewBox="0 0 420 120" style={{ position: "absolute", left: cx, top: cy, opacity: 0.75 }}>
                <ellipse cx={210} cy={80} rx={200} ry={30} fill={col} />
                <ellipse cx={150} cy={60} rx={90} ry={40} fill={col} />
                <ellipse cx={250} cy={50} rx={100} ry={48} fill={col} />
              </svg>
            );
          })
        : null}
    </div>
  );
};

/** Distant hills with Vesuvius. */
export const Hills: React.FC<{ y: number; color?: string; vesuvius?: boolean; smoke?: boolean }> = ({ y, color = "#B9A2A0", vesuvius = true }) => (
  <svg width={2400} height={500} style={{ position: "absolute", left: -240, top: y - 300 }} viewBox="0 0 2400 500">
    <path d="M 0 300 Q 200 230 420 270 T 860 250 T 1300 280 T 1800 240 T 2400 280 L 2400 500 L 0 500 Z" fill={color} opacity={0.8} />
    {vesuvius ? (
      <>
        <path d="M 1380 300 L 1640 80 Q 1700 60 1760 80 L 2040 300 Z" fill={color} />
        <path d="M 1640 80 Q 1700 60 1760 80 L 1740 100 Q 1700 88 1660 100 Z" fill="#000" opacity={0.12} />
      </>
    ) : null}
  </svg>
);

/** Animated sea with glitter and wave lines. `top` is the horizon line. */
export const Sea: React.FC<{ top: number; deep?: string; light?: string; glitterX?: number }> = ({ top, deep = "#1F5D74", light = "#6FB0C2", glitterX = 1420 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: -200, right: -200, top, bottom: -200, background: `linear-gradient(180deg, ${light} 0%, ${deep} 70%)` }}>
      <svg width={2400} height={900} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const yy = 10 + Math.pow(rnd(i, 3), 1.6) * 500;
          const w = 30 + yy * 0.25;
          const xx = ((rnd(i) * 2400 + frame * (0.4 + yy / 400)) % 2500) - 50;
          return <path key={i} d={`M ${xx} ${yy} q ${w / 2} ${-w * 0.12} ${w} 0`} stroke="#E9F6F8" strokeWidth={2 + yy / 160} fill="none" opacity={0.35 + 0.3 * Math.sin(frame / 15 + i)} />;
        })}
        {Array.from({ length: 22 }).map((_, i) => {
          const yy = 6 + rnd(i, 9) * 140;
          const xx = glitterX + 200 + (rnd(i, 7) - 0.5) * (80 + yy * 1.4);
          return <rect key={`g${i}`} x={xx} y={yy} width={10 + rnd(i, 2) * 26} height={3} fill="#FFF2C8" opacity={Math.max(0, Math.sin(frame / 6 + i * 1.7)) * 0.8} />;
        })}
      </svg>
    </div>
  );
};

/** Roman marine concrete pier (pila) with arches, aggregate texture, waves and spray. */
export const HarbourPier: React.FC<{ x: number; y: number; w?: number; h?: number; age?: number; spray?: boolean; modern?: boolean; crack?: number }> = ({
  x,
  y,
  w = 900,
  h = 260,
  age = 0.5,
  spray = true,
  modern = false,
  crack = 0,
}) => {
  const frame = useCurrentFrame();
  const body = modern ? "#B7B9B6" : "#9C8F7E";
  const top = modern ? "#CFD1CE" : "#B3A592";
  const wave = (frame % 90) / 90;
  return (
    <div style={{ position: "absolute", left: x, top: y - h, width: w, height: h + 140 }}>
      <svg width={w} height={h + 140} style={{ overflow: "visible" }}>
        <rect x={0} y={20} width={w} height={h + 120} fill={body} stroke={INK} strokeWidth={4} />
        <rect x={0} y={0} width={w} height={26} fill={top} stroke={INK} strokeWidth={4} />
        {!modern
          ? Array.from({ length: Math.floor(w / 260) }).map((_, i) => (
              <path key={i} d={`M ${70 + i * 260} ${h + 140} L ${70 + i * 260} ${h - 40} A 70 70 0 0 1 ${210 + i * 260} ${h - 40} L ${210 + i * 260} ${h + 140} Z`} fill="#1E4E60" stroke={INK} strokeWidth={4} />
            ))
          : null}
        {/* aggregate texture */}
        {Array.from({ length: Math.floor(w / 9) }).map((_, i) => (
          <ellipse key={i} cx={rnd(i) * w} cy={40 + rnd(i, 2) * h} rx={3 + rnd(i, 3) * 7} ry={2 + rnd(i, 4) * 5} fill={modern ? "#9EA09D" : rnd(i, 5) > 0.85 ? "#ECE6D8" : "#7C6F60"} opacity={0.7} />
        ))}
        {/* weathering streaks */}
        {!modern
          ? Array.from({ length: 10 }).map((_, i) => <rect key={`s${i}`} x={rnd(i, 8) * w} y={30} width={6} height={60 + rnd(i, 9) * 120 * age} fill="#4F4A3E" opacity={0.18} />)
          : null}
        {/* barnacle/algae band */}
        <rect x={0} y={h - 10} width={w} height={40} fill={modern ? "#7C8A6E" : "#4E6A48"} opacity={0.5} />
        {crack > 0 ? (
          <path
            d={`M ${w * 0.62} 20 L ${w * 0.6} ${40 + 40 * crack} L ${w * 0.66} ${60 + 80 * crack} L ${w * 0.63} ${80 + 160 * crack}`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      {spray
        ? Array.from({ length: 14 }).map((_, i) => {
            const k = (wave + i / 14) % 1;
            const px = (i / 14) * w + Math.sin(i) * 20;
            const py = h - k * 120 * (0.6 + rnd(i) * 0.6) + k * k * 160;
            return <div key={i} style={{ position: "absolute", left: px, top: py, width: 14 + rnd(i, 2) * 16, height: 14 + rnd(i, 2) * 16, borderRadius: 99, background: "#F4FBFC", opacity: (1 - k) * 0.85 }} />;
          })
        : null}
      <svg width={w + 200} height={80} style={{ position: "absolute", left: -100, top: h - 30 }}>
        <path d={`M 0 40 ${Array.from({ length: 12 }).map((_, i) => `Q ${i * 100 + 50} ${20 + Math.sin(frame / 8 + i) * 12} ${(i + 1) * 100} 40`).join(" ")} L ${w + 200} 80 L 0 80 Z`} fill="#E4F3F5" opacity={0.9} />
      </svg>
    </div>
  );
};

/** Roman merchant ship: curved hull, swan-neck stern, square sail. */
export const RomanShip: React.FC<{ x: number; y: number; w?: number; sail?: string }> = ({ x, y, w = 360, sail = "#EFE2C4" }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 18) * 5;
  const s = w / 360;
  return (
    <svg width={w} height={w * 0.9} viewBox="0 0 360 324" style={{ position: "absolute", left: x, top: y - w * 0.75 + bob, rotate: `${Math.sin(frame / 22) * 1.5}deg` }}>
      <path d="M 20 240 Q 180 300 340 240 L 320 268 Q 180 320 40 268 Z" fill="#6E4527" stroke={INK} strokeWidth={4 / s} />
      <path d="M 20 240 Q 10 190 40 170 Q 52 180 44 196" fill="none" stroke="#6E4527" strokeWidth={12} strokeLinecap="round" />
      <path d="M 20 240 Q 10 190 40 170" fill="none" stroke={INK} strokeWidth={3} />
      <line x1={180} y1={250} x2={180} y2={40} stroke="#5A3A22" strokeWidth={8} />
      <line x1={90} y1={70} x2={270} y2={70} stroke="#5A3A22" strokeWidth={6} />
      <path d={`M 94 72 L 266 72 Q ${276 + Math.sin(frame / 12) * 6} 150 262 224 L 98 224 Q ${86 + Math.sin(frame / 12) * 6} 150 94 72 Z`} fill={sail} stroke={INK} strokeWidth={3} />
      <line x1={94} y1={130} x2={266} y2={130} stroke="#C9B48D" strokeWidth={3} />
      <line x1={180} y1={72} x2={180} y2={224} stroke="#C9B48D" strokeWidth={3} />
      <path d="M 310 250 L 352 232" stroke="#5A3A22" strokeWidth={6} />
    </svg>
  );
};

/** Roman lighthouse (pharos) with a flickering fire. */
export const Lighthouse: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 420 }) => {
  const frame = useCurrentFrame();
  const f = 0.8 + 0.2 * Math.sin(frame / 3) * Math.sin(frame / 5);
  return (
    <svg width={h * 0.5} height={h} viewBox="0 0 200 420" style={{ position: "absolute", left: x - h * 0.25, top: y - h }}>
      <rect x={30} y={250} width={140} height={170} fill="#C8B79C" stroke={INK} strokeWidth={4} />
      <rect x={50} y={140} width={100} height={110} fill="#BFAE92" stroke={INK} strokeWidth={4} />
      <rect x={68} y={70} width={64} height={70} fill="#B5A487" stroke={INK} strokeWidth={4} />
      {[290, 340, 180, 100].map((yy, i) => (
        <rect key={i} x={92} y={yy} width={16} height={24} fill="#3A2A1E" />
      ))}
      <ellipse cx={100} cy={52} rx={30 * f} ry={34 * f} fill="#FFB34A" opacity={0.9} />
      <ellipse cx={100} cy={58} rx={16 * f} ry={20 * f} fill="#FFF0B0" />
      <circle cx={100} cy={52} r={80} fill="#FFC870" opacity={0.18 * f} />
    </svg>
  );
};

/** Italian stone pine (umbrella pine) — the signature Roman tree. */
export const StonePine: React.FC<{ x: number; y: number; h?: number; color?: string; sway?: number }> = ({ x, y, h = 300, color = "#4E6B3A" }) => {
  const frame = useCurrentFrame();
  const sw = Math.sin(frame / 40 + x) * 2;
  return (
    <svg width={h * 1.2} height={h} viewBox="0 0 240 200" style={{ position: "absolute", left: x - h * 0.6, top: y - h, overflow: "visible" }}>
      <path d="M 118 200 Q 112 140 126 80" stroke="#6B4A2E" strokeWidth={10} fill="none" />
      <path d="M 122 120 Q 150 100 170 76" stroke="#6B4A2E" strokeWidth={6} fill="none" />
      <g transform={`rotate(${sw} 120 70)`}>
        <ellipse cx={120} cy={62} rx={112} ry={34} fill={color} />
        <ellipse cx={90} cy={50} rx={60} ry={24} fill={color} />
        <ellipse cx={150} cy={46} rx={64} ry={26} fill={color} />
        <ellipse cx={130} cy={38} rx={50} ry={18} fill="#FFFFFF" opacity={0.12} />
        <ellipse cx={120} cy={76} rx={100} ry={14} fill="#000" opacity={0.15} />
      </g>
    </svg>
  );
};

export const Cypress: React.FC<{ x: number; y: number; h?: number; color?: string }> = ({ x, y, h = 260, color = "#3E5A34" }) => (
  <svg width={h * 0.28} height={h} viewBox="0 0 56 200" style={{ position: "absolute", left: x - h * 0.14, top: y - h }}>
    <path d="M 28 0 Q 52 60 48 150 Q 40 196 28 200 Q 16 196 8 150 Q 4 60 28 0 Z" fill={color} />
    <path d="M 28 0 Q 52 60 48 150 Q 40 196 28 200 Z" fill="#000" opacity={0.15} />
  </svg>
);

/** Temple front with columns and pediment. */
export const Temple: React.FC<{ x: number; y: number; w?: number; color?: string; shade?: string }> = ({ x, y, w = 360, color = "#E9DCC2", shade = "#C9B898" }) => {
  const h = w * 0.85;
  const cols = 6;
  return (
    <svg width={w} height={h} viewBox="0 0 360 306" style={{ position: "absolute", left: x, top: y - h }}>
      <polygon points="10,90 180,20 350,90" fill={color} stroke={INK} strokeWidth={4} />
      <polygon points="40,84 180,32 320,84" fill={shade} />
      <rect x={10} y={90} width={340} height={22} fill={color} stroke={INK} strokeWidth={4} />
      {Array.from({ length: cols }).map((_, i) => (
        <g key={i}>
          <rect x={26 + i * 56} y={112} width={26} height={150} fill={color} stroke={INK} strokeWidth={3} />
          <line x1={34 + i * 56} y1={116} x2={34 + i * 56} y2={258} stroke={shade} strokeWidth={3} />
        </g>
      ))}
      <rect x={0} y={262} width={360} height={16} fill={shade} stroke={INK} strokeWidth={4} />
      <rect x={-10} y={278} width={380} height={28} fill={color} stroke={INK} strokeWidth={4} />
    </svg>
  );
};

/** Roman apartment block (insula) with terracotta roof. */
export const Insula: React.FC<{ x: number; y: number; w?: number; floors?: number; color?: string; seed?: number }> = ({ x, y, w = 260, floors = 3, color = "#D9A877", seed = 1 }) => {
  const fh = 70;
  const h = floors * fh + 40;
  const win = Math.floor(w / 60);
  return (
    <svg width={w + 20} height={h} viewBox={`-10 0 ${w + 20} ${h}`} style={{ position: "absolute", left: x - 10, top: y - h }}>
      <rect x={0} y={34} width={w} height={h - 34} fill={color} stroke={INK} strokeWidth={4} />
      <polygon points={`-10,40 ${w / 2},4 ${w + 10},40`} fill="#B5532E" stroke={INK} strokeWidth={4} />
      {Array.from({ length: floors }).map((_, f) =>
        Array.from({ length: win }).map((_, i) => (
          <rect key={`${f}-${i}`} x={20 + i * 60} y={56 + f * fh} width={26} height={36} fill={rnd(f * 9 + i, seed) > 0.75 ? "#F5C46A" : "#4A3326"} stroke={INK} strokeWidth={2} />
        )),
      )}
      <rect x={0} y={h - 70} width={w} height={70} fill="#000" opacity={0.08} />
    </svg>
  );
};

/** Pantheon exterior: portico with columns + rotunda + dome with oculus rim. */
export const PantheonFront: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 760 }) => {
  const h = w * 0.72;
  return (
    <svg width={w} height={h} viewBox="0 0 760 547" style={{ position: "absolute", left: x, top: y - h }}>
      {/* rotunda + dome */}
      <rect x={150} y={230} width={460} height={260} fill="#C9B391" stroke={INK} strokeWidth={4} />
      <path d="M 140 236 A 240 200 0 0 1 620 236 Z" fill="#B8A383" stroke={INK} strokeWidth={4} />
      <path d="M 380 36 A 240 200 0 0 1 620 236 L 380 236 Z" fill="#000" opacity={0.1} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${168 + i * 24} ${200 - i * 40} Q 380 ${150 - i * 48} ${592 - i * 24} ${200 - i * 40}`} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
      ))}
      <rect x={350} y={30} width={60} height={14} rx={5} fill="#8A7A60" stroke={INK} strokeWidth={3} />
      {/* portico */}
      <polygon points="60,196 380,110 700,196" fill="#E3D3B4" stroke={INK} strokeWidth={4} />
      <polygon points="100,190 380,124 660,190" fill="#CDBB98" />
      <rect x={60} y={196} width={640} height={36} fill="#E3D3B4" stroke={INK} strokeWidth={4} />
      <text x={380} y={222} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={20} fill="#6B5A40" letterSpacing={4}>
        M·AGRIPPA·L·F·COS·TERTIVM·FECIT
      </text>
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={84 + i * 78} y={232} width={34} height={240} fill="#E9DBBF" stroke={INK} strokeWidth={3} />
          <line x1={94 + i * 78} y1={236} x2={94 + i * 78} y2={468} stroke="#C7B48F" strokeWidth={3} />
          <rect x={78 + i * 78} y={226} width={46} height={10} fill="#E9DBBF" stroke={INK} strokeWidth={2} />
        </g>
      ))}
      <rect x={120} y={260} width={520} height={210} fill="#3A2D22" opacity={0.45} />
      <rect x={40} y={472} width={680} height={22} fill="#D7C6A4" stroke={INK} strokeWidth={4} />
      <rect x={20} y={494} width={720} height={26} fill="#C9B793" stroke={INK} strokeWidth={4} />
    </svg>
  );
};

/** Lime kiln with fire and rising smoke. */
export const Kiln: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 340 }) => {
  const frame = useCurrentFrame();
  const h = w * 0.9;
  return (
    <div style={{ position: "absolute", left: x, top: y - h - 400, width: w, height: h + 400 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const k = ((frame + i * 18) % 216) / 216;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: w / 2 - 40 + Math.sin(k * 6 + i) * 30 + k * 80,
              top: 400 - k * 420,
              width: 60 + k * 140,
              height: 60 + k * 140,
              borderRadius: 999,
              background: "#D8D2CA",
              opacity: (1 - k) * 0.5,
              filter: "blur(6px)",
            }}
          />
        );
      })}
      <svg width={w} height={h} viewBox="0 0 340 306" style={{ position: "absolute", top: 400 }}>
        <path d="M 20 306 L 50 80 Q 170 20 290 80 L 320 306 Z" fill="#A58F74" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 30 }).map((_, i) => (
          <rect key={i} x={50 + (i % 6) * 42 + (Math.floor(i / 6) % 2) * 20} y={100 + Math.floor(i / 6) * 38} width={36} height={30} rx={4} fill="#8F7A60" stroke={INK} strokeOpacity={0.4} strokeWidth={2} />
        ))}
        <path d="M 130 306 L 130 236 Q 170 196 210 236 L 210 306 Z" fill="#2A1A10" stroke={INK} strokeWidth={4} />
        <ellipse cx={170} cy={286} rx={34 + Math.sin(frame / 3) * 4} ry={30 + Math.sin(frame / 4) * 5} fill="#FF8A2A" />
        <ellipse cx={170} cy={292} rx={18} ry={16} fill="#FFE08A" />
        <circle cx={170} cy={280} r={90} fill="#FF9A3A" opacity={0.18} />
      </svg>
    </div>
  );
};

/** Roman aqueduct arcade. `draw` 0..1 builds it left→right; water flows on top. */
export const Aqueduct: React.FC<{ x: number; y: number; w?: number; h?: number; draw?: number; color?: string; water?: boolean }> = ({
  x,
  y,
  w = 1600,
  h = 420,
  draw = 1,
  color = "#C9A77E",
  water = true,
}) => {
  const frame = useCurrentFrame();
  const n = 9;
  const aw = w / n;
  return (
    <svg width={w} height={h + 20} style={{ position: "absolute", left: x, top: y - h }}>
      <defs>
        <clipPath id={`aq-${x}-${y}`}>
          <rect x={0} y={0} width={w * draw} height={h + 20} />
        </clipPath>
      </defs>
      <g clipPath={`url(#aq-${x}-${y})`}>
        <rect x={0} y={0} width={w} height={40} fill={color} stroke={INK} strokeWidth={4} />
        {water ? <rect x={0} y={6} width={w} height={10} fill="#6FB0C8" opacity={0.9} /> : null}
        {water
          ? Array.from({ length: 20 }).map((_, i) => <rect key={i} x={(i * 90 + frame * 4) % w} y={8} width={26} height={4} fill="#E4F6FA" />)
          : null}
        {Array.from({ length: n }).map((_, i) => (
          <path
            key={i}
            d={`M ${i * aw} 40 L ${(i + 1) * aw} 40 L ${(i + 1) * aw} ${h} L ${(i + 1) * aw - aw * 0.18} ${h} L ${(i + 1) * aw - aw * 0.18} ${h * 0.42} A ${aw * 0.32} ${aw * 0.32} 0 0 0 ${i * aw + aw * 0.18} ${h * 0.42} L ${i * aw + aw * 0.18} ${h} L ${i * aw} ${h} Z`}
            fill={color}
            stroke={INK}
            strokeWidth={4}
          />
        ))}
        {Array.from({ length: n }).map((_, i) => (
          <rect key={`sh${i}`} x={(i + 1) * aw - aw * 0.18} y={h * 0.3} width={aw * 0.18} height={h * 0.7} fill="#000" opacity={0.12} />
        ))}
      </g>
    </svg>
  );
};

/** Wooden formwork frame standing in the sea (for marine concrete). */
export const Formwork: React.FC<{ x: number; y: number; w?: number; h?: number; fill?: number }> = ({ x, y, w = 520, h = 260, fill = 0 }) => (
  <svg width={w} height={h + 40} style={{ position: "absolute", left: x, top: y - h }}>
    <rect x={10} y={h * (1 - fill) + 10} width={w - 20} height={h * fill} fill="#8E8170" />
    {Array.from({ length: Math.floor(fill * 50) }).map((_, i) => (
      <ellipse key={i} cx={20 + rnd(i) * (w - 40)} cy={h - rnd(i, 2) * h * fill + 6} rx={6 + rnd(i, 3) * 6} ry={4 + rnd(i, 4) * 4} fill={rnd(i, 5) > 0.8 ? "#EDE7DA" : "#5E5446"} />
    ))}
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={i * ((w - 20) / 7)} y={0} width={20} height={h + 40} fill="#7A5230" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={0} y={20} width={w} height={14} fill="#8A6038" stroke={INK} strokeWidth={3} />
    <rect x={0} y={h - 40} width={w} height={14} fill="#8A6038" stroke={INK} strokeWidth={3} />
  </svg>
);

/** Basalt paving stones (Roman road / piazza). */
export const Paving: React.FC<{ top: number; color?: string }> = ({ top, color = "#6E6A62" }) => (
  <div style={{ position: "absolute", left: -300, right: -300, top, bottom: -300, background: color }}>
    <svg width={2600} height={500}>
      {Array.from({ length: 90 }).map((_, i) => {
        const row = Math.floor(i / 18);
        const cx = (i % 18) * 150 + (row % 2) * 75 + rnd(i) * 20;
        const cy = 20 + row * (40 + row * 12);
        const r = 30 + row * 10;
        return <path key={i} d={`M ${cx - r} ${cy} L ${cx - r * 0.4} ${cy - r * 0.35} L ${cx + r * 0.5} ${cy - r * 0.3} L ${cx + r} ${cy + 4} L ${cx + r * 0.3} ${cy + r * 0.4} L ${cx - r * 0.6} ${cy + r * 0.3} Z`} fill={rnd(i, 3) > 0.5 ? "#7C776E" : "#635F58"} stroke="#4A4640" strokeWidth={3} />;
      })}
    </svg>
  </div>
);

/** Dirt worksite ground with stones. */
export const Dirt: React.FC<{ top: number; color?: string }> = ({ top, color = "#B7946A" }) => (
  <div style={{ position: "absolute", left: -300, right: -300, top, bottom: -300, background: `linear-gradient(180deg, ${color}, #8E6D4A)`, borderTop: `5px solid #8E6D4A` }}>
    <svg width={2600} height={500}>
      {Array.from({ length: 50 }).map((_, i) => (
        <ellipse key={i} cx={rnd(i) * 2600} cy={20 + rnd(i, 2) * 400} rx={6 + rnd(i, 3) * 16} ry={4 + rnd(i, 4) * 8} fill={rnd(i, 5) > 0.5 ? "#8A6B48" : "#A3825C"} />
      ))}
    </svg>
  </div>
);

/** Foreground framing leaves / column edge to add depth (usually on a blurred layer). */
export const ForegroundFoliage: React.FC<{ side?: "left" | "right"; color?: string }> = ({ side = "left", color = "#2F4426" }) => {
  const frame = useCurrentFrame();
  const flip = side === "right";
  return (
    <svg width={700} height={1080} style={{ position: "absolute", top: 0, [side]: -120, transform: flip ? "scaleX(-1)" : undefined } as React.CSSProperties}>
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse
          key={i}
          cx={60 + rnd(i) * 220}
          cy={60 + i * 120 + Math.sin(frame / 30 + i) * 6}
          rx={150 + rnd(i, 2) * 80}
          ry={60 + rnd(i, 3) * 30}
          fill={color}
          transform={`rotate(${-30 + rnd(i, 4) * 60} ${60 + rnd(i) * 220} ${60 + i * 120})`}
        />
      ))}
    </svg>
  );
};
