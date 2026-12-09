import React from "react";
import { C } from "../theme";

/* All art is flat 2D SVG in the channel palette, drawn from scratch. */

type SvgProps = { width?: number; style?: React.CSSProperties };

/** Stepped pyramid. `build` 0..1 reveals courses from the bottom. */
export const Pyramid: React.FC<SvgProps & { build?: number; courses?: number }> = ({
  width = 600,
  build = 1,
  courses = 14,
  style,
}) => {
  const h = width * 0.62;
  const top = h * (1 - build);
  const hw = (top / h) * (width / 2);
  const m = width / 2;
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={style}>
      <polygon points={`${m - hw},${top} ${m + hw},${top} ${width},${h} 0,${h}`} fill={C.stone} />
      <polygon points={`${m},${top} ${m + hw},${top} ${width},${h} ${m},${h}`} fill={C.stoneDark} opacity={0.55} />
      {Array.from({ length: courses }).map((_, i) => {
        const y = (h / courses) * (i + 1);
        if (y < top) return null;
        const half = (y / h) * (width / 2);
        return <line key={i} x1={m - half} y1={y} x2={m + half} y2={y} stroke={C.ink} strokeOpacity={0.18} strokeWidth={2} />;
      })}
    </svg>
  );
};

export const Block: React.FC<SvgProps & { label?: string; color?: string }> = ({ width = 260, label, color = C.stone, style }) => {
  const h = width * 0.62;
  return (
    <svg width={width} height={h} viewBox="0 0 100 62" style={style}>
      <rect x={2} y={2} width={96} height={58} rx={3} fill={color} stroke={C.ink} strokeWidth={2} />
      <path d="M 10 20 L 40 18 M 55 40 L 88 42 M 20 48 L 34 47" stroke={C.ink} strokeOpacity={0.25} strokeWidth={1.5} />
      {label ? (
        <text x={50} y={38} textAnchor="middle" fontSize={14} fontWeight={800} fontFamily="sans-serif" fill={C.ink}>
          {label}
        </text>
      ) : null}
    </svg>
  );
};

export const Car: React.FC<SvgProps> = ({ width = 260, style }) => (
  <svg width={width} height={width * 0.5} viewBox="0 0 100 50" style={style}>
    <path d="M 6 34 L 10 22 Q 14 16 22 16 L 34 16 L 44 6 L 70 6 L 82 18 L 92 22 Q 96 24 96 30 L 96 36 L 6 36 Z" fill={C.nile} stroke={C.ink} strokeWidth={2} />
    <path d="M 47 9 L 58 9 L 58 17 L 39 17 Z M 61 9 L 69 9 L 77 17 L 61 17 Z" fill={C.nileLight} />
    <circle cx={26} cy={38} r={8} fill={C.ink} />
    <circle cx={76} cy={38} r={8} fill={C.ink} />
    <circle cx={26} cy={38} r={3} fill={C.stone} />
    <circle cx={76} cy={38} r={3} fill={C.stone} />
  </svg>
);

/**
 * Egyptian worker character: skin, dark hair, white kilt (shendyt).
 * `lean` in degrees; `armOut` reaches back (to the left) holding a hauling rope; the figure faces right.
 * `color` overrides the skin tone (e.g. for the tomb-painting style).
 */
export const Person: React.FC<SvgProps & { lean?: number; color?: string; armOut?: boolean; flip?: boolean; step?: number }> = ({
  width = 60,
  lean = 0,
  color = "#B5713F",
  armOut,
  flip,
  step,
  style,
}) => {
  const skin = color;
  const line = C.ink;
  const swing = step === undefined ? 0 : Math.sin(step) * 16;
  return (
    <svg width={width} height={width * 2} viewBox="0 0 30 60" style={{ overflow: "visible", ...style }}>
      <g transform={`${flip ? "translate(30 0) scale(-1 1) " : ""}rotate(${lean} 15 58)`}>
        {/* legs */}
        <g transform={`rotate(${swing} 13 40)`}>
          <path d="M 12 40 L 11 57" stroke={skin} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M 9 58 L 14 58" stroke={line} strokeWidth={2} strokeLinecap="round" />
        </g>
        <g transform={`rotate(${-swing} 17 40)`}>
          <path d="M 18 40 L 20 57" stroke={skin} strokeWidth={4.2} strokeLinecap="round" opacity={0.9} />
          <path d="M 18 58 L 23 58" stroke={line} strokeWidth={2} strokeLinecap="round" />
        </g>
        {/* back arm */}
        {armOut ? (
          <path d="M 17 19 L 10 25 L 2 26" stroke={skin} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.85} />
        ) : (
          <path d="M 18 19 L 21 33" stroke={skin} strokeWidth={3.4} strokeLinecap="round" opacity={0.85} />
        )}
        {/* torso */}
        <path d="M 10 17 Q 15 14 20 17 L 19.5 33 L 10.5 33 Z" fill={skin} stroke={line} strokeWidth={1} />
        {/* kilt */}
        <path d="M 9.5 32 L 20.5 32 L 22 43 L 8 43 Z" fill="#F4ECD8" stroke={line} strokeWidth={1} />
        <line x1={9.5} y1={33.5} x2={20.5} y2={33.5} stroke={C.accent} strokeWidth={1.6} />
        {/* head */}
        <circle cx={15} cy={9} r={6} fill={skin} stroke={line} strokeWidth={1} />
        <path d="M 9 9 Q 9 2.5 15 2.5 Q 21 2.5 21 8 L 18 7 Q 13 6 11 11 Z" fill={C.ink} />
        <circle cx={18.6} cy={9.4} r={0.9} fill={C.ink} />
        {/* front arm */}
        {armOut ? (
          <path d="M 13 19 L 7 27 L -1 28" stroke={skin} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ) : (
          <path d="M 12 19 L 9 33" stroke={skin} strokeWidth={3.6} strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

/** Wooden sledge with a block on it. */
export const Sledge: React.FC<SvgProps & { load?: React.ReactNode; withBlock?: boolean }> = ({
  width = 420,
  withBlock = true,
  style,
}) => (
  <svg width={width} height={width * 0.5} viewBox="0 0 200 100" style={style}>
    {withBlock ? (
      <>
        <rect x={40} y={12} width={130} height={62} rx={3} fill={C.stone} stroke={C.ink} strokeWidth={2.5} />
        <path d="M 55 30 L 100 28 M 110 55 L 160 57" stroke={C.ink} strokeOpacity={0.25} strokeWidth={2} />
      </>
    ) : null}
    <rect x={28} y={74} width={152} height={8} fill="#8A5A33" stroke={C.ink} strokeWidth={2} />
    <path d="M 18 92 Q 8 92 10 80 L 16 78 L 22 90 L 186 90 L 186 96 L 24 96 Q 14 96 18 92 Z" fill="#6E4524" stroke={C.ink} strokeWidth={2} />
    <line x1={60} y1={82} x2={60} y2={90} stroke={C.ink} strokeWidth={3} />
    <line x1={150} y1={82} x2={150} y2={90} stroke={C.ink} strokeWidth={3} />
  </svg>
);

/** Egyptian river boat with a sail. */
export const Boat: React.FC<SvgProps & { cargo?: boolean }> = ({ width = 260, cargo = true, style }) => (
  <svg width={width} height={width * 0.75} viewBox="0 0 100 75" style={style}>
    <line x1={50} y1={8} x2={50} y2={52} stroke={C.ink} strokeWidth={2.5} />
    <path d="M 52 10 L 80 16 L 80 44 L 52 48 Z" fill={C.white} stroke={C.ink} strokeWidth={2} />
    {cargo ? <rect x={22} y={40} width={22} height={14} fill={C.stone} stroke={C.ink} strokeWidth={1.5} /> : null}
    <path d="M 4 50 Q 50 70 96 50 L 90 60 Q 50 74 10 60 Z" fill="#8A5A33" stroke={C.ink} strokeWidth={2} />
  </svg>
);

/** Wheel, optionally cracked. */
export const Wheel: React.FC<SvgProps & { crack?: number }> = ({ width = 200, crack = 0, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <circle cx={50} cy={50} r={44} fill="none" stroke="#6E4524" strokeWidth={9} />
    {[0, 45, 90, 135].map((a) => (
      <line key={a} x1={50} y1={50} x2={50 + 42 * Math.cos((a * Math.PI) / 180)} y2={50 + 42 * Math.sin((a * Math.PI) / 180)} stroke="#6E4524" strokeWidth={6} transform={`rotate(0)`} />
    ))}
    {[0, 45, 90, 135].map((a) => (
      <line key={`o${a}`} x1={50} y1={50} x2={50 - 42 * Math.cos((a * Math.PI) / 180)} y2={50 - 42 * Math.sin((a * Math.PI) / 180)} stroke="#6E4524" strokeWidth={6} />
    ))}
    <circle cx={50} cy={50} r={9} fill={C.ink} />
    {crack > 0 ? (
      <path
        d="M 58 8 L 52 24 L 62 34 L 50 50"
        fill="none"
        stroke={C.accent}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="80"
        strokeDashoffset={80 * (1 - crack)}
      />
    ) : null}
  </svg>
);

export const Chisel: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <rect x={44} y={10} width={12} height={50} rx={3} fill="#8A5A33" stroke={C.ink} strokeWidth={2} />
    <path d="M 44 60 L 56 60 L 54 88 L 50 94 L 46 88 Z" fill="#9A9A9A" stroke={C.ink} strokeWidth={2} />
  </svg>
);

export const Pulley: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <line x1={50} y1={4} x2={50} y2={30} stroke={C.ink} strokeWidth={4} />
    <circle cx={50} cy={46} r={18} fill="none" stroke={C.ink} strokeWidth={6} />
    <circle cx={50} cy={46} r={4} fill={C.ink} />
    <line x1={32} y1={46} x2={32} y2={94} stroke="#8A5A33" strokeWidth={4} />
    <line x1={68} y1={46} x2={68} y2={80} stroke="#8A5A33" strokeWidth={4} />
    <rect x={58} y={78} width={20} height={16} fill={C.stone} stroke={C.ink} strokeWidth={2} />
  </svg>
);

export const Scroll: React.FC<SvgProps> = ({ width = 220, style }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 100 80" style={style}>
    <rect x={12} y={10} width={76} height={60} fill="#E9D49A" stroke={C.ink} strokeWidth={2} />
    <rect x={6} y={6} width={10} height={68} rx={5} fill="#C9A85F" stroke={C.ink} strokeWidth={2} />
    <rect x={84} y={6} width={10} height={68} rx={5} fill="#C9A85F" stroke={C.ink} strokeWidth={2} />
    {[22, 32, 42, 52, 60].map((y, i) => (
      <line key={y} x1={24} y1={y} x2={i % 2 ? 66 : 76} y2={y} stroke={C.ink} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="4 3" />
    ))}
  </svg>
);

export const Painting: React.FC<SvgProps> = ({ width = 220, style }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 100 80" style={style}>
    <rect x={4} y={4} width={92} height={72} fill="#E7C98F" stroke={C.ink} strokeWidth={2} />
    <rect x={56} y={18} width={22} height={38} fill={C.stoneDark} />
    <rect x={50} y={56} width={34} height={5} fill="#6E4524" />
    {[14, 24, 34].map((x) => (
      <circle key={x} cx={x} cy={44} r={3} fill={C.ink} />
    ))}
    <line x1={10} y1={50} x2={50} y2={58} stroke={C.ink} strokeWidth={1.5} />
    <path d="M 86 50 Q 90 56 86 62" stroke={C.nile} strokeWidth={2} fill="none" />
  </svg>
);

export const SandTray: React.FC<SvgProps> = ({ width = 220, style }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 100 80" style={style}>
    <path d="M 6 40 L 94 40 L 86 66 L 14 66 Z" fill="#B8B8B8" stroke={C.ink} strokeWidth={2} />
    <path d="M 10 42 Q 50 34 90 42 L 88 48 L 12 48 Z" fill={C.sand} />
    <rect x={40} y={26} width={20} height={12} fill={C.stone} stroke={C.ink} strokeWidth={1.5} />
    <path d="M 70 10 Q 74 18 70 24 Q 66 18 70 10 Z" fill={C.nile} />
  </svg>
);

export const Bread: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <path d="M 16 60 Q 16 30 50 30 Q 84 30 84 60 Z" fill="#C98B46" stroke={C.ink} strokeWidth={2.5} />
    <rect x={14} y={60} width={72} height={10} rx={4} fill="#A8702F" stroke={C.ink} strokeWidth={2.5} />
    <path d="M 34 40 L 40 48 M 50 37 L 54 46 M 64 40 L 68 48" stroke={C.ink} strokeWidth={2} />
  </svg>
);

export const Bone: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <g transform="rotate(-30 50 50)">
      <rect x={22} y={44} width={56} height={12} fill={C.white} stroke={C.ink} strokeWidth={2.5} />
      {[
        [22, 42],
        [22, 58],
        [78, 42],
        [78, 58],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill={C.white} stroke={C.ink} strokeWidth={2.5} />
      ))}
      <rect x={24} y={46} width={52} height={8} fill={C.white} />
    </g>
  </svg>
);

export const Tomb: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <path d="M 14 84 L 22 40 L 78 40 L 86 84 Z" fill={C.stone} stroke={C.ink} strokeWidth={2.5} />
    <rect x={42} y={58} width={16} height={26} fill={C.ink} />
    <line x1={8} y1={84} x2={92} y2={84} stroke={C.ink} strokeWidth={3} />
  </svg>
);

export const Alien: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <ellipse cx={50} cy={58} rx={40} ry={12} fill={C.stoneDark} stroke={C.ink} strokeWidth={2.5} />
    <path d="M 30 52 Q 50 20 70 52 Z" fill={C.nileLight} stroke={C.ink} strokeWidth={2.5} />
    {[24, 50, 76].map((x) => (
      <circle key={x} cx={x} cy={62} r={3} fill={C.white} />
    ))}
  </svg>
);

export const Whip: React.FC<SvgProps> = ({ width = 180, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <line x1={20} y1={80} x2={40} y2={56} stroke="#6E4524" strokeWidth={7} strokeLinecap="round" />
    <path d="M 40 56 Q 70 20 88 40 Q 70 30 58 54" fill="none" stroke={C.ink} strokeWidth={3} />
  </svg>
);

/** Seated colossal statue silhouette (for the tomb-painting redraw). */
export const Statue: React.FC<SvgProps> = ({ width = 240, style }) => (
  <svg width={width} height={width * 1.5} viewBox="0 0 100 150" style={style}>
    <path d="M 40 12 Q 50 2 60 12 L 62 34 L 38 34 Z" fill={C.stoneDark} stroke={C.ink} strokeWidth={2} />
    <path d="M 34 34 L 66 34 L 70 90 L 94 92 L 94 146 L 30 146 L 28 90 Z" fill={C.stone} stroke={C.ink} strokeWidth={2} />
    <line x1={70} y1={92} x2={70} y2={146} stroke={C.ink} strokeOpacity={0.4} strokeWidth={2} />
  </svg>
);

/** Jar tilted to pour; `flow` 0..1 shows the water stream. */
export const PouringJar: React.FC<SvgProps & { flow?: number }> = ({ width = 120, flow = 1, style }) => (
  <svg width={width} height={width * 1.6} viewBox="0 0 60 96" style={style}>
    <g transform="rotate(55 30 26)">
      <path d="M 20 10 L 40 10 L 38 16 Q 50 28 40 44 L 20 44 Q 10 28 22 16 Z" fill="#B5643A" stroke={C.ink} strokeWidth={2} />
    </g>
    <path
      d={`M 48 40 Q 50 ${40 + 50 * flow} 46 ${40 + 54 * flow}`}
      stroke={C.nile}
      strokeWidth={5}
      fill="none"
      strokeLinecap="round"
      opacity={flow > 0 ? 1 : 0}
    />
  </svg>
);

export const Clock: React.FC<SvgProps & { t: number }> = ({ width = 300, t, style }) => {
  const a = t * 360 * 4;
  return (
    <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
      <circle cx={50} cy={50} r={44} fill={C.white} stroke={C.ink} strokeWidth={4} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={50} y1={10} x2={50} y2={16} stroke={C.ink} strokeWidth={2.5} transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <line x1={50} y1={50} x2={50} y2={22} stroke={C.accent} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${a} 50 50)`} />
      <line x1={50} y1={50} x2={50} y2={30} stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${a / 12} 50 50)`} />
      <circle cx={50} cy={50} r={4} fill={C.ink} />
    </svg>
  );
};

export const Compass: React.FC<SvgProps & { spin: number }> = ({ width = 320, spin, style }) => (
  <svg width={width} height={width} viewBox="0 0 100 100" style={style}>
    <circle cx={50} cy={50} r={46} fill={C.white} stroke={C.ink} strokeWidth={3} />
    <text x={50} y={16} textAnchor="middle" fontSize={11} fontWeight={800} fontFamily="sans-serif" fill={C.accent}>
      N
    </text>
    <g transform={`rotate(${spin} 50 50)`}>
      <path d="M 50 20 L 56 50 L 50 80 L 44 50 Z" fill={C.ink} />
      <path d="M 50 20 L 56 50 L 44 50 Z" fill={C.accent} />
    </g>
    <circle cx={50} cy={50} r={4} fill={C.white} stroke={C.ink} />
  </svg>
);
