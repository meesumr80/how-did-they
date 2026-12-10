import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../components/sfx";
import { Camera, Graded, Haze, Layer, type GradeName } from "../../cinematic/look";
import { Aqueduct, Cypress, ForegroundFoliage, Insula, Paving, Sky, StonePine, Temple, type SkyName } from "../../cinematic/world";
import { ToonCharacter } from "../../cinematic/toon/Toon";
import { AqueductSet, type CamMove } from "../../cinematic/three/AqueductSet";
import { Chorobates, Desk, Fountain, INK, OilLamp, Spring } from "./props";

type Cam = { from?: object; to?: object; dur?: number };

/* ------------------------------------------------------------------ */
/* 3D: the aqueduct bridge across the valley                           */
/* ------------------------------------------------------------------ */

export const DECK_EYE = 31.2;

export const MOVES: Record<string, CamMove> = {
  // Opening: low over the river, rising to reveal the bridge.
  hook: { from: { pos: [26, 16, 96], target: [-4, 20, 0] }, to: { pos: [95, 42, 150], target: [-10, 20, 0] }, dur: 330 },
  // Wide establishing drift.
  wide: { from: { pos: [70, 30, 130], target: [-10, 16, 0] }, to: { pos: [40, 34, 140], target: [-14, 18, 0] }, dur: 300 },
  // Pont du Gard hero: low angle from the riverbank, slow push.
  hero: { from: { pos: [44, 9, 86], target: [0, 18, 0] }, to: { pos: [36, 11, 74], target: [0, 19, 0] }, dur: 300 },
  // Up the side of the bridge to the channel.
  rise: { from: { pos: [30, 8, 52], target: [0, 18, 0] }, to: { pos: [10, 36, 26], target: [-6, 29, 0] }, dur: 300 },
  // On top: glide along the water channel.
  channel: { from: { pos: [-92, DECK_EYE, 0], target: [-60, DECK_EYE - 1.2, 0] }, to: { pos: [-30, DECK_EYE + 3.5, 0.2], target: [10, DECK_EYE - 0.6, 0] }, dur: 330 },
  // Ending: pull back from the channel into the sunset.
  outro: { from: { pos: [-20, 34, 8], target: [10, 30, 0] }, to: { pos: [80, 46, 150], target: [-10, 18, 0] }, dur: 360 },
};

export const BridgeShot: React.FC<{ move: keyof typeof MOVES; grade?: GradeName }> = ({ move, grade = "golden" }) => (
  <Graded grade={grade}>
    <Sfx name="river" volume={0.3} />
    <Sfx name="wind" volume={0.18} />
    <AqueductSet move={MOVES[move]} />
  </Graded>
);

/* ------------------------------------------------------------------ */
/* Rome: a street fountain                                             */
/* ------------------------------------------------------------------ */

export const RomeStreetShot: React.FC<{ grade?: GradeName; sky?: SkyName; cam?: Cam; people?: boolean }> = ({
  grade = "golden",
  sky = "golden",
  cam = { from: { zoom: 1.0, x: -40 }, to: { zoom: 1.06, x: 40 }, dur: 400 },
  people = true,
}) => {
  const frame = useCurrentFrame();
  const walk = interpolate(frame, [0, 400], [2100, 1260], { extrapolateRight: "clamp" });
  return (
    <Graded grade={grade}>
      <Sfx name="water" volume={0.3} />
      <Camera {...cam}>
        <Layer depth={0.05}>
          <Sky kind={sky} horizon={560} sunX={1500} sunY={260} />
        </Layer>
        <Layer depth={0.25}>
          <Temple x={1180} y={640} w={420} />
          <Insula x={120} y={640} w={300} floors={4} seed={2} />
          <Insula x={430} y={640} w={240} floors={3} color="#E3B98A" seed={5} />
          <Insula x={1640} y={640} w={280} floors={4} color="#CF9A6A" seed={7} />
          <Haze top={420} height={260} color="#FCE6C4" opacity={0.4} />
        </Layer>
        <Layer depth={0.6}>
          <Paving top={640} />
          <Fountain x={880} y={860} w={340} />
          <StonePine x={-60} y={700} h={360} />
        </Layer>
        {people ? (
          <Layer depth={0.7}>
            <ToonCharacter x={660} y={900} height={300} costume="romanWorker" hair="short" hairColor="#3D2616" skin="#B07A52" pose="hold" face="smile" seed={3} />
            <ToonCharacter x={1110} y={910} height={290} costume="roman" hair="curly" hairColor="#2A1C14" skin="#D9A17A" pose="talk" talking={false} facing={-1} seed={6} />
            <ToonCharacter x={walk} y={930} height={300} costume="senator" hair="old" skin="#E8B48C" pose="walk" facing={-1} seed={2} />
          </Layer>
        ) : null}
      </Camera>
    </Graded>
  );
};

/* ------------------------------------------------------------------ */
/* Countryside: hills, a distant arcade, and the surveyor              */
/* ------------------------------------------------------------------ */

export const CountryShot: React.FC<{
  grade?: GradeName;
  sky?: SkyName;
  cam?: Cam;
  /** Who stands in the foreground. */
  cast?: "surveyor" | "crew" | "none";
  spring?: boolean;
  arcade?: boolean;
  pour?: boolean;
}> = ({ grade = "golden", sky = "golden", cam = { from: { zoom: 1.0 }, to: { zoom: 1.05 }, dur: 360 }, cast = "surveyor", spring = false, arcade = true, pour = false }) => {
  const frame = useCurrentFrame();
  return (
    <Graded grade={grade}>
      <Sfx name="wind" volume={0.25} />
      <Camera {...cam}>
        <Layer depth={0.05}>
          <Sky kind={sky} horizon={560} sunX={420} sunY={260} />
        </Layer>
        <Layer depth={0.15}>
          <svg width={2400} height={700} viewBox="0 0 2400 700" style={{ position: "absolute", left: -240, top: 260 }}>
            <path d="M 0 260 Q 300 60 640 180 Q 900 270 1180 150 Q 1500 20 1800 170 Q 2100 300 2400 200 L 2400 700 L 0 700 Z" fill="#A6A08C" stroke={INK} strokeWidth={5} />
            <path d="M 0 360 Q 420 240 820 330 Q 1220 420 1640 300 Q 2000 210 2400 320 L 2400 700 L 0 700 Z" fill="#8E9A62" stroke={INK} strokeWidth={5} />
          </svg>
          {spring ? <Spring x={500} y={470} w={200} /> : null}
          <Haze top={380} height={240} color="#FCE6C4" opacity={0.45} />
        </Layer>
        <Layer depth={0.35}>
          {arcade ? <Aqueduct x={720} y={700} w={1100} h={210} /> : null}
          <Cypress x={600} y={720} h={170} />
          <Cypress x={1860} y={720} h={190} />
        </Layer>
        <Layer depth={0.7}>
          <svg width={2400} height={600} viewBox="0 0 2400 600" style={{ position: "absolute", left: -240, top: 760 }}>
            <path d="M 0 140 C 500 70 1100 120 1500 110 C 1900 100 2200 60 2400 80 L 2400 600 L 0 600 Z" fill="#9A8A4E" stroke={INK} strokeWidth={7} />
            <path d="M 0 210 C 600 170 1300 200 2400 170 L 2400 600 L 0 600 Z" fill="#7E7240" />
          </svg>
          {cast === "surveyor" ? (
            <>
              <Chorobates x={720} y={890} w={360} fill={pour ? Math.min(1, frame / 60) : 1} />
              <ToonCharacter x={560} y={905} height={330} costume="roman" hair="curly" hairColor="#2A1C14" skin="#D9A17A" pose="point" face="raised" seed={1} />
              {pour ? (
                <ToonCharacter x={1160} y={905} height={310} costume="romanWorker" hair="short" hairColor="#3D2616" skin="#B07A52" pose="hold" facing={-1} seed={3} />
              ) : null}
            </>
          ) : null}
          {cast === "crew" ? (
            <>
              <ToonCharacter x={420} y={905} height={320} costume="roman" hair="curly" hairColor="#2A1C14" skin="#D9A17A" pose="point" face="worried" seed={1} />
              <ToonCharacter x={700} y={910} height={300} costume="romanWorker" hair="short" hairColor="#3D2616" skin="#B07A52" pose="stand" face="worried" facing={-1} seed={3} />
            </>
          ) : null}
        </Layer>
        <Layer depth={1.25} dof={0.35}>
          <ForegroundFoliage side="right" color="#1E2E22" />
        </Layer>
      </Camera>
    </Graded>
  );
};

/* ------------------------------------------------------------------ */
/* Frontinus at his desk                                                */
/* ------------------------------------------------------------------ */

export const FrontinusShot: React.FC<{ cam?: Cam }> = ({ cam = { from: { zoom: 1.0 }, to: { zoom: 1.07 }, dur: 420 } }) => (
  <Graded grade="candle">
    <Camera {...cam}>
      <Layer depth={0.3}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #C9874E 0%, #A86A3C 70%, #6E4428 70%, #5A3620 100%)" }} />
        {/* fresco band + window */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 40, background: "#7E2E22", borderTop: `5px solid ${INK}`, borderBottom: `5px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 1280, top: 150, width: 300, height: 340, background: "linear-gradient(180deg,#9BC4D8,#F3D6A0)", border: `8px solid ${INK}`, borderRadius: "150px 150px 0 0" }} />
        {/* scroll shelves */}
        <svg width={420} height={420} viewBox="0 0 420 420" style={{ position: "absolute", left: 160, top: 170 }}>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={0} y={120 + r * 120} width={420} height={16} fill="#6E4428" stroke={INK} strokeWidth={5} />
              {Array.from({ length: 7 }).map((_, i) => (
                <circle key={i} cx={34 + i * 58} cy={92 + r * 120} r={24} fill={i % 3 === 0 ? "#E9D9B4" : "#F2E6C8"} stroke={INK} strokeWidth={4} />
              ))}
            </g>
          ))}
        </svg>
      </Layer>
      <Layer depth={0.7}>
        <Desk x={1000} y={930} w={560} />
        <OilLamp x={1180} y={712} s={1.1} />
        <ToonCharacter x={860} y={950} height={330} costume="senator" hair="old" skin="#E8B48C" pose="hold" face="raised" seed={2} />
      </Layer>
    </Camera>
  </Graded>
);

/* ------------------------------------------------------------------ */
/* A Roman road running to the horizon                                  */
/* ------------------------------------------------------------------ */

export const RoadShot: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Graded grade="golden">
      <Camera from={{ zoom: 1.0 }} to={{ zoom: 1.08 }} dur={300}>
        <Layer depth={0.05}>
          <Sky kind="golden" horizon={520} sunX={960} sunY={300} />
        </Layer>
        <Layer depth={0.3}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <path d="M -20 560 Q 480 480 960 540 Q 1440 600 1940 520 L 1940 1100 L -20 1100 Z" fill="#9A9A5E" stroke={INK} strokeWidth={6} />
            <path d="M 930 548 L 990 548 L 1500 1100 L 420 1100 Z" fill="#6E6A62" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            {Array.from({ length: 12 }).map((_, i) => {
              const k = ((i + (frame / 30) % 1) / 12) ** 2;
              const y = 552 + k * 540;
              return <line key={i} x1={960 - 30 - k * 520} y1={y} x2={960 + 30 + k * 520} y2={y} stroke="#4A4640" strokeWidth={2 + k * 6} />;
            })}
          </svg>
          {[300, 1600].map((x) => (
            <StonePine key={x} x={x} y={620} h={280} />
          ))}
        </Layer>
        <Layer depth={0.8}>
          <svg width={120} height={220} viewBox="0 0 120 220" style={{ position: "absolute", left: 1360, top: 720 }}>
            <rect x={20} y={20} width={80} height={190} rx={36} fill="#D8C6A2" stroke={INK} strokeWidth={7} />
            <text x={60} y={110} textAnchor="middle" fontFamily="serif" fontWeight={800} fontSize={34} fill={INK}>
              XII
            </text>
          </svg>
          <ToonCharacter x={700} y={1000} height={300} costume="romanWorker" hair="short" hairColor="#3D2616" skin="#B07A52" pose="walk" facing={1} seed={3} />
        </Layer>
      </Camera>
    </Graded>
  );
};
