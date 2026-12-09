import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { ease } from "../lib/anim";
import { GOLD, GLASS } from "./overlays";
import { BAR } from "./look";

const INK = "#2A1C14";
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const cl = (v: number) => Math.max(0, Math.min(1, v));

/** Dark "lab" backdrop with a soft spotlight, used behind diagrams. */
export const LabBackdrop: React.FC<{ tint?: string }> = ({ tint = "#1B2A3A" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${tint} 0%, #0B1018 75%)` }}>
    <svg width={1920} height={1080} style={{ opacity: 0.08 }}>
      {Array.from({ length: 40 }).map((_, i) => (
        <line key={i} x1={i * 50} y1={0} x2={i * 50} y2={1080} stroke="#9FC4E8" strokeWidth={1} />
      ))}
      {Array.from({ length: 22 }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 50} x2={1920} y2={i * 50} stroke="#9FC4E8" strokeWidth={1} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** Circular microscope view with reticle; children are drawn in a 700×700 box. */
export const Microscope: React.FC<{ x?: number; y?: number; size?: number; label?: string; children: React.ReactNode }> = ({ x = 960, y = 500, size = 700, label = "Schematic · not to scale", children }) => {
  const frame = useCurrentFrame();
  const o = ease(frame, 0, 18);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, scale: String(0.92 + 0.08 * o) }}>
      <div style={{ position: "absolute", inset: -26, borderRadius: 999, background: "radial-gradient(circle, rgba(140,200,255,0.25), rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 999, overflow: "hidden", background: "#13202C", border: "10px solid #2E3B48", boxShadow: "0 0 0 4px #0A0F14, 0 30px 80px rgba(0,0,0,0.6)" }}>
        <svg width={size} height={size} viewBox="0 0 700 700">
          {children}
          <line x1={350} y1={0} x2={350} y2={700} stroke="#BFE3FF" strokeOpacity={0.12} strokeWidth={2} />
          <line x1={0} y1={350} x2={700} y2={350} stroke="#BFE3FF" strokeOpacity={0.12} strokeWidth={2} />
          <circle cx={350} cy={350} r={340} fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={60} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -52, textAlign: "center", fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, color: "#9FB6C8", letterSpacing: 2 }}>{label.toUpperCase()}</div>
    </div>
  );
};

/** Lime + volcanic ash + water → binding gel. t: 0..1 */
export const AshReaction: React.FC<{ water: number; bind: number }> = ({ water, bind }) => {
  const frame = useCurrentFrame();
  const pts = Array.from({ length: 34 }).map((_, i) => ({
    x: 90 + rnd(i) * 520,
    y: 90 + rnd(i, 2) * 520,
    r: 18 + rnd(i, 3) * 22,
    lime: rnd(i, 4) > 0.62,
  }));
  return (
    <g>
      {water > 0 ? <rect x={0} y={0} width={700} height={700} fill="#2D6E96" opacity={0.45 * water} /> : null}
      {pts.map((p, i) =>
        pts.slice(i + 1).map((q, j) => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d > 120 || p.lime === q.lime) return null;
          return <line key={`${i}-${j}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={GOLD} strokeWidth={18 * bind} strokeLinecap="round" opacity={0.95} />;
        }),
      )}
      {pts.map((p, i) => (
        <path
          key={i}
          d={`M ${p.x - p.r} ${p.y} L ${p.x - p.r * 0.4} ${p.y - p.r * 0.9} L ${p.x + p.r * 0.7} ${p.y - p.r * 0.6} L ${p.x + p.r} ${p.y + p.r * 0.2} L ${p.x + p.r * 0.2} ${p.y + p.r} L ${p.x - p.r * 0.8} ${p.y + p.r * 0.6} Z`}
          fill={p.lime ? "#EEF0F2" : "#6E6A66"}
          stroke="#0B0F14"
          strokeWidth={2}
          transform={`rotate(${rnd(i, 5) * 90 + Math.sin(frame / 30 + i) * 2 * (1 - bind)} ${p.x} ${p.y})`}
        />
      ))}
      {water > 0
        ? Array.from({ length: 24 }).map((_, i) => {
            const k = ((frame * 1.5 + i * 29) % 700) / 700;
            return <circle key={`w${i}`} cx={700 - k * 700} cy={60 + rnd(i, 8) * 580} r={5} fill="#9ED8F5" opacity={water * (1 - bind) * 0.9} />;
          })
        : null}
    </g>
  );
};

/** Seawater soaking through pores: ash grains shrink, crystals grow. */
export const SeaCrystals: React.FC<{ flow: number; dissolve: number; grow: number }> = ({ flow, dissolve, grow }) => {
  const frame = useCurrentFrame();
  const pores = Array.from({ length: 9 }).map((_, i) => ({ x: 110 + (i % 3) * 230 + rnd(i) * 40, y: 120 + Math.floor(i / 3) * 220 + rnd(i, 2) * 40 }));
  return (
    <g>
      <rect width={700} height={700} fill="#8A8072" />
      {Array.from({ length: 160 }).map((_, i) => (
        <circle key={i} cx={rnd(i) * 700} cy={rnd(i, 2) * 700} r={2 + rnd(i, 3) * 4} fill="#6E6558" />
      ))}
      {pores.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y} rx={86} ry={70} fill="#2B3540" stroke="#4E4538" strokeWidth={6} />
          <ellipse cx={p.x} cy={p.y} rx={86} ry={70} fill="#2E7DA6" opacity={0.75 * cl(flow * 3 - i * 0.25)} />
          {/* ash grain dissolving */}
          <circle cx={p.x - 30} cy={p.y + 18} r={26 * (1 - dissolve * 0.7)} fill="#6E6A66" stroke="#0B0F14" strokeWidth={2} />
          {/* Al-tobermorite plates */}
          {Array.from({ length: 6 }).map((_, k) => {
            const g = cl(grow * 1.4 - k * 0.1 - (i % 3) * 0.08);
            return (
              <rect
                key={k}
                x={p.x - 4}
                y={p.y - 4}
                width={8}
                height={70 * g}
                rx={3}
                fill="#EADBA8"
                stroke="#8A7440"
                strokeWidth={1.5}
                transform={`rotate(${k * 30 + i * 13} ${p.x} ${p.y}) translate(0 -6)`}
                opacity={g > 0 ? 1 : 0}
              />
            );
          })}
          {/* phillipsite twins */}
          {i % 2 === 0 ? (
            <g opacity={cl(grow * 1.6 - 0.4)} transform={`translate(${p.x + 40} ${p.y - 22}) scale(${cl(grow * 1.6 - 0.4)})`}>
              <rect x={-4} y={-22} width={8} height={44} fill="#CDE9F2" stroke="#4E7C8E" strokeWidth={1.5} />
              <rect x={-22} y={-4} width={44} height={8} fill="#CDE9F2" stroke="#4E7C8E" strokeWidth={1.5} />
            </g>
          ) : null}
        </g>
      ))}
      {Array.from({ length: 30 }).map((_, i) => {
        const k = ((frame * 2 + i * 31) % 760) / 760;
        return <circle key={`f${i}`} cx={720 - k * 760} cy={40 + rnd(i, 7) * 620 + Math.sin(k * 10 + i) * 10} r={5} fill="#9ED8F5" opacity={flow * 0.8} />;
      })}
    </g>
  );
};

/** Cut-away of steel-reinforced concrete: crack → water → rust swells → spalling. */
export const RebarRust: React.FC<{ crack: number; water: number; rust: number; split: number; x?: number; y?: number }> = ({ crack, water, rust, split, x = 960, y = 470 }) => {
  const frame = useCurrentFrame();
  const W = 1100;
  const H = 520;
  const bars = [260, 550, 840];
  return (
    <svg width={W} height={H + 40} style={{ position: "absolute", left: x - W / 2, top: y - H / 2, overflow: "visible" }}>
      <rect x={0} y={0} width={W} height={H} rx={8} fill="#B9BBB7" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 140 }).map((_, i) => (
        <ellipse key={i} cx={rnd(i) * W} cy={rnd(i, 2) * H} rx={4 + rnd(i, 3) * 9} ry={3 + rnd(i, 4) * 6} fill="#9C9E9A" />
      ))}
      {/* crack from the top surface down to the middle bar */}
      <path
        d={`M 560 0 L 540 ${60 * crack} L 575 ${130 * crack} L 548 ${200 * crack} L 552 ${300 * crack}`}
        stroke={INK}
        strokeWidth={6}
        fill="none"
        strokeLinejoin="round"
      />
      {water > 0
        ? Array.from({ length: 8 }).map((_, i) => {
            const k = ((frame + i * 12) % 60) / 60;
            return <circle key={i} cx={552 + Math.sin(k * 8) * 8} cy={k * 300} r={7} fill="#3E8FC7" opacity={water * (1 - k * 0.5)} />;
          })
        : null}
      {bars.map((bx, i) => {
        const r0 = 46;
        const rr = r0 + (i === 1 ? 34 * rust : 6 * rust);
        return (
          <g key={bx}>
            {i === 1 && rust > 0 ? <circle cx={bx} cy={300} r={rr} fill="#B5541E" opacity={0.95} /> : null}
            {i === 1 && rust > 0
              ? Array.from({ length: 6 }).map((_, k) => {
                  const a = (k / 6) * Math.PI * 2 + 0.3;
                  const L = 60 + 170 * split;
                  return <line key={k} x1={bx + Math.cos(a) * rr} y1={300 + Math.sin(a) * rr} x2={bx + Math.cos(a) * (rr + L * cl(rust * 1.3 - 0.2))} y2={300 + Math.sin(a) * (rr + L * cl(rust * 1.3 - 0.2))} stroke={INK} strokeWidth={5} />;
                })
              : null}
            <circle cx={bx} cy={300} r={r0} fill="#5A5F66" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 8 }).map((_, k) => (
              <line key={k} x1={bx + Math.cos((k / 8) * 6.28) * 32} y1={300 + Math.sin((k / 8) * 6.28) * 32} x2={bx + Math.cos((k / 8) * 6.28) * 44} y2={300 + Math.sin((k / 8) * 6.28) * 44} stroke="#3E4248" strokeWidth={4} />
            ))}
          </g>
        );
      })}
      {/* spalled chunk */}
      {split > 0 ? (
        <path d={`M 470 ${H} L 500 ${H - 120 * split} L 620 ${H - 140 * split} L 650 ${H}`} fill="#B9BBB7" stroke={INK} strokeWidth={4} transform={`translate(${30 * split} ${60 * split}) rotate(${12 * split} 560 ${H})`} />
      ) : null}
    </svg>
  );
};

/**
 * The hero: a lime clast stops a crack. crack → water → dissolve → calcite fills → sealed.
 * Drawn in a 1200×560 block.
 */
export const CrackHeal: React.FC<{ crack: number; water: number; dissolve: number; fill: number; x?: number; y?: number }> = ({ crack, water, dissolve, fill, x = 960, y = 470 }) => {
  const frame = useCurrentFrame();
  const W = 1200;
  const H = 560;
  const path = "M 0 260 L 140 230 L 260 290 L 380 250 L 500 300 L 600 270 L 700 310 L 820 260 L 940 300 L 1060 270 L 1200 290";
  const clast = { x: 600, y: 280, r: 90 };
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: x - W / 2, top: y - H / 2, overflow: "visible" }}>
      <defs>
        <clipPath id="crack-reveal">
          <rect x={0} y={0} width={W * crack} height={H} />
        </clipPath>
        <clipPath id="fill-reveal">
          <rect x={0} y={0} width={W * fill} height={H} />
        </clipPath>
        <radialGradient id="seal-glow">
          <stop offset="0" stopColor="#FFF4C8" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFF4C8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} rx={14} fill="#A59A88" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 160 }).map((_, i) => (
        <ellipse key={i} cx={rnd(i) * W} cy={rnd(i, 2) * H} rx={5 + rnd(i, 3) * 12} ry={4 + rnd(i, 4) * 8} fill={rnd(i, 6) > 0.5 ? "#8A7F6E" : "#6E6658"} />
      ))}
      {[{ x: 220, y: 120, r: 40 }, { x: 980, y: 440, r: 46 }, clast].map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r * (i === 2 ? 1 - 0.35 * dissolve : 1)} fill="#F3F1EA" stroke="#C9C3B5" strokeWidth={4} />
      ))}
      <g clipPath="url(#crack-reveal)">
        <path d={path} stroke="#1A120C" strokeWidth={18} fill="none" strokeLinejoin="round" />
        <path d={path} stroke="#3E8FC7" strokeWidth={10} fill="none" strokeLinejoin="round" opacity={water} strokeDasharray="30 14" strokeDashoffset={-frame * 3} />
      </g>
      {/* dissolved lime travelling along the crack */}
      {dissolve > 0
        ? Array.from({ length: 22 }).map((_, i) => {
            const k = ((frame * 2 + i * 50) % 1200) / 1200;
            const side = i % 2 ? 1 : -1;
            const px = clast.x + side * k * 600;
            const py = 280 + Math.sin(px / 60) * 22;
            return <circle key={i} cx={px} cy={py} r={6} fill="#FFFFFF" opacity={dissolve * (1 - fill) * (1 - k)} />;
          })
        : null}
      <g clipPath="url(#fill-reveal)">
        <path d={path} stroke="#F2E6C4" strokeWidth={18} fill="none" strokeLinejoin="round" opacity={fill > 0 ? 1 : 0} />
      </g>
      {fill > 0.95 ? <ellipse cx={600} cy={280} rx={700} ry={140} fill="url(#seal-glow)" opacity={0.6 * Math.abs(Math.sin(frame / 10))} /> : null}
    </svg>
  );
};

/** Concrete surface with white lime lumps and a magnifier. */
export const LimeLumps: React.FC<{ zoom: number; tag: number }> = ({ zoom, tag }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect width={1920} height={1080} fill="#9A8F7C" />
        {Array.from({ length: 420 }).map((_, i) => (
          <ellipse key={i} cx={rnd(i) * 1920} cy={rnd(i, 2) * 1080} rx={6 + rnd(i, 3) * 26} ry={5 + rnd(i, 4) * 18} fill={rnd(i, 5) > 0.5 ? "#7D7363" : "#6A604F"} transform={`rotate(${rnd(i, 6) * 180} ${rnd(i) * 1920} ${rnd(i, 2) * 1080})`} />
        ))}
        {Array.from({ length: 26 }).map((_, i) => (
          <ellipse key={`l${i}`} cx={80 + rnd(i, 11) * 1760} cy={120 + rnd(i, 12) * 840} rx={10 + rnd(i, 13) * 14} ry={8 + rnd(i, 14) * 10} fill="#F4F2EC" stroke="#D2CCBE" strokeWidth={2} opacity={0.5 + 0.5 * cl(tag * 3 - (i % 5) * 0.2)} />
        ))}
      </svg>
      {zoom > 0 ? (
        <div style={{ position: "absolute", left: 1180, top: 300, width: 460, height: 460, scale: String(zoom), opacity: zoom }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 999, overflow: "hidden", border: "14px solid #3A2A1E", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <svg width={460} height={460}>
              <rect width={460} height={460} fill="#9A8F7C" />
              {Array.from({ length: 40 }).map((_, i) => (
                <ellipse key={i} cx={rnd(i, 21) * 460} cy={rnd(i, 22) * 460} rx={14 + rnd(i, 23) * 30} ry={10 + rnd(i, 24) * 20} fill={rnd(i, 25) > 0.5 ? "#7D7363" : "#6A604F"} />
              ))}
              <ellipse cx={230} cy={230} rx={110} ry={86} fill="#F6F4EE" stroke="#D2CCBE" strokeWidth={4} />
              <ellipse cx={200} cy={205} rx={40} ry={24} fill="#FFFFFF" />
              <ellipse cx={230} cy={230} rx={110 + Math.sin(frame / 8) * 3} ry={86 + Math.sin(frame / 8) * 3} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="14 10" />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 380, top: 400, width: 46, height: 180, background: "#3A2A1E", rotate: "-40deg", borderRadius: 12 }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Hot mixing pit: quicklime + water → steam and heat. */
export const HotMixPit: React.FC<{ heat: number; x?: number; y?: number }> = ({ heat, x = 960, y = 760 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x - 360, top: y - 520, width: 720, height: 620 }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const k = ((frame * 1.3 + i * 17) % 120) / 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 120 + rnd(i) * 480 + Math.sin(k * 6 + i) * 30,
              top: 440 - k * 440,
              width: 60 + k * 120,
              height: 60 + k * 120,
              borderRadius: 999,
              background: "#F4F1EC",
              opacity: heat * (1 - k) * 0.55,
              filter: "blur(8px)",
            }}
          />
        );
      })}
      <svg width={720} height={620} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={360} cy={520} rx={330} ry={80} fill="#5E4630" stroke={INK} strokeWidth={5} />
        <ellipse cx={360} cy={512} rx={300} ry={62} fill={`rgb(${235},${Math.round(232 - heat * 60)},${Math.round(226 - heat * 120)})`} />
        {Array.from({ length: 18 }).map((_, i) => (
          <ellipse key={i} cx={110 + rnd(i) * 500} cy={490 + rnd(i, 2) * 40} rx={18 + rnd(i, 3) * 16} ry={8 + rnd(i, 4) * 6} fill="#FFFFFF" opacity={0.9} />
        ))}
        <ellipse cx={360} cy={512} rx={300} ry={62} fill="#FF7A2A" opacity={heat * 0.25 * (0.8 + 0.2 * Math.sin(frame / 4))} />
      </svg>
    </div>
  );
};

/** Vertical thermometer. */
export const Thermometer: React.FC<{ level: number; x: number; y: number; label?: string }> = ({ level, x, y, label }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    <svg width={90} height={360}>
      <rect x={30} y={10} width={30} height={290} rx={15} fill="#F4F1EC" stroke={INK} strokeWidth={4} />
      <rect x={38} y={300 - 280 * level} width={14} height={280 * level} fill="#E2462C" />
      <circle cx={45} cy={320} r={30} fill="#E2462C" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={60} y1={40 + i * 55} x2={72} y2={40 + i * 55} stroke={INK} strokeWidth={3} />
      ))}
    </svg>
    {label ? <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 26, color: "#FFF7E8", textAlign: "center", width: 90, marginTop: 4, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>{label}</div> : null}
  </div>
);

/** Arch / dome compression vs a beam in tension. */
export const ForceDiagram: React.FC<{ show: number; arrows: number }> = ({ show, arrows }) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
  return (
    <svg width={1500} height={640} style={{ position: "absolute", left: 210, top: 180 }}>
      <g opacity={show}>
        <path d="M 60 600 L 60 330 A 260 260 0 0 1 580 330 L 580 600 L 480 600 L 480 330 A 160 160 0 0 0 160 330 L 160 600 Z" fill="#C9A77E" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }).map((_, i) => {
          const a = Math.PI + (i / 8) * Math.PI;
          return <line key={i} x1={320 + Math.cos(a) * 160} y1={330 + Math.sin(a) * 160} x2={320 + Math.cos(a) * 260} y2={330 + Math.sin(a) * 260} stroke={INK} strokeWidth={3} />;
        })}
        {arrows > 0
          ? Array.from({ length: 7 }).map((_, i) => {
              const a = Math.PI + ((i + 0.5) / 7) * Math.PI;
              const r = 210;
              const cx = 320 + Math.cos(a) * r;
              const cy = 330 + Math.sin(a) * r;
              const tx = -Math.sin(a);
              const ty = Math.cos(a);
              const L = 34 * arrows;
              return (
                <g key={i} opacity={arrows}>
                  <line x1={cx - tx * L} y1={cy - ty * L} x2={cx + tx * L} y2={cy + ty * L} stroke="#5BC0EB" strokeWidth={8} />
                  <polygon points={`${cx + tx * (L + 14)},${cy + ty * (L + 14)} ${cx + tx * L - ty * 10},${cy + ty * L + tx * 10} ${cx + tx * L + ty * 10},${cy + ty * L - tx * 10}`} fill="#5BC0EB" />
                  <polygon points={`${cx - tx * (L + 14)},${cy - ty * (L + 14)} ${cx - tx * L - ty * 10},${cy - ty * L + tx * 10} ${cx - tx * L + ty * 10},${cy - ty * L - tx * 10}`} fill="#5BC0EB" />
                </g>
              );
            })
          : null}
        <text x={320} y={60} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={40} fill="#5BC0EB" opacity={arrows}>
          SQUEEZED (compression)
        </text>
      </g>
      <g opacity={show} transform="translate(780 0)">
        <rect x={40} y={300} width={600} height={90} fill="#B9BBB7" stroke={INK} strokeWidth={5} transform={`rotate(${3 * arrows} 340 345)`} />
        <line x1={50} y1={372} x2={630} y2={372} stroke="#5A5F66" strokeWidth={10} strokeDasharray="1 0" />
        <rect x={30} y={390} width={40} height={210} fill="#8E8A84" stroke={INK} strokeWidth={4} />
        <rect x={610} y={390} width={40} height={210} fill="#8E8A84" stroke={INK} strokeWidth={4} />
        {arrows > 0 ? (
          <g opacity={arrows}>
            <line x1={340} y1={420} x2={130 - 30 * pulse} y2={420} stroke="#FF6B5A" strokeWidth={8} />
            <line x1={340} y1={420} x2={550 + 30 * pulse} y2={420} stroke="#FF6B5A" strokeWidth={8} />
            <polygon points={`${110 - 30 * pulse},420 ${134 - 30 * pulse},406 ${134 - 30 * pulse},434`} fill="#FF6B5A" />
            <polygon points={`${570 + 30 * pulse},420 ${546 + 30 * pulse},406 ${546 + 30 * pulse},434`} fill="#FF6B5A" />
          </g>
        ) : null}
        <text x={340} y={60} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={40} fill="#FF6B5A" opacity={arrows}>
          PULLED (tension) → needs steel
        </text>
      </g>
    </svg>
  );
};

/**
 * Pantheon cross-section: rotunda, coffered dome, oculus beam, inscribed sphere,
 * 43.3 m dimension, and aggregate bands heavy → light.
 */
export const PantheonSection: React.FC<{ draw: number; sphere?: number; dim?: number; bands?: number; x?: number; y?: number; scale?: number }> = ({
  draw,
  sphere = 0,
  dim = 0,
  bands = 0,
  x = 960,
  y = 560,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const R = 300;
  const cx = 0;
  const cy = 0;
  const bandCols = ["#5B4A3C", "#7A6450", "#9A8468", "#BBA585", "#E0D3B5"];
  const bandNames = ["basalt", "tuff + brick", "tuff", "light tuff", "pumice"];
  return (
    <svg width={1000 * scale} height={880 * scale} viewBox="-500 -440 1000 880" style={{ position: "absolute", left: x - 500 * scale, top: y - 440 * scale, overflow: "visible" }}>
      <defs>
        <clipPath id="pan-draw">
          <rect x={-500} y={440 - 880 * draw} width={1000} height={880 * draw} />
        </clipPath>
        <clipPath id="pan-dome">
          <path d={`M ${-R - 40} 0 A ${R + 40} ${R + 40} 0 0 1 ${R + 40} 0 L ${R} 0 A ${R} ${R} 0 0 0 ${-R} 0 Z`} />
        </clipPath>
        <linearGradient id="oculus-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF1C4" stopOpacity={0.8} />
          <stop offset="1" stopColor="#FFF1C4" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath="url(#pan-draw)">
        <rect x={-R - 40} y={0} width={40} height={R} fill="#B8A383" stroke={INK} strokeWidth={4} />
        <rect x={R} y={0} width={40} height={R} fill="#B8A383" stroke={INK} strokeWidth={4} />
        <path d={`M ${-R - 40} 0 A ${R + 40} ${R + 40} 0 0 1 ${R + 40} 0 L ${R} 0 A ${R} ${R} 0 0 0 ${-R} 0 Z`} fill="#B8A383" stroke={INK} strokeWidth={4} />
        <g clipPath="url(#pan-dome)" opacity={bands}>
          {bandCols.map((col, i) => (
            <rect key={i} x={-R - 60} y={-(R + 50) + (4 - i) * ((R + 50) / 5)} width={2 * R + 120} height={(R + 50) / 5 + 1} fill={col} />
          ))}
        </g>
        {bands > 0
          ? [0, 1, 2, 3, 4].map((i) => (
              <rect key={`w${i}`} x={i % 2 ? R : -R - 40} y={(4 - i) * (R / 5) * 0 + (i * R) / 5} width={40} height={R / 5} fill={bandCols[0]} opacity={bands} />
            ))
          : null}
        {/* coffers */}
        {Array.from({ length: 5 }).map((_, ring) =>
          Array.from({ length: 2 }).map((_, side) => {
            const a = Math.PI + (side ? 1 : -1) * 0 + (side ? Math.PI - (0.12 + ring * 0.2) : 0.12 + ring * 0.2);
            const px = cx + Math.cos(a) * (R - 6);
            const py = cy + Math.sin(a) * (R - 6);
            return <rect key={`${ring}-${side}`} x={px - 12} y={py - 12} width={24} height={24} fill="#000" opacity={0.18} transform={`rotate(${(a * 180) / Math.PI} ${px} ${py})`} />;
          }),
        )}
        <rect x={-R - 60} y={R} width={2 * R + 120} height={20} fill="#9C8A6C" stroke={INK} strokeWidth={4} />
        {/* oculus */}
        <rect x={-36} y={-R - 44} width={72} height={46} fill="#13202C" />
        <polygon points={`-36,${-R} 36,${-R} ${120 + Math.sin(frame / 50) * 10},${R} ${40 + Math.sin(frame / 50) * 10},${R}`} fill="url(#oculus-beam)" opacity={0.7} />
      </g>
      {sphere > 0 ? (
        <circle cx={0} cy={0} r={R} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="18 12" pathLength={1} strokeDashoffset={0} opacity={sphere} />
      ) : null}
      {dim > 0 ? (
        <g opacity={dim}>
          <line x1={-R} y1={R + 70} x2={-R + 2 * R * dim} y2={R + 70} stroke={GOLD} strokeWidth={6} />
          <line x1={-R} y1={R + 50} x2={-R} y2={R + 90} stroke={GOLD} strokeWidth={6} />
          <line x1={R} y1={R + 50} x2={R} y2={R + 90} stroke={GOLD} strokeWidth={6} opacity={dim > 0.95 ? 1 : 0} />
          <text x={0} y={R + 130} textAnchor="middle" fontFamily={FONT.serif} fontWeight={800} fontSize={56} fill="#FFF7E8">
            43.3 m
          </text>
        </g>
      ) : null}
      {bands > 0
        ? bandNames.map((n, i) => (
            <g key={n} opacity={cl(bands * 3 - i * 0.4)}>
              <rect x={R + 90} y={-R + (4 - i) * 70 - 10} width={34} height={34} rx={6} fill={bandCols[i]} stroke="#FFF7E8" strokeWidth={2} />
              <text x={R + 136} y={-R + (4 - i) * 70 + 16} fontFamily={FONT.sans} fontWeight={800} fontSize={28} fill="#FFF7E8">
                {n}
              </text>
            </g>
          ))
        : null}
      {bands > 0 ? (
        <g opacity={bands}>
          <text x={R + 90} y={-R - 50} fontFamily={FONT.sans} fontWeight={800} fontSize={24} fill={GOLD}>
            LIGHTER ↑
          </text>
          <text x={R + 90} y={-R + 360} fontFamily={FONT.sans} fontWeight={800} fontSize={24} fill={GOLD}>
            HEAVIER ↓
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** Glass panel horizontal bar chart. */
export const BarChart: React.FC<{
  title: string;
  bars: { label: string; value: number; color: string; display?: string }[];
  max: number;
  note?: string;
  x?: number;
  y?: number;
  w?: number;
  delay?: number;
}> = ({ title, bars, max, note, x = 960, y = 480, w = 1100, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", width: w, background: GLASS, borderRadius: 24, padding: "36px 44px", opacity: ease(frame, delay, 14), boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, color: GOLD, letterSpacing: 3 }}>{title.toUpperCase()}</div>
      {bars.map((b, i) => {
        const g = ease(frame, delay + 10 + i * 12, 40);
        return (
          <div key={b.label} style={{ marginTop: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.sans, fontWeight: 800, fontSize: 32, color: "#FFF7E8" }}>
              <span>{b.label}</span>
              <span style={{ opacity: g }}>{b.display ?? b.value}</span>
            </div>
            <div style={{ marginTop: 10, height: 34, borderRadius: 99, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ width: `${(b.value / max) * 100 * g}%`, height: "100%", borderRadius: 99, background: b.color }} />
            </div>
          </div>
        );
      })}
      {note ? <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: "#B9AE9C", marginTop: 22, fontStyle: "italic" }}>{note}</div> : null}
    </div>
  );
};

/** Strength over time: modern fast & flat vs Roman slow. */
export const StrengthCurve: React.FC<{ draw: number }> = ({ draw }) => {
  const W = 1100;
  const H = 480;
  return (
    <div style={{ position: "absolute", left: 960, top: 470, translate: "-50% -50%", background: GLASS, borderRadius: 24, padding: 36 }}>
      <svg width={W} height={H}>
        <line x1={80} y1={H - 60} x2={W - 20} y2={H - 60} stroke="#FFF7E8" strokeWidth={4} />
        <line x1={80} y1={H - 60} x2={80} y2={20} stroke="#FFF7E8" strokeWidth={4} />
        <path d={`M 80 ${H - 60} C 160 60, 260 60, ${W - 20} 56`} stroke="#5BC0EB" strokeWidth={9} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinecap="round" />
        <path d={`M 80 ${H - 60} C 400 ${H - 120}, 700 ${H - 220}, ${W - 20} ${H - 300}`} stroke={GOLD} strokeWidth={9} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cl(draw * 1.2 - 0.2)} strokeLinecap="round" />
        <text x={300} y={40} fontFamily={FONT.sans} fontWeight={800} fontSize={30} fill="#5BC0EB" opacity={draw}>
          Modern: fast, predictable
        </text>
        <text x={W - 30} y={H - 320} textAnchor="end" fontFamily={FONT.sans} fontWeight={800} fontSize={30} fill={GOLD} opacity={cl(draw * 1.2 - 0.2)}>
          Roman: slow, keeps changing
        </text>
        <text x={W / 2} y={H - 14} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={26} fill="#D8CDBA">
          TIME →
        </text>
        <text x={40} y={H / 2} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={26} fill="#D8CDBA" transform={`rotate(-90 40 ${H / 2})`}>
          STRENGTH →
        </text>
      </svg>
      <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 20, color: "#B9AE9C", fontStyle: "italic" }}>Illustrative shapes, not measured data</div>
    </div>
  );
};

/** Schematic map: Italy with Rome and the Bay of Naples / Pozzuoli. */
export const ItalyMap: React.FC<{ zoom: number; pozzuoli: number; rome?: number; ashZones?: number }> = ({ zoom, pozzuoli, rome = 1, ashZones = 0 }) => {
  const frame = useCurrentFrame();
  const z = 1 + zoom * 0.9;
  const px = 960 + (1000 - 960) * zoom;
  const py = 540 + (600 - 540) * zoom;
  const italy =
    "M 560 120 C 640 100 760 110 820 150 C 840 200 800 230 820 270 C 870 340 930 400 990 440 C 1060 490 1140 540 1210 600 C 1260 640 1330 650 1370 700 C 1380 740 1340 760 1300 740 C 1260 720 1250 760 1270 800 C 1290 850 1250 900 1210 880 C 1180 860 1200 820 1170 790 C 1120 740 1060 720 1010 680 C 950 630 900 590 860 540 C 820 490 780 430 740 380 C 700 330 650 290 610 250 C 580 220 540 180 560 120 Z";
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1C4A60, #123444)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960 ${540 - 60 * zoom}) scale(${z}) translate(${-px} ${-py})`}>
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M ${100 + i * 130} ${900 + Math.sin(frame / 20 + i) * 6} q 30 -10 60 0`} stroke="#6FA6BE" strokeWidth={3} fill="none" opacity={0.4} />
          ))}
          <path d="M 0 0 L 1920 0 L 1920 120 C 1500 60 1100 90 820 150 C 760 110 640 100 560 120 C 400 110 200 60 0 90 Z" fill="#C9B48A" />
          <path d={italy} fill="#D8C49A" stroke="#7A6440" strokeWidth={4} />
          <path d="M 1290 905 C 1250 920 1210 960 1180 1000 C 1220 1030 1300 1040 1380 1010 C 1420 980 1360 920 1290 905 Z" fill="#D8C49A" stroke="#7A6440" strokeWidth={4} />
          {ashZones > 0
            ? [
                [1010, 620, 80],
                [930, 520, 60],
                [1250, 930, 60],
              ].map(([ax, ay, r], i) => <circle key={i} cx={ax} cy={ay} r={r * ashZones} fill="#6E6A66" opacity={0.55} />)
            : null}
          {/* Vesuvius */}
          <path d="M 1022 640 L 1040 612 L 1058 640 Z" fill="#7A6450" />
          {rome > 0 ? (
            <g opacity={rome}>
              <circle cx={850} cy={480} r={11} fill="#B83A2B" stroke="#FFF" strokeWidth={3} />
              <text x={830} y={470} textAnchor="end" fontFamily={FONT.serif} fontWeight={800} fontSize={34} fill="#2A1C14">
                Rome
              </text>
            </g>
          ) : null}
          {pozzuoli > 0 ? (
            <g opacity={pozzuoli}>
              <circle cx={1000} cy={630} r={9} fill={GOLD} stroke="#2A1C14" strokeWidth={3} />
              <circle cx={1000} cy={630} r={9 + ((frame % 40) / 40) * 30} fill="none" stroke={GOLD} strokeWidth={3} opacity={1 - (frame % 40) / 40} />
              <text x={986} y={660} textAnchor="end" fontFamily={FONT.serif} fontWeight={800} fontSize={24} fill="#2A1C14">
                Pozzuoli
              </text>
              <text x={1066} y={636} fontFamily={FONT.sans} fontWeight={700} fontSize={16} fill="#5A4630">
                Vesuvius
              </text>
              <text x={1000} y={700} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={16} fill="#E4F1F5">
                Bay of Naples
              </text>
            </g>
          ) : null}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 80, bottom: BAR + 140, fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, color: "#BFD3DC", letterSpacing: 2 }}>SCHEMATIC MAP · NOT TO SCALE</div>
    </AbsoluteFill>
  );
};

/** Row of Roman buildings; most crumble and fade, survivors stay. */
export const Survivorship: React.FC<{ fall: number }> = ({ fall }) => {
  const survivors = [1, 5];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const x = 150 + i * 250;
        const surv = survivors.includes(i);
        const f = surv ? 0 : cl(fall * 1.5 - i * 0.07);
        const tall = 260 + (i % 3) * 60;
        return (
          <g key={i} opacity={1 - f * 0.85} transform={`translate(${x} ${800 + f * 60}) rotate(${f * (i % 2 ? 8 : -8)})`}>
            <rect x={0} y={-tall} width={170} height={tall} fill="#C9A77E" stroke={INK} strokeWidth={4} />
            <path d={`M 30 0 L 30 ${-tall * 0.45} A 55 55 0 0 1 140 ${-tall * 0.45} L 140 0 Z`} fill="#2B2520" />
            {f > 0.1 ? <path d={`M 80 ${-tall} L 70 ${-tall * 0.6} L 95 ${-tall * 0.3}`} stroke={INK} strokeWidth={5} fill="none" /> : null}
            {surv ? <rect x={-6} y={-tall - 6} width={182} height={tall + 6} fill="none" stroke={GOLD} strokeWidth={5} opacity={fall} rx={6} /> : null}
          </g>
        );
      })}
      <rect x={0} y={800} width={1920} height={280} fill="#8E6D4A" />
    </svg>
  );
};
