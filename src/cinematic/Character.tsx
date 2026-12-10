import React from "react";
import { useCurrentFrame } from "remotion";
import { useGrade } from "./look";

/*
 * "How Did They?" cast — an original design: big round head with a skin-tone face,
 * dot eyes with a highlight, expressive brows, slim limbs, period costume, and a
 * rim light picked up from the current colour grade.
 *
 * Drawn in a 100 × 200 box, feet at y = 200, facing right. `facing={-1}` mirrors.
 */

export type Costume =
  | "worker" | "architect" | "scholar" | "sailor" | "scientist" | "engineer" | "citizen"
  // 17th–19th century cast (Episode 3)
  | "surgeon" | "student" | "gent" | "patient" | "lady" | "physician" | "soldier" | "monk" | "dentist";
export type Expression = "neutral" | "happy" | "surprised" | "worried" | "thinking" | "proud" | "asleep";
export type Pose = "stand" | "walk" | "point" | "carry" | "pour" | "shovel" | "hold" | "think" | "push" | "cheer" | "write" | "restrain";
export type Hair = "short" | "curly" | "bald" | "long" | "bun" | "grey";
export type Prop = "none" | "scroll" | "basket" | "amphora" | "shovel" | "clipboard" | "core" | "beaker" | "tablet" | "flask" | "quill" | "watch" | "sponge" | "bottle" | "bag";

const INK = "#2A1C14";

type Look = {
  skin: string;
  tunic: string;
  tunicShade: string;
  trim?: string;
  sleeve?: string; // modern clothes cover arms
  legs: string;
  shoes: string;
  hair: string;
  hat?: "pileus" | "hardhat" | "tophat" | "bicorne" | "cap" | "none";
  /** Long skirt / robe covering the legs. */
  dress?: string;
  /** Shirt front + cravat (V at the neck). */
  vest?: string;
  /** Hair colour override (e.g. a powdered wig). */
  wig?: string;
};

const COSTUMES: Record<Costume, Omit<Look, "skin" | "hair">> = {
  worker: { tunic: "#CDB58A", tunicShade: "#A88E62", trim: "#7A5A33", legs: "#9A6B47", shoes: "#5A3A22" },
  architect: { tunic: "#F1EBDD", tunicShade: "#D2C8B3", trim: "#9E2B25", legs: "#C9925F", shoes: "#5A3A22" },
  scholar: { tunic: "#EDE4D0", tunicShade: "#C9BC9F", trim: "#6E2A5E", legs: "#C9925F", shoes: "#5A3A22" },
  sailor: { tunic: "#6F8798", tunicShade: "#4F6575", trim: "#3B2C20", legs: "#9A6B47", shoes: "#4A3020", hat: "pileus" },
  citizen: { tunic: "#B9683F", tunicShade: "#8E4B2C", trim: "#E8D7B0", legs: "#C9925F", shoes: "#5A3A22" },
  scientist: { tunic: "#F4F6F8", tunicShade: "#CBD3DB", trim: "#3E6E9E", sleeve: "#F4F6F8", legs: "#2F3A4C", shoes: "#1E2230" },
  engineer: { tunic: "#F08A24", tunicShade: "#C46A12", trim: "#F5F0A0", sleeve: "#5E6A78", legs: "#3A4656", shoes: "#22262E", hat: "hardhat" },
  // London/Boston 1840s: black frock coat, white shirt front and cravat.
  surgeon: { tunic: "#2E2A33", tunicShade: "#1D1A22", sleeve: "#2E2A33", vest: "#F2EEE4", legs: "#3A3540", shoes: "#141216" },
  dentist: { tunic: "#4A3A2E", tunicShade: "#33281F", sleeve: "#4A3A2E", vest: "#EDE4D0", legs: "#2E2A28", shoes: "#141216" },
  // Medical students in the gallery: brown and grey tailcoats.
  student: { tunic: "#5A4632", tunicShade: "#3E3022", sleeve: "#5A4632", vest: "#E8E1D0", legs: "#4A4038", shoes: "#1A1612" },
  // Restoration London, 1650s: crimson coat, lace collar.
  gent: { tunic: "#7A2E2E", tunicShade: "#5A2020", trim: "#E8D7B0", sleeve: "#7A2E2E", vest: "#F4EEDC", legs: "#3A2A22", shoes: "#1A1210" },
  patient: { tunic: "#EDE8DC", tunicShade: "#C8C0AE", sleeve: "#EDE8DC", legs: "#8C7E6C", shoes: "#3A2A1E" },
  // Regency, 1811: high-waisted muslin gown with a ribbon under the bust.
  lady: { tunic: "#EADFCB", tunicShade: "#CDBFA6", trim: "#5E7EA4", legs: "#EADFCB", shoes: "#5E7EA4", dress: "#EADFCB" },
  // Edo Japan, 1804: dark kimono and hakama.
  physician: { tunic: "#3E4A5A", tunicShade: "#2C3542", trim: "#C9B98E", sleeve: "#3E4A5A", legs: "#4A4436", shoes: "#C9B98E", dress: "#4A4436" },
  // Napoleonic French infantry, 1807: blue coat, white cross-belts, bicorne.
  soldier: { tunic: "#2C3F7A", tunicShade: "#1F2E5C", trim: "#F2EEE4", sleeve: "#2C3F7A", legs: "#EDE8DC", shoes: "#141216", hat: "bicorne" },
  // Medieval physician: plain wool robe and cap.
  monk: { tunic: "#6A5A44", tunicShade: "#4E4232", trim: "#3A2E22", sleeve: "#6A5A44", legs: "#6A5A44", shoes: "#3A2A1E", dress: "#6A5A44", hat: "cap" },
};

type Arm = { a: number; b: number }; // shoulder angle, elbow bend (deg; 90 = down, 0 = forward)

const POSES: Record<Pose, (t: number) => { front: Arm; back: Arm; legs: [number, number]; lean: number }> = {
  stand: () => ({ front: { a: 84, b: 6 }, back: { a: 96, b: -6 }, legs: [4, -4], lean: 0 }),
  walk: (t) => {
    const s = Math.sin(t / 4.2);
    return { front: { a: 90 - s * 28, b: -12 }, back: { a: 90 + s * 28, b: -12 }, legs: [s * 24, -s * 24], lean: 3 };
  },
  point: () => ({ front: { a: -8, b: 0 }, back: { a: 96, b: -6 }, legs: [6, -6], lean: 2 }),
  carry: (t) => {
    const s = Math.sin(t / 4.2);
    return { front: { a: -70, b: -70 }, back: { a: 90 + s * 22, b: -10 }, legs: [s * 22, -s * 22], lean: 6 };
  },
  pour: () => ({ front: { a: 18, b: -26 }, back: { a: 30, b: -40 }, legs: [10, -8], lean: 10 }),
  shovel: (t) => {
    const s = Math.sin(t / 6);
    return { front: { a: 40 + s * 18, b: -20 }, back: { a: 60 + s * 18, b: -40 }, legs: [16, -10], lean: 14 + s * 6 };
  },
  hold: () => ({ front: { a: 70, b: -95 }, back: { a: 96, b: -6 }, legs: [4, -4], lean: 0 }),
  think: () => ({ front: { a: 60, b: -150 }, back: { a: 80, b: -100 }, legs: [4, -4], lean: -2 }),
  push: () => ({ front: { a: 10, b: -10 }, back: { a: 16, b: -14 }, legs: [26, -18], lean: 18 }),
  cheer: (t) => ({ front: { a: -60 + Math.sin(t / 3) * 8, b: -10 }, back: { a: -120, b: 10 }, legs: [6, -6], lean: 0 }),
  write: (t) => ({ front: { a: 40 + Math.sin(t / 3) * 3, b: -40 }, back: { a: 50, b: -50 }, legs: [4, -4], lean: 8 }),
  restrain: (t) => ({ front: { a: 30 + Math.sin(t / 5) * 4, b: 10 }, back: { a: 36 + Math.sin(t / 5) * 4, b: 6 }, legs: [20, -14], lean: 14 }),
};

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (sx: number, sy: number, arm: Arm, l1 = 27, l2 = 25) => {
  const ex = sx + Math.cos(rad(arm.a)) * l1;
  const ey = sy + Math.sin(rad(arm.a)) * l1;
  const hx = ex + Math.cos(rad(arm.a + arm.b)) * l2;
  const hy = ey + Math.sin(rad(arm.a + arm.b)) * l2;
  return { ex, ey, hx, hy };
};

const PropArt: React.FC<{ prop: Prop; x: number; y: number; t: number; c: (s: string) => string; sw: number }> = ({ prop, x, y, t, c, sw }) => {
  switch (prop) {
    case "scroll":
      return (
        <g>
          <rect x={x - 4} y={y - 14} width={22} height={28} rx={3} fill={c("#EBD9AE")} stroke={c(INK)} strokeWidth={sw} />
          <line x1={x} y1={y - 6} x2={x + 14} y2={y - 6} stroke={c("#8A6A3E")} strokeWidth={sw} />
          <line x1={x} y1={y + 1} x2={x + 12} y2={y + 1} stroke={c("#8A6A3E")} strokeWidth={sw} />
        </g>
      );
    case "basket":
      return (
        <g>
          <path d={`M ${x - 20} ${y - 6} L ${x + 20} ${y - 6} L ${x + 15} ${y + 12} L ${x - 15} ${y + 12} Z`} fill={c("#B07A3E")} stroke={c(INK)} strokeWidth={sw} />
          <path d={`M ${x - 18} ${y - 6} Q ${x} ${y - 20} ${x + 18} ${y - 6}`} fill={c("#E9E4D8")} stroke={c(INK)} strokeWidth={sw} />
        </g>
      );
    case "amphora":
      return (
        <g transform={`rotate(-55 ${x} ${y})`}>
          <path d={`M ${x - 4} ${y - 22} L ${x + 4} ${y - 22} L ${x + 4} ${y - 16} Q ${x + 14} ${y - 8} ${x + 10} ${y + 10} L ${x} ${y + 22} L ${x - 10} ${y + 10} Q ${x - 14} ${y - 8} ${x - 4} ${y - 16} Z`} fill={c("#B8643A")} stroke={c(INK)} strokeWidth={sw} />
        </g>
      );
    case "shovel":
      return (
        <g>
          <line x1={x - 18} y1={y - 26} x2={x + 22} y2={y + 34} stroke={c("#7A5230")} strokeWidth={sw * 2.2} strokeLinecap="round" />
          <path d={`M ${x + 16} ${y + 30} L ${x + 34} ${y + 30} L ${x + 30} ${y + 46} L ${x + 18} ${y + 44} Z`} fill={c("#8C8C8C")} stroke={c(INK)} strokeWidth={sw} />
        </g>
      );
    case "clipboard":
      return (
        <g>
          <rect x={x - 6} y={y - 18} width={24} height={30} rx={2} fill={c("#8A6A44")} stroke={c(INK)} strokeWidth={sw} />
          <rect x={x - 3} y={y - 14} width={18} height={22} fill={c("#FFFFFF")} />
        </g>
      );
    case "core":
      return <rect x={x - 6} y={y - 30} width={12} height={56} rx={5} fill={c("#8E8676")} stroke={c(INK)} strokeWidth={sw} />;
    case "beaker":
      return (
        <g>
          <path d={`M ${x - 7} ${y - 16} L ${x + 7} ${y - 16} L ${x + 9} ${y + 10} L ${x - 9} ${y + 10} Z`} fill={c("#DFF2FA")} stroke={c(INK)} strokeWidth={sw} />
          <rect x={x - 8} y={y - 2} width={16} height={11} fill={c("#6FB3D6")} />
        </g>
      );
    case "flask":
      return (
        <g>
          <circle cx={x + 4} cy={y - 4} r={20} fill="#F7FFF0" opacity={0.25 + 0.15 * Math.sin(t / 8)} />
          <circle cx={x + 4} cy={y - 2} r={13} fill={c("#DFF4F0")} stroke={c(INK)} strokeWidth={sw} opacity={0.95} />
          <rect x={x + 1} y={y - 24} width={6} height={12} fill={c("#DFF4F0")} stroke={c(INK)} strokeWidth={sw * 0.8} />
          <path d={`M ${x - 6} ${y + 2} Q ${x + 4} ${y - 6} ${x + 14} ${y + 2}`} fill="none" stroke={c("#BFE8DD")} strokeWidth={sw} />
        </g>
      );
    case "quill":
      return <path d={`M ${x} ${y} L ${x + 26} ${y - 40} Q ${x + 34} ${y - 30} ${x + 6} ${y - 4} Z`} fill={c("#F4F0E6")} stroke={c(INK)} strokeWidth={sw * 0.8} />;
    case "watch":
      return (
        <g>
          <circle cx={x + 6} cy={y} r={11} fill={c("#E8C46A")} stroke={c(INK)} strokeWidth={sw} />
          <circle cx={x + 6} cy={y} r={7} fill={c("#FFF8E6")} />
          <line x1={x + 6} y1={y} x2={x + 6 + 5 * Math.sin(t / 5)} y2={y - 5 * Math.cos(t / 5)} stroke={c(INK)} strokeWidth={1.6} />
        </g>
      );
    case "sponge":
      return <ellipse cx={x + 8} cy={y - 2} rx={13} ry={9} fill={c("#C9A85E")} stroke={c(INK)} strokeWidth={sw} />;
    case "bottle":
      return (
        <g>
          <path d={`M ${x} ${y - 20} L ${x + 6} ${y - 20} L ${x + 6} ${y - 12} Q ${x + 14} ${y - 8} ${x + 13} ${y + 12} L ${x - 7} ${y + 12} Q ${x - 8} ${y - 8} ${x} ${y - 12} Z`} fill={c("#7A4A22")} stroke={c(INK)} strokeWidth={sw} />
          <rect x={x - 4} y={y - 2} width={14} height={8} fill={c("#F2E6C8")} />
        </g>
      );
    case "bag":
      return <path d={`M ${x - 14} ${y} L ${x + 18} ${y} L ${x + 20} ${y + 24} L ${x - 16} ${y + 24} Z`} fill={c("#3A2618")} stroke={c(INK)} strokeWidth={sw} />;
    case "tablet":
      return <rect x={x - 4} y={y - 16} width={20} height={28} rx={3} fill={c("#30343C")} stroke={c(INK)} strokeWidth={sw} />;
    default:
      return null;
  }
};

const Figure: React.FC<{
  look: Look;
  pose: Pose;
  expression: Expression;
  hair: Hair;
  prop: Prop;
  t: number;
  talking: boolean;
  /** When set, every colour becomes this (used for the rim-light silhouette). */
  mono?: string;
  sw: number;
}> = ({ look, pose, expression, hair, prop, t, talking, mono, sw }) => {
  const c = (s: string) => mono ?? s;
  const P = POSES[pose](t);
  const bob = pose === "walk" || pose === "carry" ? Math.abs(Math.sin(t / 4.2)) * -2.5 : 0;
  const shF = { x: 58, y: 88 + bob };
  const shB = { x: 44, y: 88 + bob };
  const back = limb(shB.x, shB.y, P.back);
  const front = limb(shF.x, shF.y, P.front);
  const armColor = look.sleeve ?? look.skin;
  const hip = 140 + bob;
  const leg = (dx: number, ang: number) => {
    const fx = 50 + dx + Math.sin(rad(ang)) * 56;
    const fy = hip + Math.cos(rad(ang)) * 56;
    return { fx, fy };
  };
  const L1 = leg(-5, P.legs[1]);
  const L2 = leg(5, P.legs[0]);
  const blink = t % 97 < 4;
  const eyeRy = blink ? 0.8 : 6.2;
  const mouthOpen = talking ? 1.5 + Math.abs(Math.sin(t / 2.3)) * 5 : 0;
  const hy = 44 + bob;

  const brow = {
    neutral: [0, 0],
    happy: [-2, -2],
    surprised: [-6, -6],
    worried: [4, -3],
    thinking: [-5, 2],
    proud: [-2, 0],
    asleep: [2, 2],
  }[expression];

  return (
    <g transform={`rotate(${P.lean} 50 200)`}>
      {/* legs */}
      <line x1={45} y1={hip} x2={L1.fx} y2={L1.fy} stroke={c(look.legs)} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${L1.fx - 4} ${L1.fy} l 12 0`} stroke={c(look.shoes)} strokeWidth={6} strokeLinecap="round" />
      {/* back arm */}
      <polyline points={`${shB.x},${shB.y} ${back.ex},${back.ey} ${back.hx},${back.hy}`} fill="none" stroke={c(armColor)} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={back.hx} cy={back.hy} r={4.8} fill={c(look.skin)} stroke={c(INK)} strokeWidth={sw * 0.8} />
      <line x1={55} y1={hip} x2={L2.fx} y2={L2.fy} stroke={c(look.legs)} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${L2.fx - 4} ${L2.fy} l 12 0`} stroke={c(look.shoes)} strokeWidth={6} strokeLinecap="round" />
      {/* torso / tunic */}
      <path
        d={`M 38 ${82 + bob} Q 50 ${76 + bob} 62 ${82 + bob} L 68 ${146 + bob} Q 50 ${152 + bob} 32 ${146 + bob} Z`}
        fill={c(look.tunic)}
        stroke={c(INK)}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path d={`M 32 ${146 + bob} Q 50 ${152 + bob} 68 ${146 + bob} L 66 ${136 + bob} Q 50 ${141 + bob} 34 ${136 + bob} Z`} fill={c(look.tunicShade)} />
      {look.dress ? (
        <path
          d={`M 36 ${108 + bob} L 64 ${108 + bob} Q 72 ${150 + bob} 76 ${196} Q 50 ${202} 24 ${196} Q 28 ${150 + bob} 36 ${108 + bob} Z`}
          fill={c(look.dress)}
          stroke={c(INK)}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      ) : null}
      {look.dress ? <path d={`M 52 ${112 + bob} Q 58 ${160 + bob} 60 ${196}`} fill="none" stroke={c("#000")} strokeOpacity={0.12} strokeWidth={3} /> : null}
      {look.vest ? (
        <>
          <path d={`M 42 ${81 + bob} L 50 ${112 + bob} L 58 ${81 + bob} Z`} fill={c(look.vest)} stroke={c(INK)} strokeWidth={sw * 0.7} />
          <path d={`M 45 ${84 + bob} L 55 ${84 + bob} L 50 ${92 + bob} Z`} fill={c(look.vest === "#F2EEE4" ? "#FFFFFF" : look.vest)} stroke={c(INK)} strokeWidth={sw * 0.5} />
        </>
      ) : null}
      {look.trim && (look.sleeve === undefined ? (
        <>
          <line x1={46} y1={80 + bob} x2={44} y2={146 + bob} stroke={c(look.trim)} strokeWidth={3} opacity={0.9} />
          <line x1={36} y1={114 + bob} x2={64} y2={114 + bob} stroke={c(look.trim)} strokeWidth={4} />
        </>
      ) : (
        <>
          <line x1={50} y1={82 + bob} x2={50} y2={146 + bob} stroke={c(look.trim)} strokeWidth={2.5} />
          <rect x={53} y={95 + bob} width={8} height={7} fill={c(look.trim)} opacity={0.8} />
        </>
      ))}
      {/* head */}
      <g>
        {hair === "long" ? <path d={`M 22 ${hy} Q 20 ${hy + 34} 34 ${hy + 38} L 66 ${hy + 38} Q 78 ${hy + 30} 76 ${hy}`} fill={c("#3B2416")} stroke={c(INK)} strokeWidth={sw} /> : null}
        <circle cx={50} cy={hy} r={30} fill={c(look.skin)} stroke={c(INK)} strokeWidth={sw} />
        {/* cheek shade */}
        <path d={`M 22 ${hy + 6} A 30 30 0 0 0 50 ${hy + 30} A 34 34 0 0 1 22 ${hy + 6} Z`} fill={c("#000")} opacity={mono ? 0 : 0.12} />
        {/* hair */}
        {hair === "short" ? <path d={`M 20.5 ${hy - 2} Q 22 ${hy - 32} 52 ${hy - 31} Q 74 ${hy - 29} 78 ${hy - 10} Q 64 ${hy - 20} 44 ${hy - 18} Q 30 ${hy - 14} 28 ${hy + 6} Z`} fill={c(look.hair)} stroke={c(INK)} strokeWidth={sw} /> : null}
        {hair === "curly"
          ? [[24, -14], [32, -24], [44, -29], [57, -29], [68, -23], [76, -12], [24, -2]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={hy + y} r={8} fill={c(look.hair)} stroke={c(INK)} strokeWidth={sw * 0.8} />
            ))
          : null}
        {hair === "grey" ? <path d={`M 21 ${hy + 4} Q 21 ${hy - 14} 30 ${hy - 20} L 32 ${hy - 6} Z M 79 ${hy + 2} Q 78 ${hy - 12} 72 ${hy - 20} L 70 ${hy - 6} Z`} fill={c("#D9D4CC")} stroke={c(INK)} strokeWidth={sw * 0.8} /> : null}
        {hair === "long" || hair === "bun" ? <path d={`M 20.5 ${hy} Q 20 ${hy - 32} 50 ${hy - 31} Q 80 ${hy - 31} 79.5 ${hy - 2} Q 66 ${hy - 22} 46 ${hy - 20} Q 30 ${hy - 16} 26 ${hy + 4} Z`} fill={c("#3B2416")} stroke={c(INK)} strokeWidth={sw} /> : null}
        {hair === "bun" ? <circle cx={26} cy={hy - 22} r={9} fill={c("#3B2416")} stroke={c(INK)} strokeWidth={sw} /> : null}
        {look.hat === "pileus" ? <path d={`M 22 ${hy - 10} Q 30 ${hy - 46} 56 ${hy - 40} Q 76 ${hy - 34} 78 ${hy - 12} Z`} fill={c("#7A4B2A")} stroke={c(INK)} strokeWidth={sw} /> : null}
        {look.hat === "tophat" ? (
          <>
            <rect x={28} y={hy - 74} width={44} height={50} rx={3} fill={c("#18151C")} stroke={c(INK)} strokeWidth={sw} />
            <rect x={18} y={hy - 30} width={64} height={7} rx={3} fill={c("#18151C")} stroke={c(INK)} strokeWidth={sw * 0.8} />
            <rect x={28} y={hy - 40} width={44} height={6} fill={c("#3A3340")} />
          </>
        ) : null}
        {look.hat === "bicorne" ? (
          <>
            <path d={`M 12 ${hy - 18} Q 50 ${hy - 64} 88 ${hy - 18} Q 50 ${hy - 30} 12 ${hy - 18} Z`} fill={c("#15151A")} stroke={c(INK)} strokeWidth={sw} />
            <circle cx={58} cy={hy - 34} r={5} fill={c("#C8302C")} />
          </>
        ) : null}
        {look.hat === "cap" ? <path d={`M 21 ${hy - 6} Q 22 ${hy - 36} 50 ${hy - 36} Q 78 ${hy - 36} 79 ${hy - 6} Q 50 ${hy - 16} 21 ${hy - 6} Z`} fill={c("#3A2E22")} stroke={c(INK)} strokeWidth={sw} /> : null}
        {look.hat === "hardhat" ? (
          <>
            <path d={`M 21 ${hy - 8} Q 22 ${hy - 40} 50 ${hy - 40} Q 78 ${hy - 40} 79 ${hy - 8} Z`} fill={c("#F2C230")} stroke={c(INK)} strokeWidth={sw} />
            <rect x={16} y={hy - 10} width={70} height={6} rx={3} fill={c("#E0AE1E")} stroke={c(INK)} strokeWidth={sw * 0.8} />
          </>
        ) : null}
        {/* face (skipped for silhouettes) */}
        {mono ? null : (
          <g>
            {expression === "asleep" ? (
              <>
                <path d={`M 53 ${hy} Q 58 ${hy + 4} 63 ${hy}`} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
                <path d={`M 67 ${hy} Q 72 ${hy + 4} 77 ${hy}`} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={58} cy={hy - 1} rx={4.6} ry={eyeRy} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />
                <ellipse cx={72} cy={hy - 1} rx={4.2} ry={eyeRy * 0.95} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />
              </>
            )}
            {!blink && expression !== "asleep" ? (
              <>
                <circle cx={59.5} cy={hy} r={2.7} fill={INK} />
                <circle cx={73.2} cy={hy} r={2.5} fill={INK} />
                <circle cx={60.4} cy={hy - 1.2} r={0.9} fill="#FFF" />
                <circle cx={74} cy={hy - 1.2} r={0.8} fill="#FFF" />
              </>
            ) : null}
            <line x1={53} y1={hy - 11 + brow[0]} x2={63} y2={hy - 12 + brow[1] * 0.4} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
            <line x1={68} y1={hy - 12 + brow[1] * 0.4} x2={77} y2={hy - 11 + brow[1]} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
            {/* nose */}
            <path d={`M 79 ${hy + 2} q 4 3 0 6`} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
            {/* mouth */}
            {talking ? (
              <ellipse cx={67} cy={hy + 15} rx={5} ry={mouthOpen} fill="#6A2A22" stroke={INK} strokeWidth={1.4} />
            ) : expression === "happy" || expression === "proud" ? (
              <path d={`M 59 ${hy + 12} Q 67 ${hy + 20} 75 ${hy + 12}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
            ) : expression === "surprised" ? (
              <ellipse cx={67} cy={hy + 15} rx={3.6} ry={4.6} fill="#6A2A22" stroke={INK} strokeWidth={1.4} />
            ) : expression === "worried" ? (
              <path d={`M 60 ${hy + 16} Q 67 ${hy + 11} 74 ${hy + 16}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
            ) : expression === "thinking" ? (
              <path d={`M 61 ${hy + 15} L 72 ${hy + 13}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
            ) : (
              <path d={`M 61 ${hy + 14} Q 67 ${hy + 17} 73 ${hy + 14}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
            )}
            {expression === "happy" || expression === "proud" ? <circle cx={52} cy={hy + 10} r={4} fill="#E07A6A" opacity={0.35} /> : null}
          </g>
        )}
      </g>
      {/* front arm + prop */}
      <polyline points={`${shF.x},${shF.y} ${front.ex},${front.ey} ${front.hx},${front.hy}`} fill="none" stroke={c(armColor)} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <PropArt prop={prop} x={front.hx} y={front.hy} t={t} c={c} sw={sw} />
      <circle cx={front.hx} cy={front.hy} r={5} fill={c(look.skin)} stroke={c(INK)} strokeWidth={sw * 0.8} />
    </g>
  );
};

export const SKINS = ["#C68A5E", "#A86E45", "#D9A17A", "#8A5434", "#E2B48E"];
const HAIRS = ["#2B1A10", "#3D2616", "#1C1410", "#5A3A1E"];

export const Character: React.FC<{
  x: number;
  /** Ground line (feet). */
  y: number;
  height?: number;
  costume?: Costume;
  pose?: Pose;
  expression?: Expression;
  hair?: Hair;
  prop?: Prop;
  facing?: 1 | -1;
  /** Pick skin/hair variety deterministically. */
  seed?: number;
  skin?: string;
  talking?: boolean;
  /** Frame offset for animation phase. */
  phase?: number;
  rim?: boolean;
  shadow?: boolean;
  opacity?: number;
}> = ({
  x,
  y,
  height = 260,
  costume = "worker",
  pose = "stand",
  expression = "neutral",
  hair = "short",
  prop = "none",
  facing = 1,
  seed = 0,
  skin,
  talking = false,
  phase = 0,
  rim = true,
  shadow = true,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const g = useGrade();
  const t = frame + phase + seed * 13;
  const look: Look = {
    ...COSTUMES[costume],
    skin: skin ?? SKINS[seed % SKINS.length],
    hair: COSTUMES[costume].wig ?? HAIRS[seed % HAIRS.length],
  };
  const s = height / 200;
  const w = 100 * s;
  const sw = 2.6;
  return (
    <svg
      width={w * 1.8}
      height={height * 1.25}
      viewBox="-40 -50 180 250"
      style={{ position: "absolute", left: x - w * 0.9, top: y - height * 1.25 + 0, overflow: "visible", opacity }}
    >
      {shadow ? <ellipse cx={50} cy={199} rx={34} ry={5} fill="#000" opacity={0.22} /> : null}
      <g transform={facing === -1 ? "translate(100 0) scale(-1 1)" : undefined}>
        {rim ? (
          <g transform="translate(-3 -1)" opacity={0.85}>
            <Figure look={look} pose={pose} expression={expression} hair={hair} prop={prop} t={t} talking={talking} mono={g.rim} sw={sw + 2} />
          </g>
        ) : null}
        <Figure look={look} pose={pose} expression={expression} hair={hair} prop={prop} t={t} talking={talking} sw={sw} />
      </g>
    </svg>
  );
};

/** A small crowd walking across, for life in the background. */
export const Passersby: React.FC<{ y: number; height?: number; count?: number; speed?: number; seed?: number; costumes?: Costume[] }> = ({
  y,
  height = 120,
  count = 4,
  speed = 1.2,
  seed = 1,
  costumes = ["citizen", "worker", "architect", "citizen"],
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const dir = (i + seed) % 2 === 0 ? 1 : -1;
        const span = 2300;
        const start = ((i * 577 + seed * 311) % span) - 200;
        const px = dir === 1 ? ((start + frame * speed * (0.8 + (i % 3) * 0.15)) % span) - 200 : span - 200 - ((start + frame * speed * (0.8 + (i % 3) * 0.15)) % span);
        return (
          <Character
            key={i}
            x={px}
            y={y + (i % 2) * 6}
            height={height}
            costume={costumes[i % costumes.length]}
            pose="walk"
            facing={dir as 1 | -1}
            seed={i + seed}
            hair={i % 3 === 0 ? "curly" : "short"}
            phase={i * 7}
          />
        );
      })}
    </>
  );
};
