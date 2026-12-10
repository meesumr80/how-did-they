import React from "react";
import { useCurrentFrame } from "remotion";

/*
 * Outlined cast: clean, bold-outlined flat 2D characters (big round head, dot eyes,
 * pear-shaped body, rubber-hose limbs), dressed in period costume.
 *
 * Drawn in a 200 × 400 box, feet at y = 400, facing right. `facing={-1}` mirrors.
 */

export type ToonCostume = "roman" | "romanWorker" | "senator" | "egyptian" | "surgeon";
export type ToonHair = "short" | "curly" | "old" | "bald" | "headcloth";
export type ToonPose = "stand" | "walk" | "point" | "talk" | "sit" | "hold";
export type ToonFace = "neutral" | "raised" | "smile" | "surprised" | "worried";

const OUT = "#1E1A1C";
const LW = 7; // outline width

type Look = { body: string; bodyShade: string; trim?: string; legs: string; shoes: string; sleeve?: string; bareTorso?: boolean; kilt?: string; shirt?: string };

const COSTUMES: Record<ToonCostume, Look> = {
  // Surveyor: off-white wool tunic with red stripes and a belt.
  roman: { body: "#EDE3CC", bodyShade: "#D3C6A8", trim: "#9E3329", legs: "#D9A77E", shoes: "#6B4428" },
  // Labourer: brown tunic.
  romanWorker: { body: "#9C7552", bodyShade: "#7E5C3F", trim: "#5A3E28", legs: "#C8936A", shoes: "#4A3020" },
  // Elder in a toga with a purple border.
  senator: { body: "#F4EFE2", bodyShade: "#DCD3BF", trim: "#6E2A5E", legs: "#E2B48E", shoes: "#7A2E2E" },
  // Hauler: bare torso, white linen kilt.
  egyptian: { body: "#8A5434", bodyShade: "#6E4128", bareTorso: true, kilt: "#F1EAD8", legs: "#8A5434", shoes: "#8A6A44" },
  // 1840s surgeon: black frock coat, white shirt, dark tie.
  surgeon: { body: "#2E2A33", bodyShade: "#1F1C24", sleeve: "#2E2A33", shirt: "#F2EEE4", trim: "#141216", legs: "#4A4650", shoes: "#141216" },
};

const rad = (d: number) => (d * Math.PI) / 180;

/** A rubber-hose limb: an outlined stroke from a to b, with a mid joint. */
const Hose: React.FC<{ pts: [number, number][]; w: number; color: string }> = ({ pts, w, color }) => {
  const d = `M ${pts[0][0]} ${pts[0][1]} ${pts.length === 3 ? `Q ${pts[1][0]} ${pts[1][1]} ${pts[2][0]} ${pts[2][1]}` : `L ${pts[1][0]} ${pts[1][1]}`}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={OUT} strokeWidth={w + LW * 2} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};

const Hand: React.FC<{ x: number; y: number; skin: string }> = ({ x, y, skin }) => <circle cx={x} cy={y} r={12} fill={skin} stroke={OUT} strokeWidth={LW * 0.8} />;

/** Natural blink rhythm (0 open → 1 shut). */
const blink = (t: number, seed: number) => {
  const p = 84 + (seed % 5) * 11;
  const d = (t + seed * 23) % p;
  return d < 2 ? d / 2 : d < 5 ? 1 - (d - 2) / 3 : 0;
};

export const ToonCharacter: React.FC<{
  x: number;
  /** Ground line (feet). */
  y: number;
  height?: number;
  costume: ToonCostume;
  hair?: ToonHair;
  pose?: ToonPose;
  face?: ToonFace;
  skin?: string;
  hairColor?: string;
  facing?: 1 | -1;
  talking?: boolean;
  seed?: number;
  /** Turn the head toward the viewer (0) or the facing side (1). */
  look?: number;
  shadow?: boolean;
}> = ({ x, y, height = 380, costume, hair = "short", pose = "stand", face = "neutral", skin = "#E8B48C", hairColor = "#5A3A22", facing = 1, talking = false, seed = 1, look = 0.6, shadow = true }) => {
  const frame = useCurrentFrame();
  const clipId = `toonclip-${React.useId().replace(/:/g, "")}`;
  const t = frame + seed * 17;
  const L = COSTUMES[costume];
  const sitting = pose === "sit";
  const walking = pose === "walk";
  const ph = t / 5;
  const bob = walking ? -Math.abs(Math.sin(ph)) * 6 : Math.sin(t / 24 + seed) * 1.5; // walk bounce / breathing
  const torsoTop = (sitting ? 196 : 150) + bob;
  const hipY = (sitting ? 318 : 292) + bob;
  const headY = torsoTop - 66;
  const fx = look * 10; // features slide toward the facing side
  const limbSkin = costume === "egyptian" ? L.legs : skin;

  /* ---------- legs ---------- */
  const legs: [number, number][][] = [];
  if (sitting) {
    legs.push([[86, hipY], [140, hipY + 4], [138, 396]]);
    legs.push([[106, hipY], [156, hipY + 2], [158, 396]]);
  } else {
    [-1, 1].forEach((s) => {
      const a = walking ? Math.sin(ph) * 26 * s : s * 3;
      const hx = 100 + s * 16;
      const fxp = hx + Math.sin(rad(a)) * 104;
      const fy = 392;
      const knee: [number, number] = [hx + Math.sin(rad(a)) * 52 + (walking ? Math.max(0, -Math.sin(ph) * s) * 10 : 0), hipY + 52];
      legs.push([[hx, hipY], knee, [fxp, fy]]);
    });
  }

  /* ---------- arms ---------- */
  const shY = torsoTop + 24;
  const arm = (s: number): [number, number][] => {
    const sx = 100 + s * 46;
    if (walking) {
      const sw = Math.sin(ph) * 20 * -s;
      return [[sx, shY], [sx + s * 6 + sw * 0.6, shY + 52], [sx + s * 2 + sw, shY + 100]];
    }
    if (s === 1 && pose === "point") return [[sx, shY], [sx + 50, shY - 6], [sx + 104, shY - 14]];
    if (s === 1 && pose === "talk") {
      const k = Math.sin(t / 12) * 8;
      return [[sx, shY], [sx + 22, shY + 48], [sx + 48, shY + 18 + k]];
    }
    if (s === 1 && pose === "hold") return [[sx, shY], [sx + 20, shY + 50], [sx + 4, shY + 70]];
    if (sitting) return [[sx, shY], [sx + s * 14, shY + 50], [sx + s * 26 + 20, shY + 84]];
    return [[sx, shY], [sx + s * 8, shY + 54], [sx + s * 6, shY + 104]];
  };
  const armColor = L.sleeve ?? (costume === "egyptian" ? L.legs : skin);

  /* ---------- face ---------- */
  const shut = blink(t, seed);
  const eyeRy = 9 * (1 - shut * 0.9);
  const mouthOpen = talking ? Math.abs(Math.sin(t / 2.6)) * 7 + Math.abs(Math.sin(t / 5.3)) * 3 : face === "surprised" ? 8 : 0;
  const browY = face === "surprised" ? -12 : face === "raised" ? -6 : 0;

  const body = () => {
    const shoulder = 52;
    const belly = 66;
    const bodyPath = `M ${100 - shoulder} ${torsoTop + 28} C ${100 - shoulder} ${torsoTop - 4} ${100 + shoulder} ${torsoTop - 4} ${100 + shoulder} ${torsoTop + 28} C ${100 + belly} ${torsoTop + 90} ${100 + belly} ${hipY + 6} ${100 + 40} ${hipY + 14} L ${100 - 40} ${hipY + 14} C ${100 - belly} ${hipY + 6} ${100 - belly} ${torsoTop + 90} ${100 - shoulder} ${torsoTop + 28} Z`;
    return (
      <g>
        <path d={bodyPath} fill={L.body} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
        {/* side shading */}
        <clipPath id={clipId}>
          <path d={bodyPath} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={100 - 54} cy={hipY - 30} rx={34} ry={130} fill={L.bodyShade} opacity={0.7} />
          {costume === "roman" || costume === "romanWorker" ? (
            <>
              {[-24, 24].map((dx) => <rect key={dx} x={100 + fx * 0.6 + dx - 5} y={torsoTop - 10} width={10} height={260} fill={L.trim} />)}
              <rect x={30} y={hipY - 62} width={140} height={16} fill="#5A3A22" />
              <rect x={92 + fx * 0.6} y={hipY - 64} width={18} height={20} rx={3} fill="#C9A24E" stroke={OUT} strokeWidth={3} />
            </>
          ) : null}
          {costume === "senator" ? (
            <>
              {/* toga draped over the left shoulder, purple border */}
              <path d={`M 40 ${torsoTop} C 90 ${torsoTop + 40} 130 ${torsoTop + 110} 150 ${hipY + 20} L 120 ${hipY + 20} C 100 ${torsoTop + 110} 70 ${torsoTop + 50} 30 ${torsoTop + 20} Z`} fill={L.bodyShade} />
              <path d={`M 40 ${torsoTop} C 90 ${torsoTop + 40} 130 ${torsoTop + 110} 150 ${hipY + 20}`} stroke={L.trim} strokeWidth={10} fill="none" />
            </>
          ) : null}
          {costume === "egyptian" ? (
            <>
              <path d={`M 64 ${torsoTop + 52} q 16 10 30 0 M 108 ${torsoTop + 52} q 16 10 30 0`} stroke={L.bodyShade} strokeWidth={4} fill="none" />
              <rect x={20} y={hipY - 52} width={160} height={90} fill={L.kilt} />
              <path d={`M ${100 + fx} ${hipY - 52} L ${126 + fx} ${hipY + 30} L ${96 + fx} ${hipY + 30} Z`} fill="#DCD2BC" />
              <rect x={20} y={hipY - 58} width={160} height={12} fill="#D9CCAA" stroke={OUT} strokeWidth={3} />
              <path d={`M 76 ${torsoTop + 6} Q 100 ${torsoTop + 40} 126 ${torsoTop + 6}`} stroke="#2A1C14" strokeWidth={3} fill="none" />
              <rect x={95} y={torsoTop + 26} width={10} height={14} rx={2} fill="#3E9E96" stroke={OUT} strokeWidth={2} />
            </>
          ) : null}
          {costume === "surgeon" ? (
            <>
              <path d={`M ${78 + fx} ${torsoTop - 4} L ${100 + fx} ${torsoTop + 70} L ${122 + fx} ${torsoTop - 4} Z`} fill={L.shirt} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
              <path d={`M ${95 + fx} ${torsoTop + 4} L ${105 + fx} ${torsoTop + 4} L ${108 + fx} ${torsoTop + 56} L ${100 + fx} ${torsoTop + 66} L ${92 + fx} ${torsoTop + 56} Z`} fill={L.trim} />
              <path d={`M ${100 + fx} ${torsoTop + 70} L ${100 + fx} ${hipY + 14}`} stroke="#0E0C10" strokeWidth={3} />
              {[0, 1, 2].map((i) => <circle key={i} cx={110 + fx} cy={torsoTop + 90 + i * 22} r={4} fill="#D9B45A" />)}
            </>
          ) : null}
        </g>
        <path d={bodyPath} fill="none" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
      </g>
    );
  };

  const hairArt = () => {
    const c = hairColor;
    switch (hair) {
      case "short":
        return <path d={`M ${100 - 62} ${headY - 4} C ${100 - 64} ${headY - 76} ${100 + 64} ${headY - 76} ${100 + 62} ${headY - 4} C ${100 + 30} ${headY - 34} ${100 - 30} ${headY - 34} ${100 - 62} ${headY - 4} Z`} fill={c} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />;
      case "curly":
        return (
          <g fill={c} stroke={OUT} strokeWidth={LW * 0.8}>
            {Array.from({ length: 9 }).map((_, i) => {
              const a = rad(196 + i * 18.5);
              return <circle key={i} cx={100 + Math.cos(a) * 56} cy={headY + Math.sin(a) * 56} r={17} />;
            })}
            <path d={`M 46 ${headY - 22} C 60 ${headY - 70} 140 ${headY - 70} 154 ${headY - 22} Z`} stroke="none" />
          </g>
        );
      case "old":
        return (
          <g>
            <path d={`M ${100 - 63} ${headY + 6} C ${100 - 66} ${headY - 30} ${100 - 54} ${headY - 44} ${100 - 40} ${headY - 46} L ${100 - 46} ${headY + 10} Z`} fill="#EEEAE2" stroke={OUT} strokeWidth={LW * 0.7} />
            <path d={`M ${100 + 63} ${headY + 6} C ${100 + 66} ${headY - 30} ${100 + 54} ${headY - 44} ${100 + 40} ${headY - 46} L ${100 + 46} ${headY + 10} Z`} fill="#EEEAE2" stroke={OUT} strokeWidth={LW * 0.7} />
            <path d={`M ${70} ${headY - 52} C 90 ${headY - 72} 130 ${headY - 70} 142 ${headY - 50} C 120 ${headY - 58} 96 ${headY - 50} 70 ${headY - 52} Z`} fill="#EEEAE2" stroke={OUT} strokeWidth={LW * 0.7} />
          </g>
        );
      case "headcloth":
        return (
          <g>
            <path d={`M 36 ${headY + 4} C 30 ${headY - 80} 170 ${headY - 80} 164 ${headY + 4} L 170 ${headY + 60} L 150 ${headY + 60} L 146 ${headY - 6} L 54 ${headY - 6} L 50 ${headY + 60} L 30 ${headY + 60} Z`} fill="#EDE3CC" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
            <path d={`M 40 ${headY - 16} C 70 ${headY - 26} 130 ${headY - 26} 160 ${headY - 16}`} stroke="#3E6E8E" strokeWidth={8} fill="none" />
          </g>
        );
      default:
        return null;
    }
  };

  const head = () => (
    <g transform={`rotate(${Math.sin(t / 40 + seed) * 2 + (talking ? Math.sin(t / 8) * 1.5 : 0)} 100 ${headY + 60})`}>
      <circle cx={100} cy={headY} r={64} fill={skin} stroke={OUT} strokeWidth={LW} />
      {/* soft shadow on the far side of the face */}
      <path d={`M ${100 - 40} ${headY + 50} A 64 64 0 0 0 ${100 + 60} ${headY - 18} A 70 70 0 0 1 ${100 - 40} ${headY + 50} Z`} fill="#000" opacity={0.06} />
      {hairArt()}
      {/* ear on the near side */}
      {look > 0.3 ? null : <circle cx={36} cy={headY + 6} r={12} fill={skin} stroke={OUT} strokeWidth={LW * 0.7} />}
      {/* eyes */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={100 + fx + s * 19} cy={headY + 2} rx={7} ry={eyeRy} fill={OUT} />
          {shut < 0.5 ? <circle cx={100 + fx + s * 19 + 2.5} cy={headY - 2} r={2.4} fill="#FFFFFF" /> : null}
          {/* brows */}
          <path d={`M ${100 + fx + s * 19 - 10} ${headY - 18 + browY + (face === "worried" ? s * -3 : 0) + (face === "raised" && s === 1 ? -4 : 0)} l 20 ${face === "worried" ? s * 4 : -2}`} stroke={hair === "old" ? "#9A9690" : OUT} strokeWidth={5.5} strokeLinecap="round" />
          {hair === "old" ? <path d={`M ${100 + fx + s * 19 - 8} ${headY + 14} q 8 5 16 0`} stroke="#B98A6A" strokeWidth={2.6} fill="none" /> : null}
        </g>
      ))}
      {/* mouth */}
      {mouthOpen > 1 ? (
        <ellipse cx={100 + fx * 1.1} cy={headY + 34} rx={9} ry={mouthOpen / 1.6 + 2} fill="#5A1E24" stroke={OUT} strokeWidth={3.5} />
      ) : face === "smile" ? (
        <path d={`M ${100 + fx - 13} ${headY + 30} q 13 12 26 0`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      ) : (
        <path d={`M ${100 + fx - 11} ${headY + 34} l 22 ${face === "worried" ? 2 : 0}`} stroke={OUT} strokeWidth={4.5} strokeLinecap="round" />
      )}
    </g>
  );

  const s = height / 400;
  return (
    <svg width={260 * s} height={440 * s} viewBox="-30 -20 260 440" style={{ position: "absolute", left: x - 130 * s, top: y - 420 * s, overflow: "visible" }}>
      {shadow ? <ellipse cx={sitting ? 130 : 100} cy={400} rx={80} ry={12} fill="#000" opacity={0.18} /> : null}
      <g transform={facing === -1 ? "translate(200 0) scale(-1 1)" : undefined}>
        <Hose pts={arm(-1)} w={20} color={armColor} />
        <Hand x={arm(-1)[2][0]} y={arm(-1)[2][1]} skin={limbSkin} />
        {legs.map((p, i) => (
          <g key={i}>
            <Hose pts={p} w={24} color={costume === "surgeon" ? L.legs : L.legs} />
            <ellipse cx={p[2][0] + 10} cy={p[2][1] + 2} rx={20} ry={11} fill={L.shoes} stroke={OUT} strokeWidth={LW * 0.8} />
          </g>
        ))}
        {body()}
        {head()}
        <Hose pts={arm(1)} w={20} color={armColor} />
        <Hand x={arm(1)[2][0]} y={arm(1)[2][1]} skin={limbSkin} />
        {pose === "hold" ? (
          // a wax tablet / scroll held at the chest
          <rect x={arm(1)[2][0] - 26} y={arm(1)[2][1] - 34} width={44} height={56} rx={6} fill="#C9A26A" stroke={OUT} strokeWidth={5} />
        ) : null}
      </g>
    </svg>
  );
};
