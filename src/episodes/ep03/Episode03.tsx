import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { FONT, VIDEO } from "../../theme";
import { ease, pop } from "../../lib/anim";
import { Beat, Scene, makeCueFrame } from "../../lib/timeline";
import { Sfx } from "../../components/sfx";
import { Graded, Letterbox } from "../../cinematic/look";
import {
  Callout,
  CineBadge,
  CineBug,
  CineCaptions,
  CineChapter,
  CineQuestion,
  CineRecap,
  CineSource,
  DocCard,
  GLASS,
  GOLD,
  NextCard,
  TitlePanel,
} from "../../cinematic/overlays";
import { LabBackdrop, Microscope, Thermometer } from "../../cinematic/science";
import { Apothecary, ArmPressure, AtlanticMap, BodyZones, Clipping, DoseDial, Gauge, Germs, PocketWatch, Timeline } from "../../cinematic/victorian";
import { BurneyShot, HospitalShot, JapanShot, LondonStreetShot, PepysShot, SpongeShot, TheatreShot, WinterShot } from "./shots";
import { CUES } from "./captions";

const c = makeCueFrame(CUES, VIDEO.fps);
const d = (n: number, from: number) => c(n) - c(from);

const AUDIO_FRAMES = Math.ceil((CUES[CUES.length - 1].endMs / 1000) * VIDEO.fps);
export const EP03_DURATION = AUDIO_FRAMES + 2 * VIDEO.fps;

const useT = (a: number, b: number) => {
  const frame = useCurrentFrame();
  return ease(frame, a, Math.max(1, b - a));
};

const Dim: React.FC<{ o?: number }> = ({ o = 0.45 }) => <AbsoluteFill style={{ background: `rgba(10,8,14,${o})` }} />;

/* ---------- small overlay helpers ---------- */

/** Row of glass pills that pop in one after another. */
const Pills: React.FC<{ items: { t: string; at: number; color?: string }[]; y?: number }> = ({ items, y = 700 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 30 }}>
      {items.map((it) => {
        const o = ease(frame, it.at, 12);
        return (
          <React.Fragment key={it.t}>
            <Sfx name="pop" at={it.at} volume={0.4} />
            <div style={{ opacity: o, translate: `0 ${(1 - o) * 30}px`, background: GLASS, borderRadius: 16, padding: "16px 30px", borderTop: `4px solid ${it.color ?? GOLD}`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, color: "#FFF7E8" }}>
              {it.t}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Rubber-stamp verdict. */
const Stamp: React.FC<{ text: string; at: number; x: number; y: number; color?: string; size?: number }> = ({ text, at, x, y, color = "#FF6B5A", size = 70 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, at, 10);
  return (
    <>
      <Sfx name="stamp" at={at} volume={0.6} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          translate: "-50% -50%",
          rotate: "-12deg",
          scale: String(s > 0 ? 1.6 - 0.6 * Math.min(1, s) : 0),
          opacity: Math.min(1, s),
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: 4,
          color,
          border: `8px solid ${color}`,
          borderRadius: 14,
          padding: "6px 26px",
          background: "rgba(20,10,10,0.72)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </>
  );
};

/** A vertical list of labels at the right of the frame. */
const SideList: React.FC<{ items: { t: string; at: number }[]; x?: number; y?: number; color?: string }> = ({ items, x = 1180, y = 300, color = "#7CE0A3" }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {items.map((it) => {
        const o = ease(frame, it.at, 12);
        return (
          <React.Fragment key={it.t}>
            <Sfx name="pop" at={it.at} volume={0.35} />
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22, opacity: o, translate: `${(1 - o) * 30}px 0` }}>
              <div style={{ width: 22, height: 22, borderRadius: 999, background: color, border: "3px solid #0B0F14" }} />
              <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 42, color: "#FFF7E8" }}>{it.t}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ---------- composite beats ---------- */

const WatchBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <TheatreShot patient="awake" cam={{ from: { zoom: 1.12, x: -60, focus: 0.9 }, to: { zoom: 1.16, x: -60, focus: 0.9 } }} />
      <Dim o={0.35} />
      <div style={{ opacity: ease(frame, d(7, 5), 15) }}>
        <PocketWatch x={1420} y={470} size={420} seconds={frame / fps} label="EVERY SECOND COUNTS" />
      </div>
      <Sfx name="clock" at={d(7, 5)} volume={0.35} duration={d(8, 5) - d(7, 5)} />
      <TitlePanel text="No **anesthetic**" delay={0} />
      <TitlePanel text="No painkiller **worth the name**" y={210} size={34} delay={d(6, 5)} />
    </>
  );
};

const MythBeat: React.FC = () => (
  <>
    <TheatreShot patient="none" surgeon={false} cam={{ from: { zoom: 1.06 } }} />
    <Dim o={0.5} />
    <Clipping headline="THE FASTEST KNIFE IN LONDON" sub="…a leg off, and two of his assistant's fingers with it" x={960} y={450} w={1040} />
    <Stamp text="LEGEND" at={d(11, 9)} x={1300} y={640} />
    <CineSource text="the story is first found in Richard Gordon, Great Medical Disasters (1983)" delay={d(11, 9) + 10} />
  </>
);

const SpeedTruthBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <TheatreShot patient="awake" surgeonProp="watch" surgeonPose="hold" cam={{ from: { zoom: 1.04 }, to: { zoom: 1.1 } }} />
      <Dim o={0.25} />
      <TitlePanel text="The truth behind it is **real**" delay={0} />
      <div style={{ opacity: ease(frame, d(13, 12), 15) }}>
        <PocketWatch x={1520} y={430} size={320} seconds={frame / fps} />
      </div>
      <TitlePanel text="Before **1846**: speed was the surgeon's most important skill" y={220} size={32} delay={d(13, 12)} />
    </>
  );
};

const BodyBeat: React.FC<{ start: number }> = ({ start }) => {
  const show = useT(0, 20);
  const nogo = useT(d(19, start), d(19, start) + 30);
  const edges = useT(d(20, start), d(20, start) + 30);
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#2A2430" />
      <BodyZones show={show} nogo={start <= 19 ? nogo : 1} edges={start >= 20 ? edges : 0} x={start >= 20 ? 640 : 960} y={520} />
    </Graded>
  );
};

const GaugeBeat: React.FC = () => {
  const move = useT(10, d(35, 33));
  return (
    <>
      <TheatreShot patient="squirm" assistants="stand" cam={{ from: { zoom: 1.08, focus: 0.9 }, to: { zoom: 1.12, focus: 0.9 } }} />
      <Dim o={0.2} />
      <Gauge x={1580} y={330} value={0.1 + 0.85 * move} label="MOVEMENT" left="still" right="struggling" />
      <TitlePanel text="Careful, precise work: **almost impossible**" delay={d(35, 33)} size={34} />
    </>
  );
};

const BloodBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loss = useT(0, d(37, 36) + 20);
  const shock = useT(d(37, 36), d(38, 36));
  return (
    <>
      <TheatreShot patient="awake" cam={{ from: { zoom: 1.0 } }} />
      <Dim o={0.55} />
      <PocketWatch x={960} y={420} size={340} seconds={(frame / fps) * 20} label="THE LONGER IT TAKES…" />
      <Gauge x={430} y={470} value={0.1 + 0.8 * loss} label="BLOOD LOSS" />
      <Gauge x={1490} y={470} value={0.05 + 0.85 * shock} label="RISK OF SHOCK" delay={d(37, 36)} />
      <Sfx name="clock" volume={0.3} duration={d(38, 36)} />
      <Sfx name="riser" at={d(37, 36)} volume={0.3} />
    </>
  );
};

const CheseldenBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const secs = Math.min(60, (frame / fps) * 12);
  return (
    <>
      <TheatreShot grade="candle" patient="awake" assistants="stand" cam={{ from: { zoom: 1.0 } }} />
      <Dim o={0.45} />
      <PocketWatch x={1400} y={470} size={400} seconds={secs} label={`≈ ${Math.round(secs)} SECONDS`} />
      <Sfx name="clock" volume={0.3} duration={150} />
      <TitlePanel text="William **Cheselden** · London, 1700s" sub="a bladder stone in about a minute" delay={d(44, 43)} />
      <CineBadge kind="reconstruction" delay={d(44, 43) + 30} />
    </>
  );
};

const ListonBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <TheatreShot patient="awake" assistants="hold" surgeonProp="watch" surgeonPose="hold" react="lean" />
      <TitlePanel text="Robert **Liston** · London, 1840s" sub="amputations measured in minutes" delay={0} />
      <TitlePanel text="…by some accounts, **under one**" y={250} size={32} delay={d(46, 45)} />
      <div style={{ opacity: ease(frame, d(46, 45), 12) }}>
        <PocketWatch x={1560} y={460} size={300} seconds={frame / fps} />
      </div>
      <CineBadge kind="reconstruction" delay={d(46, 45)} />
    </>
  );
};

const ApothecaryBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const opium = frame > d(53, 52) + 40 ? 1 : frame > d(53, 52) ? 0 : -1;
  return (
    <Graded grade="candle">
      <Apothecary glow={opium} />
      <Sfx name="ding" at={d(53, 52)} volume={0.25} />
      <Sfx name="ding" at={d(53, 52) + 40} volume={0.25} />
      <Callout tx={960} ty={870} x={1240} y={620} text="laudanum" sub="opium dissolved in alcohol" delay={d(53, 52) + 40} />
    </Graded>
  );
};

const DoseBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const show = ease(frame, 0, 15);
  const low = d(59, 57);
  const high = d(60, 57);
  const needle = frame < low ? 0.5 + 0.08 * Math.sin(frame / 6) : frame < high ? 0.5 - 0.42 * ease(frame, low, 15) : 0.08 + 0.88 * ease(frame, high, 15);
  return (
    <Graded grade="candle">
      <LabBackdrop tint="#2E2418" />
      <DoseDial show={show} needle={needle} />
      <TitlePanel text="They could dull the pain — **but unreliably**" delay={d(58, 57)} size={34} />
      <Sfx name="whoosh" at={low} volume={0.3} />
      <Sfx name="thud" at={high + 10} volume={0.5} />
    </Graded>
  );
};

const ArmBeat: React.FC = () => {
  const press = useT(d(62, 61), d(62, 61) + 20);
  const numb = useT(d(63, 61) - 10, d(63, 61) + 40);
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#2A2430" />
      <ArmPressure press={press} numb={numb} />
      <Callout tx={560} ty={460} x={820} y={250} text="press on nerve + artery" delay={d(62, 61)} />
      <Callout tx={1300} ty={505} x={1360} y={760} text="limb goes numb" sub="and bleeds less" color="#9ED8F5" delay={d(63, 61)} />
    </Graded>
  );
};

const LarreyBeat: React.FC = () => (
  <>
    <WinterShot />
    <TitlePanel text="Dominique-Jean **Larrey**" sub="Napoleon's chief surgeon · winter campaign of 1807" delay={d(65, 64)} />
    <Thermometer level={0.12} x={1580} y={300} label="COLD" />
    <TitlePanel text="Cold-numbed limbs **seemed to hurt less**" x={540} y={760} size={32} delay={d(66, 64)} />
    <CineBadge kind="documented" delay={d(66, 64)} />
  </>
);

const AtlanticBeat: React.FC = () => {
  const ship = useT(10, d(89, 86));
  const london = useT(d(87, 86), d(87, 86) + 20);
  return (
    <Graded grade="sea">
      <AtlanticMap ship={ship} london={london} />
      <Sfx name="whoosh-long" volume={0.3} />
      <Sfx name="water" at={20} volume={0.25} />
      <TitlePanel text="Liston amputates **under ether**" sub="London, two months later" delay={d(89, 86)} />
    </Graded>
  );
};

const GermBeat: React.FC = () => {
  const grow = useT(10, d(107, 105));
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#1E2A22" />
      <Microscope x={720} label="Germs · schematic, not to scale">
        <Germs grow={grow} />
      </Microscope>
      <TitlePanel text="Nobody yet understood **germs**" x={1180} y={300} size={34} delay={0} />
      <TitlePanel text="Many survived the operation, **then died of infection**" x={1180} y={520} size={30} delay={d(106, 105)} />
    </Graded>
  );
};

const TimeBeat: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, at, 16));
  return (
    <>
      <TheatreShot variant="boston" patient="asleep" assistants="stand" cam={{ from: { zoom: 1.02 }, to: { zoom: 1.1 } }} />
      <Dim o={0.25 + 0.3 * ease(frame, at, 15)} />
      <TitlePanel text="It didn't just take away the pain" delay={0} />
      <Sfx name="thud" at={at} volume={0.6} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: p, scale: String(0.9 + 0.1 * p), fontFamily: FONT.serif, fontWeight: 800, fontSize: 200, color: GOLD, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>Time.</div>
    </>
  );
};

/* ------------------------------------------------------------------ */

export const Episode03: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
      <Audio src={staticFile("ep03/voiceover.mp3")} />
      <Sfx name="drone" volume={0.22} />

      {/* ───────── COLD OPEN ───────── */}
      <Scene name="Cold open" from={0} to={c(9)}>
        <Beat name="London" at={0} until={c(2)}>
          <LondonStreetShot />
          <TitlePanel text="London · **the 1840s**" delay={10} />
        </Beat>
        <Beat name="Theatre" at={c(2)} until={c(4)}>
          <TheatreShot walkIn patient="awake" cam={{ from: { zoom: 1.0, y: -40 }, to: { zoom: 1.06, y: 0 }, dur: 200 }} />
          <Callout tx={960} ty={330} x={1240} y={170} text="medical students" sub="crowding the benches" delay={d(3, 2)} />
        </Beat>
        <Beat name="Wide awake" at={c(4)} until={c(5)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.0, focus: 0.9 }, to: { zoom: 1.04, focus: 0.9 } }} />
          <Callout tx={830} ty={712} x={560} y={480} text="wide awake" delay={20} />
        </Beat>
        <Beat name="No anesthetic" at={c(5)} until={c(8)}>
          <WatchBeat />
        </Beat>
        <Beat name="Question" at={c(8)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.08 }, to: { zoom: 1.12 } }} />
          <CineQuestion text="So how did surgery work before anyone could be **put to sleep?**" size={80} />
        </Beat>
      </Scene>

      {/* ───────── MYTH ───────── */}
      <Scene name="Myth" from={c(9)} to={c(18)}>
        <Beat name="Clipping" at={c(9)} until={c(12)}>
          <MythBeat />
        </Beat>
        <Beat name="The truth" at={c(12)} until={c(14)}>
          <SpeedTruthBeat />
        </Beat>
        <Beat name="Mix" at={c(14)}>
          <TheatreShot patient="awake" assistants="stand" react="lean" cam={{ from: { zoom: 1.0 }, to: { zoom: 1.06 } }} />
          <Dim o={0.3} />
          <TitlePanel text="Patients survived the **impossible**" delay={0} />
          <Pills
            items={[
              { t: "speed", at: d(16, 14) },
              { t: "strength", at: d(16, 14) + 18 },
              { t: "chemistry", at: d(16, 14) + 40 },
              { t: "courage", at: d(17, 14), color: "#7CE0A3" },
            ]}
            y={560}
          />
        </Beat>
      </Scene>

      {/* ───────── CONTEXT ───────── */}
      <Scene name="Context" from={c(18)} to={c(31)}>
        <Beat name="Last resort" at={c(18)} until={c(20)}>
          <BodyBeat start={18} />
          <TitlePanel text="Surgery: **a last resort**" delay={0} />
          <Callout tx={960} ty={420} x={1340} y={300} text="chest & abdomen" sub="off limits" color="#FF8A7A" delay={d(19, 18)} />
        </Beat>
        <Beat name="Edges" at={c(20)} until={c(24)}>
          <BodyBeat start={20} />
          <TitlePanel text="Most operations: **at the edges of the body**" delay={0} size={34} />
          <SideList
            x={1080}
            y={330}
            items={[
              { t: "setting bones", at: d(21, 20) },
              { t: "lumps near the surface", at: d(21, 20) + 40 },
              { t: "draining wounds", at: d(22, 20) },
              { t: "amputating crushed limbs", at: d(22, 20) + 50 },
            ]}
          />
        </Beat>
        <Beat name="Bladder stones" at={c(24)} until={c(26)}>
          <TheatreShot grade="candle" patient="awake" assistants="stand" cam={{ from: { zoom: 1.02 }, to: { zoom: 1.07 } }} />
          <TitlePanel text="Bladder stones · **one of the most common operations**" size={32} delay={0} />
          <TitlePanel text="Survivors **celebrated**" y={230} size={32} delay={d(25, 24) + 30} />
        </Beat>
        <Beat name="Pepys diary" at={c(26)} until={c(28)}>
          <PepysShot />
          <DocCard
            kind="documented"
            eyebrow="Diary entry"
            title="Samuel Pepys"
            lines={["“Cut for the stone” on 26 March 1658", "Marked the day for years afterwards"]}
            cite="The Diary of Samuel Pepys, 26 March 1660"
            x={620}
            y={440}
            w={860}
            delay={20}
          />
        </Beat>
        <Beat name="Stone feast" at={c(28)} until={c(29)}>
          <PepysShot feast cam={{ from: { zoom: 1.0 }, to: { zoom: 1.05 } }} />
          <TitlePanel text="Every anniversary: **a feast**" delay={6} />
        </Beat>
        <Beat name="Not foolish" at={c(29)}>
          <TheatreShot grade="candle" patient="awake" cam={{ from: { zoom: 1.1 } }} />
          <CineQuestion text="They chose surgery only when the alternative **was worse.**" size={76} />
        </Beat>
      </Scene>

      {/* ───────── REAL PROBLEM ───────── */}
      <Scene name="Real problem" from={c(31)} to={c(41)}>
        <Beat name="Pain" at={c(31)} until={c(33)}>
          <TheatreShot patient="awake" assistants="stand" cam={{ from: { zoom: 1.0 }, to: { zoom: 1.05 } }} />
          <TitlePanel text="Pain created **a second problem**" delay={d(32, 31)} />
        </Beat>
        <Beat name="Movement" at={c(33)} until={c(36)}>
          <GaugeBeat />
        </Beat>
        <Beat name="Blood and shock" at={c(36)} until={c(38)}>
          <BloodBeat />
        </Beat>
        <Beat name="Time" at={c(38)} until={c(40)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.1 }, to: { zoom: 1.14 } }} />
          <CineQuestion text="The real enemy was **time.**" sub="Every minute on the table was dangerous." />
        </Beat>
        <Beat name="Question" at={c(40)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.14 } }} />
          <CineQuestion text="How do you finish **before the body gives up?**" size={80} />
        </Beat>
      </Scene>

      {/* ───────── PIECE 1: SPEED ───────── */}
      <Scene name="Piece 1 · Speed" from={c(41)} to={c(48)}>
        <Beat name="Five pieces" at={c(41)} until={c(42)}>
          <LondonStreetShot people={false} cam={{ from: { zoom: 1.1 } }} />
          <CineQuestion text="The answer comes in **five pieces.**" />
        </Beat>
        <Beat name="Fast" at={c(42)} until={c(43)}>
          <TheatreShot patient="awake" assistants="stand" surgeonProp="watch" surgeonPose="hold" />
        </Beat>
        <Beat name="Cheselden" at={c(43)} until={c(45)}>
          <CheseldenBeat />
        </Beat>
        <Beat name="Liston" at={c(45)} until={c(47)}>
          <ListonBeat />
        </Beat>
        <Beat name="Speed was the anesthetic" at={c(47)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.12 } }} />
          <CineQuestion text="Speed **was** the anesthetic." />
        </Beat>
        <Beat name="Chapter" at={c(42)} until={c(43)}>
          <CineChapter n={1} title="Speed" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 2: STRONG HANDS ───────── */}
      <Scene name="Piece 2 · Strong hands" from={c(48)} to={c(52)}>
        <Beat name="Hold" at={c(48)}>
          <TheatreShot patient="squirm" assistants="hold" surgeon={false} cam={{ from: { zoom: 1.02, focus: 0.9 }, to: { zoom: 1.08, focus: 0.9 }, dur: 340 }} />
          <Callout tx={760} ty={560} x={640} y={330} text="assistants held the patient" delay={d(49, 48)} />
          <Callout tx={1080} ty={740} x={1360} y={300} text="leather straps" delay={d(50, 48)} color="#C99A62" />
          <Callout tx={846} ty={720} x={520} y={900} text="leather or wood between the teeth" delay={d(51, 48)} color="#C99A62" />
        </Beat>
        <Beat name="Chapter" at={c(48)}>
          <CineChapter n={2} title="Strong hands" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 3: MEDICINE CABINET ───────── */}
      <Scene name="Piece 3 · Medicine cabinet" from={c(52)} to={c(61)}>
        <Beat name="Shelves" at={c(52)} until={c(54)}>
          <ApothecaryBeat />
        </Beat>
        <Beat name="Sleeping sponge" at={c(54)} until={c(57)}>
          <SpongeShot />
          <TitlePanel text="Medieval **“sleeping sponge”**" sub="opium · mandrake · hemlock" delay={10} />
          <Callout tx={880} ty={700} x={1180} y={420} text="held under the nose" delay={d(56, 54)} />
          <CineBadge kind="documented" delay={d(55, 54)} />
        </Beat>
        <Beat name="Dose" at={c(57)}>
          <DoseBeat />
        </Beat>
        <Beat name="Chapter" at={c(52)} until={c(54)}>
          <CineChapter n={3} title="The medicine cabinet" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 4: TRICKS OF THE BODY ───────── */}
      <Scene name="Piece 4 · Tricks of the body" from={c(61)} to={c(67)}>
        <Beat name="Pressure" at={c(61)} until={c(64)}>
          <ArmBeat />
        </Beat>
        <Beat name="Larrey" at={c(64)}>
          <LarreyBeat />
        </Beat>
        <Beat name="Chapter" at={c(61)} until={c(64)}>
          <CineChapter n={4} title="Tricks of the body" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 5: THE MIND ───────── */}
      <Scene name="Piece 5 · The mind" from={c(67)} to={c(76)}>
        <Beat name="Prepared" at={c(67)} until={c(70)}>
          <BurneyShot writing={false} />
          <Pills items={[{ t: "prayer", at: d(69, 67) + 20 }, { t: "pure determination", at: d(69, 67) + 60, color: "#7CE0A3" }]} y={760} />
        </Beat>
        <Beat name="Burney" at={c(70)} until={c(73)}>
          <BurneyShot />
          <TitlePanel text="Frances **Burney** · Paris, 1811" sub="breast cancer surgery, fully awake" delay={d(71, 70)} />
        </Beat>
        <Beat name="Letter" at={c(73)} until={c(75)}>
          <BurneyShot cam={{ from: { zoom: 1.12, x: 40 }, to: { zoom: 1.16, x: 60 } }} />
          <DocCard
            kind="documented"
            eyebrow="First-hand account"
            title="Letter to her sister Esther"
            lines={["Written months after the operation", "Every moment, in her own words"]}
            cite="Frances Burney, 1812"
            x={640}
            y={440}
            w={880}
          />
        </Beat>
        <Beat name="Survived" at={c(75)}>
          <BurneyShot writing={false} cam={{ from: { zoom: 1.0 }, to: { zoom: 1.04 } }} />
          <TitlePanel text="She survived · **lived almost 30 more years**" sub="1811 → 1840" delay={10} />
        </Beat>
        <Beat name="Chapter" at={c(67)} until={c(70)}>
          <CineChapter n={5} title="The patient's own mind" />
        </Beat>
      </Scene>

      {/* ───────── EVIDENCE: 1846 ───────── */}
      <Scene name="Evidence · 1846" from={c(76)} to={c(91)}>
        <Beat name="What changed" at={c(76)} until={c(78)}>
          <HospitalShot />
          <CineQuestion text="So what **changed** it?" dim={0.35} />
        </Beat>
        <Beat name="MGH" at={c(78)} until={c(79)}>
          <HospitalShot cam={{ from: { zoom: 1.06 }, to: { zoom: 1.12 } }} />
          <TitlePanel text="Boston · **16 October 1846**" sub="Massachusetts General Hospital" delay={4} />
        </Beat>
        <Beat name="Morton" at={c(79)} until={c(81)}>
          <TheatreShot variant="boston" patient="awake" ether surgeon cam={{ from: { zoom: 1.0, focus: 0.9 }, to: { zoom: 1.06, focus: 0.9 } }} />
          <TitlePanel text="Dentist **William Morton**" delay={10} />
          <Callout tx={714} ty={560} x={420} y={330} text="ether vapor" sub="in a glass flask" delay={d(80, 79)} color="#BFE8DD" />
        </Beat>
        <Beat name="Asleep" at={c(81)} until={c(84)}>
          <TheatreShot variant="boston" patient="asleep" ether react="lean" cam={{ from: { zoom: 1.06, focus: 0.9 }, to: { zoom: 1.12, focus: 0.9 } }} />
          <TitlePanel text="Patient **Gilbert Abbott** drifts off" delay={6} size={34} />
          <TitlePanel text="Surgeon **John Collins Warren**" y={220} size={30} delay={d(82, 81)} />
          <TitlePanel text="Abbott **didn't scream**" y={330} size={30} delay={d(83, 81)} />
        </Beat>
        <Beat name="No humbug" at={c(84)} until={c(86)}>
          <TheatreShot variant="boston" patient="asleep" react="lean" cam={{ from: { zoom: 1.12 } }} />
          <Dim o={0.45} />
          <DocCard kind="reconstruction" eyebrow="Reported words" title="“Gentlemen, this is no humbug.”" lines={["John Collins Warren, to the audience"]} cite="as reported afterwards" delay={d(85, 84) - 10} />
        </Beat>
        <Beat name="Atlantic" at={c(86)} until={c(90)}>
          <AtlanticBeat />
        </Beat>
        <Beat name="Ether Dome" at={c(90)}>
          <TheatreShot variant="boston" patient="none" surgeon={false} cam={{ from: { zoom: 1.0, y: -30 }, to: { zoom: 1.06, y: -50 } }} />
          <TitlePanel text="The **Ether Dome**" sub="still at Massachusetts General Hospital" delay={10} />
          <CineBadge kind="documented" delay={20} />
        </Beat>
      </Scene>

      {/* ───────── COMPLICATION ───────── */}
      <Scene name="Complication" from={c(91)} to={c(113)}>
        <Beat name="Not simple" at={c(91)} until={c(92)}>
          <TheatreShot variant="boston" patient="none" surgeon={false} cam={{ from: { zoom: 1.08 } }} />
          <CineQuestion text="Not as simple as **one brilliant day.**" />
        </Beat>
        <Beat name="Not first" at={c(92)} until={c(93)}>
          <Graded grade="night">
            <LabBackdrop tint="#2A2430" />
            <Timeline items={[{ year: "1804", text: "Japan", at: 9999 }, { year: "1842", text: "Georgia", at: 9999 }, { year: "1845", text: "Boston", at: 9999 }, { year: "1846", text: "Boston · Ether Dome", at: 0 }]} />
          </Graded>
          <TitlePanel text="Boston **wasn't first**" delay={6} />
        </Beat>
        <Beat name="Hanaoka" at={c(93)} until={c(96)}>
          <JapanShot />
          <TitlePanel text="**Hanaoka Seishū** · Japan, 1804" sub="his own herbal anesthetic, “tsūsensan”" delay={6} />
          <CineBadge kind="documented" delay={d(95, 93)} />
        </Beat>
        <Beat name="Timeline" at={c(96)} until={c(99)}>
          <Graded grade="night">
            <LabBackdrop tint="#2A2430" />
            <Timeline
              items={[
                { year: "1804", text: "Japan · Hanaoka", at: 0 },
                { year: "1842", text: "Georgia · Crawford Long", at: d(97, 96) },
                { year: "1845", text: "Boston · Wells", at: 9999 },
                { year: "1846", text: "Boston · Ether Dome", at: 0 },
              ]}
            />
          </Graded>
          <TitlePanel text="Crawford Long: ether in **1842**" sub="but didn't publish until years later" delay={d(98, 96)} size={34} />
        </Beat>
        <Beat name="Wells" at={c(99)} until={c(102)}>
          <TheatreShot variant="boston" patient="squirm" ether react={undefined} cam={{ from: { zoom: 1.02 }, to: { zoom: 1.08 } }} />
          <TitlePanel text="**1845** · Horace Wells, nitrous oxide" sub="a public demonstration" delay={d(100, 99)} />
          <LaughOverlay at={d(101, 99)} />
        </Beat>
        <Beat name="Not safer" at={c(102)} until={c(105)}>
          <TheatreShot variant="boston" patient="asleep" assistants="stand" cam={{ from: { zoom: 1.04 }, to: { zoom: 1.1 } }} />
          <TitlePanel text="Second: not **immediately safer**" delay={0} />
          <TitlePanel text="Asleep → **longer, bigger operations**" y={230} size={32} delay={d(104, 102)} />
        </Beat>
        <Beat name="Germs" at={c(105)} until={c(107)}>
          <GermBeat />
        </Beat>
        <Beat name="Lister" at={c(107)} until={c(109)}>
          <Graded grade="lab">
            <LabBackdrop />
          </Graded>
          <DocCard kind="documented" eyebrow="1860s" title="Joseph Lister" lines={["Antiseptic surgery: kill the germs", "Carbolic acid on wounds and dressings"]} cite="Lister, The Lancet (1867)" />
        </Beat>
        <Beat name="Legends" at={c(109)}>
          <TheatreShot patient="none" surgeon={false} cam={{ from: { zoom: 1.06 } }} />
          <Dim o={0.5} />
          <Clipping headline="THE FASTEST KNIFE IN LONDON" sub="told and retold for generations" x={760} y={430} w={900} rot={-4} />
          <Stamp text="BROAD PICTURE: SOLID" at={d(111, 109)} x={1380} y={680} color="#7CE0A3" size={46} />
          <Stamp text="SOME DETAILS: LEGEND" at={d(112, 109)} x={1380} y={820} size={46} />
        </Beat>
      </Scene>

      {/* ───────── WHAT WE KNOW ───────── */}
      <Scene name="What we know" from={c(113)} to={c(125)}>
        <Beat name="Recap" at={c(113)}>
          <TheatreShot patient="none" surgeon={false} cam={{ from: { zoom: 1.04 }, to: { zoom: 1.08 }, dur: 600 }} />
          <Dim o={0.4} />
          <CineRecap
            items={[
              { kind: "documented", text: "Speed, restraint, alcohol & opium", delay: d(114, 113) },
              { kind: "documented", text: "Ether shown in Boston, 1846, spread within months", delay: d(117, 113) },
              { kind: "documented", text: "Earlier anesthetics: Japan, 1804", delay: d(120, 113) },
              { kind: "reconstruction", text: "How well old recipes like the sleeping sponge worked", delay: d(122, 113) },
              { kind: "reconstruction", text: "Record times and the most dramatic stories", delay: d(123, 113) },
            ]}
          />
        </Beat>
      </Scene>

      {/* ───────── PAYOFF ───────── */}
      <Scene name="Payoff" from={c(125)} to={c(130) + 45}>
        <Beat name="Question" at={c(125)} until={c(126)}>
          <TheatreShot patient="awake" cam={{ from: { zoom: 1.1 } }} />
          <CineQuestion text="So, how did doctors operate **before anesthesia?**" size={80} />
        </Beat>
        <Beat name="Answer" at={c(126)} until={c(128)}>
          <TheatreShot patient="awake" assistants="hold" surgeonProp="watch" surgeonPose="hold" react="lean" />
          <Dim o={0.2} />
          <Pills
            items={[
              { t: "fast", at: 0 },
              { t: "strong assistants", at: 24 },
              { t: "laudanum", at: d(126, 126) + 60 },
              { t: "a brave patient", at: d(127, 126), color: "#7CE0A3" },
            ]}
            y={230}
          />
        </Beat>
        <Beat name="Time" at={c(128)}>
          <TimeBeat at={d(130, 128)} />
        </Beat>
      </Scene>

      {/* ───────── NEXT ───────── */}
      <Scene name="Next" from={c(130) + 45} to={EP03_DURATION}>
        <Beat name="Smallpox" at={c(130) + 45}>
          <NextBeat />
        </Beat>
      </Scene>

      <Letterbox />
      <CineBug />
      <CineCaptions cues={CUES} />
    </AbsoluteFill>
  );
};

const LaughOverlay: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <>
      <TheatreShot variant="boston" patient="squirm" ether react="laugh" cam={{ from: { zoom: 1.08 } }} />
      <Sfx name="whoosh" at={at} volume={0.3} />
      <TitlePanel text="The patient cried out · **the audience laughed**" y={240} size={30} delay={at + 4} sfx={false} />
    </>
  );
};

const NextBeat: React.FC = () => {
  const start = c(130) + 45;
  const rel = (n: number) => c(n) - start;
  const frame = useCurrentFrame();
  return (
    <>
      <LondonStreetShot people={false} cam={{ from: { zoom: 1.06 }, to: { zoom: 1.14 }, dur: 500 }} />
      <Dim o={0.2 + 0.3 * ease(frame, 0, 200)} />
      <TitlePanel text="The real killers: **diseases**" delay={rel(131)} />
      <TitlePanel text="Asia & Africa · **long before vaccines**" y={220} size={32} delay={rel(132)} />
      <NextCard title={"How Did People Fight\nSmallpox Before Vaccines?"} delay={rel(134)} />
    </>
  );
};
