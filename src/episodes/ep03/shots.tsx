import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease } from "../../lib/anim";
import { Sfx } from "../../components/sfx";
import { Camera, Graded, GodRays, Haze, Layer, type GradeName } from "../../cinematic/look";
import { Character, Passersby } from "../../cinematic/Character";
import { Paving, Sky } from "../../cinematic/world";
import {
  EdoRoom,
  Fog,
  GasLamp,
  HospitalFront,
  InstrumentCase,
  LyingPatient,
  MedievalRoom,
  OperatingTable,
  PeriodRoom,
  Snow,
  StPauls,
  Terraces,
  TheatreBackdrop,
  WinterCamp,
} from "../../cinematic/victorian";

type Cam = { from?: object; to?: object; dur?: number; delay?: number };

/* ------------------------------------------------------------------ */
/* London street, 1840s — fog, gas lamps, St Paul's                    */
/* ------------------------------------------------------------------ */

export const LondonStreetShot: React.FC<{ cam?: Cam; people?: boolean }> = ({ cam = { from: { x: -80, zoom: 1.04 }, to: { x: 60, zoom: 1.1 }, dur: 260 }, people = true }) => (
  <Graded grade="night">
    <Sfx name="wind" volume={0.25} />
    <Camera {...cam}>
      <Layer depth={0.05}>
        <Sky kind="dusk" horizon={560} sun={false} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,20,50,0.55), rgba(0,0,0,0))" }} />
      </Layer>
      <Layer depth={0.15}>
        <StPauls x={1320} y={600} h={420} color="#4A4460" />
        <Terraces y={620} h={300} color="#4A3A44" seed={7} lit={0.15} x0={-300} />
        <Haze top={420} height={260} color="#B8A6B8" opacity={0.5} />
      </Layer>
      <Layer depth={0.5}>
        <Terraces y={840} h={520} seed={2} lit={0.45} />
        <Fog top={600} height={300} opacity={0.45} />
      </Layer>
      <Layer depth={0.8}>
        <Paving top={840} color="#4A4650" />
        <GasLamp x={360} y={860} h={400} />
        <GasLamp x={1500} y={860} h={400} />
        {people ? <Passersby y={880} height={170} count={4} speed={1.1} seed={3} costumes={["surgeon", "student", "dentist", "student"]} /> : null}
      </Layer>
      <Layer depth={1.2}>
        <Fog top={820} height={300} opacity={0.35} color="#9A90A0" />
      </Layer>
    </Camera>
  </Graded>
);

/* ------------------------------------------------------------------ */
/* Operating theatre (London) / Ether Dome (Boston)                    */
/* ------------------------------------------------------------------ */

export type PatientState = "awake" | "squirm" | "asleep" | "none";

export const TheatreShot: React.FC<{
  variant?: "london" | "boston";
  grade?: GradeName;
  patient?: PatientState;
  surgeon?: boolean;
  assistants?: "none" | "stand" | "hold";
  ether?: boolean;
  react?: "none" | "lean" | "laugh";
  walkIn?: boolean;
  cam?: Cam;
  surgeonPose?: "stand" | "point" | "hold" | "think";
  surgeonProp?: "none" | "watch";
}> = ({
  variant = "london",
  grade,
  patient = "awake",
  surgeon = true,
  assistants = "none",
  ether = false,
  react = "none",
  walkIn = false,
  cam = { from: { zoom: 1.02, focus: 0.9 }, to: { zoom: 1.08, focus: 0.9 }, dur: 300 },
  surgeonPose = "stand",
  surgeonProp = "none",
}) => {
  const g: GradeName = grade ?? (variant === "boston" ? "ether" : "gaslight");
  return (
    <Graded grade={g}>
      <Camera {...cam}>
        <Layer depth={0.35} dof={0.5}>
          <TheatreBackdrop variant={variant} react={react} />
        </Layer>
        <Layer depth={0.5}>
          <GodRays x={960} y={-80} color={variant === "boston" ? "#FFF6DA" : "#FFE2A8"} opacity={0.14} />
        </Layer>
        <Layer depth={0.9}>
          {/* people behind the table */}
          {surgeon ? (
            walkIn ? (
              <WalkIn />
            ) : (
              <Character x={1130} y={850} height={330} costume="surgeon" pose={surgeonPose} prop={surgeonProp} seed={2} hair="grey" facing={-1} expression="thinking" />
            )
          ) : null}
          {assistants !== "none" ? (
            <>
              <Character x={760} y={850} height={300} costume="student" pose={assistants === "hold" ? "restrain" : "stand"} seed={4} facing={1} expression="worried" />
              <Character x={1290} y={850} height={300} costume="student" pose={assistants === "hold" ? "restrain" : "stand"} seed={1} hair="curly" facing={-1} expression="worried" />
            </>
          ) : null}
          {ether ? <Character x={700} y={850} height={310} costume="dentist" pose="hold" prop="flask" seed={3} hair="short" facing={1} expression="thinking" /> : null}
          <OperatingTable x={960} y={760} w={520} />
          {patient !== "none" ? <LyingPatient x={990} y={770} asleep={patient === "asleep" ? 1 : 0} squirm={patient === "squirm" ? 1 : 0} worried={patient !== "asleep"} /> : null}
          <InstrumentCase x={1560} y={900} />
        </Layer>
        <Layer depth={1.3} dof={0.4}>
          {/* out-of-focus heads in the front row */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            {[120, 300, 1650, 1820].map((x, i) => (
              <g key={x} fill="#120C10">
                <circle cx={x} cy={990 - (i % 2) * 20} r={80} />
                <rect x={x - 130} y={1040 - (i % 2) * 20} width={260} height={200} rx={90} />
              </g>
            ))}
          </svg>
        </Layer>
      </Camera>
    </Graded>
  );
};

const WalkIn: React.FC = () => {
  // The surgeon walks in from the right and stops at the table.
  const frame = useCurrentFrame();
  const k = ease(frame, 0, 80);
  return (
    <Character x={1760 - 630 * k} y={850} height={330} costume="surgeon" pose={k < 0.98 ? "walk" : "stand"} seed={2} hair="grey" facing={-1} expression="neutral" />
  );
};

/* ------------------------------------------------------------------ */
/* Interiors                                                           */
/* ------------------------------------------------------------------ */

/** Samuel Pepys at his diary (1658) or at his anniversary "stone feast". */
export const PepysShot: React.FC<{ feast?: boolean; cam?: Cam }> = ({ feast = false, cam = { from: { zoom: 1.02 }, to: { zoom: 1.08 }, dur: 300 } }) => (
  <Graded grade="candle">
    <Camera {...cam}>
      <Layer depth={0.4}>
        <PeriodRoom wall="#6A3A2E" panel="#55302A" feast={feast} desk={!feast} candleX={feast ? 1300 : 1240} />
      </Layer>
      <Layer depth={0.9}>
        {feast ? (
          <>
            <Character x={760} y={900} height={290} costume="gent" pose="cheer" seed={2} hair="long" expression="happy" />
            <Character x={1120} y={900} height={270} costume="lady" pose="stand" seed={4} hair="bun" facing={-1} expression="happy" />
            <Character x={1440} y={900} height={280} costume="gent" pose="hold" prop="bottle" seed={1} hair="curly" facing={-1} expression="happy" />
          </>
        ) : (
          <Character x={1180} y={930} height={330} costume="gent" pose="write" prop="quill" seed={2} hair="long" facing={-1} expression="thinking" />
        )}
      </Layer>
    </Camera>
  </Graded>
);

/** Frances Burney writing her letter (1812), candlelit Regency room. */
export const BurneyShot: React.FC<{ cam?: Cam; writing?: boolean }> = ({ cam = { from: { zoom: 1.04, x: -40 }, to: { zoom: 1.12, x: 40 }, dur: 360 }, writing = true }) => (
  <Graded grade="candle">
    <Sfx name="paper" volume={0.3} />
    <Camera {...cam}>
      <Layer depth={0.4}>
        <PeriodRoom wall="#56687A" panel="#46566A" />
      </Layer>
      <Layer depth={0.9}>
        <Character x={1200} y={930} height={330} costume="lady" pose={writing ? "write" : "stand"} prop={writing ? "quill" : "none"} seed={4} hair="bun" facing={-1} expression="thinking" />
      </Layer>
    </Camera>
  </Graded>
);

/** Medieval physician with the soporific sponge. */
export const SpongeShot: React.FC = () => (
  <Graded grade="fresco">
    <Camera from={{ zoom: 1.02 }} to={{ zoom: 1.08 }} dur={300}>
      <Layer depth={0.4}>
        <MedievalRoom />
      </Layer>
      <Layer depth={0.9}>
        <Character x={820} y={930} height={330} costume="monk" pose="hold" prop="sponge" seed={2} hair="grey" facing={1} expression="thinking" />
        <Character x={1120} y={930} height={300} costume="worker" pose="stand" seed={3} facing={-1} expression="worried" />
      </Layer>
    </Camera>
  </Graded>
);

/** Larrey on a winter battlefield (Eylau, 1807). */
export const WinterShot: React.FC<{ cam?: Cam }> = ({ cam = { from: { zoom: 1.02, x: -40 }, to: { zoom: 1.08, x: 40 }, dur: 300 } }) => (
  <Graded grade="winter">
    <Sfx name="wind" volume={0.45} />
    <Camera {...cam}>
      <Layer depth={0.3}>
        <WinterCamp />
      </Layer>
      <Layer depth={0.5}>
        <Snow count={60} speed={0.6} />
      </Layer>
      <Layer depth={0.9}>
        <Character x={620} y={900} height={300} costume="soldier" pose="walk" seed={1} facing={1} expression="worried" />
        <Character x={960} y={900} height={330} costume="soldier" pose="point" seed={2} hair="grey" facing={1} expression="thinking" />
        <Character x={1330} y={900} height={300} costume="soldier" pose="stand" seed={4} facing={-1} expression="worried" />
      </Layer>
      <Layer depth={1.3} dof={0.4}>
        <Snow count={40} speed={1.4} />
      </Layer>
    </Camera>
  </Graded>
);

/** Hanaoka Seishū, Edo Japan 1804. */
export const JapanShot: React.FC = () => (
  <Graded grade="edo">
    <Camera from={{ zoom: 1.02 }} to={{ zoom: 1.08 }} dur={300}>
      <Layer depth={0.4}>
        <EdoRoom />
      </Layer>
      <Layer depth={0.9}>
        <Character x={720} y={900} height={320} costume="physician" pose="hold" prop="beaker" seed={2} hair="bun" facing={1} expression="thinking" />
        {/* low futon */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={760} y={860} width={640} height={50} rx={14} fill="#E9E2D2" stroke="#2A1C14" strokeWidth={4} />
        </svg>
        <LyingPatient x={1100} y={870} asleep={1} skin="#E2B48E" />
      </Layer>
    </Camera>
  </Graded>
);

/** Massachusetts General Hospital from outside, 1846. */
export const HospitalShot: React.FC<{ cam?: Cam }> = ({ cam = { from: { zoom: 1.02, y: -20 }, to: { zoom: 1.1, y: 0 }, dur: 300 } }) => (
  <Graded grade="day">
    <Camera {...cam}>
      <Layer depth={0.05}>
        <Sky kind="day" horizon={620} sunX={1500} sunY={220} />
      </Layer>
      <Layer depth={0.6}>
        <HospitalFront x={960} y={800} w={1100} name="MASSACHUSETTS GENERAL HOSPITAL" dome />
      </Layer>
      <Layer depth={0.85}>
        <Paving top={800} color="#8A847A" />
        <Passersby y={900} height={150} count={3} speed={1} seed={5} costumes={["dentist", "surgeon", "student"]} />
      </Layer>
    </Camera>
  </Graded>
);
