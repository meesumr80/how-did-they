import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Graded, Letterbox, SANS, SERIF } from "../cinematic/look";
import { AqueductSet } from "../cinematic/three/AqueductSet";
import { ToonCharacter } from "../cinematic/toon/Toon";

/**
 * Style sample: outlined 2D cast + a 3D aqueduct set.
 *  1. 3D: glide along the water channel on top of the bridge
 *  2. 3D: crane out to reveal the bridge across the valley
 *  3. 2.5D: the outlined cast on a hillside in front of the 3D set
 *  4. 2D: the cast sheet, period costumes and poses
 */

export const STYLE_SAMPLE_DURATION = 780;

const Tag: React.FC<{ title: string; sub: string }> = ({ title, sub }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [6, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 90, top: 100, opacity: o, transform: `translateY(${(1 - o) * 10}px)`, background: "rgba(20,12,10,0.6)", padding: "16px 24px", borderRadius: 14, borderLeft: "5px solid #E2B354", color: "#FFF6E6" }}>
      <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 40 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, opacity: 0.85, marginTop: 4 }}>{sub}</div>
    </div>
  );
};

/** The surveyor's levelling table: a long wooden bench with a water groove on top. */
const Chorobates: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 300 }) => (
  <svg width={w} height={w * 0.3} viewBox="0 0 300 90" style={{ position: "absolute", left: x, top: y - w * 0.3, overflow: "visible" }}>
    {[24, 270].map((lx) => (
      <g key={lx}>
        <rect x={lx - 7} y={20} width={14} height={70} rx={3} fill="#8A5E36" stroke="#1E1A1C" strokeWidth={5} />
        <line x1={lx} y1={30} x2={lx + (lx < 150 ? 30 : -30)} y2={70} stroke="#1E1A1C" strokeWidth={4} />
      </g>
    ))}
    <rect x={4} y={8} width={292} height={20} rx={4} fill="#B07A48" stroke="#1E1A1C" strokeWidth={6} />
    <rect x={40} y={10} width={220} height={6} rx={3} fill="#5FB2D0" stroke="#1E1A1C" strokeWidth={2} />
  </svg>
);

/* 1 + 2: the 3D set on its own. */
const Channel: React.FC = () => (
  <Graded grade="golden">
    <AqueductSet move={{ from: { pos: [-92, DECK_EYE, 0], target: [-60, DECK_EYE - 1.2, 0] }, to: { pos: [-30, DECK_EYE + 3.5, 0.2], target: [10, DECK_EYE - 0.6, 0] }, dur: 180 }} />
    <Letterbox />
    <Tag title="3D set · inside the channel" sub="water flows on top of the bridge · camera glides along it" />
  </Graded>
);
const DECK_EYE = 31.2;

const Reveal: React.FC = () => (
  <Graded grade="golden">
    <AqueductSet move={{ from: { pos: [-20, 34, 8], target: [10, 30, 0] }, to: { pos: [70, 30, 130], target: [-10, 16, 0] }, dur: 200 }} />
    <Letterbox />
    <Tag title="3D set · the reveal" sub="crane out over the valley · golden-hour light, real perspective and shadows" />
  </Graded>
);

/* 3: outlined cast in front of the 3D set. */
const Composite: React.FC = () => {
  const frame = useCurrentFrame();
  const walkX = interpolate(frame, [0, 120], [2050, 1500], { extrapolateRight: "clamp" });
  return (
    <Graded grade="golden">
      <AqueductSet move={{ from: { pos: [48, 36, 120], target: [-6, 20, 0] }, to: { pos: [30, 35, 118], target: [-8, 20, 0] }, dur: 240 }} />
      {/* foreground hillside, drawn in 2D */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <path d="M -20 930 C 300 880 700 900 1100 905 C 1450 910 1700 890 1940 900 L 1940 1100 L -20 1100 Z" fill="#9A8A4E" stroke="#1E1A1C" strokeWidth={7} />
        <path d="M -20 960 C 400 930 900 950 1940 940 L 1940 1100 L -20 1100 Z" fill="#7E7240" />
        {[180, 520, 840, 1260, 1620].map((x) => (
          <path key={x} d={`M ${x} 925 l 8 -26 l 6 24 l 8 -18 l 4 20`} stroke="#4E5A2A" strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </svg>
      <Chorobates x={330} y={920} w={340} />
      <ToonCharacter x={300} y={920} height={330} costume="roman" hair="curly" hairColor="#2A1C14" skin="#D9A17A" pose="point" face="raised" talking seed={1} />
      <ToonCharacter x={760} y={925} height={300} costume="senator" hair="old" skin="#E8B48C" pose="hold" face="neutral" facing={-1} seed={2} />
      <ToonCharacter
        x={walkX}
        y={930}
        height={320}
        costume="romanWorker"
        hair="short"
        hairColor="#3D2616"
        skin="#B07A52"
        pose={frame < 120 ? "walk" : "stand"}
        face={frame < 120 ? "neutral" : "surprised"}
        facing={-1}
        seed={3}
      />
      <Letterbox />
      <Tag title="2.5D · cast in front of the 3D set" sub="outlined 2D characters, 3D background with a slow camera drift" />
    </Graded>
  );
};

/* 4: the cast sheet. */
const CastSheet: React.FC = () => (
  <Graded grade="day">
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #F2D7A6 0%, #E9C48A 62%, #B98E5A 62%, #A67C4C 100%)" }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: i * 170, top: 0, width: 12, height: 670, background: "rgba(120,80,40,0.12)" }} />
      ))}
    </AbsoluteFill>
    {/* stone bench */}
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <rect x={560} y={828} width={280} height={34} rx={6} fill="#D8C6A2" stroke="#1E1A1C" strokeWidth={7} />
      {[590, 780].map((x) => <rect key={x} x={x} y={860} width={34} height={86} fill="#C2AE88" stroke="#1E1A1C" strokeWidth={7} />)}
    </svg>
    <ToonCharacter x={230} y={950} height={340} costume="egyptian" hair="headcloth" skin="#8A5434" pose="hold" face="neutral" seed={4} />
    <ToonCharacter x={430} y={950} height={350} costume="roman" hair="curly" hairColor="#2A1C14" skin="#D9A17A" pose="talk" talking face="smile" seed={1} />
    <ToonCharacter x={680} y={950} height={340} costume="senator" hair="old" skin="#E8B48C" pose="sit" face="raised" seed={2} />
    <ToonCharacter x={1080} y={950} height={340} costume="romanWorker" hair="short" hairColor="#3D2616" skin="#B07A52" pose="walk" face="neutral" seed={3} />
    <ToonCharacter x={1420} y={950} height={350} costume="surgeon" hair="short" hairColor="#3D2616" skin="#EBC09C" pose="point" face="worried" facing={-1} seed={5} />
    {[
      [230, "Hauler", "Giza"],
      [430, "Surveyor", "Rome"],
      [700, "Senator", "Rome"],
      [1080, "Labourer", "Rome"],
      [1420, "Surgeon", "London 1840s"],
    ].map(([x, a, b]) => (
      <div key={a as string} style={{ position: "absolute", left: (x as number) - 120, width: 240, top: 975, textAlign: "center", color: "#2A211A" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 30 }}>{a}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, opacity: 0.75 }}>{b}</div>
      </div>
    ))}
    <Letterbox />
    <Tag title="Outlined cast" sub="bold outlines · flat colour · blinks, talks, walks, sits, points · period costumes" />
  </Graded>
);

export const StyleSample: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={180} name="3D channel">
      <Channel />
    </Sequence>
    <Sequence from={180} durationInFrames={210} name="3D reveal">
      <Reveal />
    </Sequence>
    <Sequence from={390} durationInFrames={240} name="2.5D composite">
      <Composite />
    </Sequence>
    <Sequence from={630} durationInFrames={150} name="Cast sheet">
      <CastSheet />
    </Sequence>
  </AbsoluteFill>
);
