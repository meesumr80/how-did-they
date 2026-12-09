import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FONT, VIDEO } from "../../theme";
import { ease } from "../../lib/anim";
import { Beat, Scene, makeCueFrame } from "../../lib/timeline";
import { Sfx } from "../../components/sfx";
import { Graded, Letterbox } from "../../cinematic/look";
import { Character } from "../../cinematic/Character";
import {
  BigStat,
  Callout,
  CineBadge,
  CineBug,
  CineCaptions,
  CineChapter,
  CineQuestion,
  CineRecap,
  CineSource,
  DocCard,
  MythCard,
  NextCard,
  TitlePanel,
} from "../../cinematic/overlays";
import {
  AshReaction,
  BarChart,
  CrackHeal,
  ForceDiagram,
  HotMixPit,
  ItalyMap,
  LabBackdrop,
  LimeLumps,
  Microscope,
  PantheonSection,
  RebarRust,
  SeaCrystals,
  StrengthCurve,
  Survivorship,
  Thermometer,
} from "../../cinematic/science";
import {
  AqueductShot,
  DrillShot,
  HarbourShot,
  LabShot,
  MarineBuildShot,
  ModernCityShot,
  PantheonPiazza,
  RomeShot,
  SeawallCompare,
  StudyShot,
  TimeLapseShot,
  WorksiteShot,
} from "./shots";
import { CUES } from "./captions";

const c = makeCueFrame(CUES, VIDEO.fps);
const d = (n: number, from: number) => c(n) - c(from);

const AUDIO_FRAMES = Math.ceil((CUES[CUES.length - 1].endMs / 1000) * VIDEO.fps);
export const EP02_DURATION = AUDIO_FRAMES + 2 * VIDEO.fps;

/** Animate a 0..1 value between two local frames. */
const useT = (a: number, b: number) => {
  const frame = useCurrentFrame();
  return ease(frame, a, Math.max(1, b - a));
};

/* ---------- small composite beats that need frame-driven values ---------- */

const RustBeat: React.FC = () => {
  const crack = useT(d(37, 35), d(37, 35) + 40);
  const water = useT(d(37, 35) + 30, d(38, 35));
  const rust = useT(d(38, 35), d(39, 35) + 20);
  const split = useT(d(39, 35) + 10, d(41, 35));
  return (
    <Graded grade="lab">
      <LabBackdrop />
      <RebarRust crack={crack} water={water} rust={rust} split={split} />
      <Sfx name="crack" at={d(37, 35)} volume={0.5} />
      <Sfx name="water" at={d(37, 35) + 30} volume={0.4} />
      <Sfx name="riser" at={d(38, 35)} volume={0.3} />
      <Sfx name="crack" at={d(40, 35)} volume={0.7} />
      <Callout tx={670} ty={510} x={420} y={250} text="steel bars" sub="let us build tall and thin" delay={d(36, 35)} />
      <Callout tx={962} ty={330} x={1340} y={230} text="crack lets water in" delay={d(37, 35) + 10} color="#5BC0EB" />
      <Callout tx={1020} ty={560} x={1360} y={700} text="rust swells" sub="takes up more space than steel" delay={d(38, 35)} color="#FF8A5A" />
    </Graded>
  );
};

const AshBeat: React.FC = () => {
  const water = useT(d(55, 55) + 30, d(55, 55) + 80);
  const bind = useT(d(56, 55), d(57, 55));
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#2A2E36" />
      <Microscope x={760}>
        <AshReaction water={water} bind={bind} />
      </Microscope>
      <Sfx name="water" at={30} volume={0.35} />
      <Sfx name="ding" at={d(56, 55)} volume={0.25} />
      <div style={{ position: "absolute", left: 1260, top: 300 }}>
        <Legend color="#EEF0F2" text="lime" />
        <Legend color="#6E6A66" text="volcanic ash" delay={8} />
        <Legend color="#9ED8F5" text="water" delay={30} />
        <Legend color="#F2C26B" text="natural cement" delay={d(56, 55)} />
      </div>
    </Graded>
  );
};

const Legend: React.FC<{ color: string; text: string; delay?: number }> = ({ color, text, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22, opacity: ease(frame, delay, 12) }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: color, border: "3px solid #0B0F14" }} />
      <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 38, color: "#FFF7E8" }}>{text}</div>
    </div>
  );
};

const SeaBeat: React.FC = () => {
  const flow = useT(0, 60);
  const dissolve = useT(d(64, 62), d(65, 62));
  const grow = useT(d(65, 62), d(67, 62));
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#14303E" />
      <Microscope x={760} label="Inside harbour concrete · schematic">
        <SeaCrystals flow={flow} dissolve={dissolve} grow={grow} />
      </Microscope>
      <Sfx name="water" volume={0.4} />
      <Sfx name="riser" at={d(65, 62)} volume={0.3} />
      <div style={{ position: "absolute", left: 1240, top: 290 }}>
        <Legend color="#2E7DA6" text="seawater in the pores" />
        <Legend color="#6E6A66" text="ash slowly dissolves" delay={d(64, 62)} />
        <Legend color="#EADBA8" text="new crystal plates" delay={d(65, 62)} />
        <Legend color="#CDE9F2" text="more new minerals" delay={d(66, 62)} />
      </div>
    </Graded>
  );
};

const HealBeat: React.FC = () => {
  const crack = useT(0, 40);
  const water = useT(20, 60);
  const dissolve = useT(d(77, 76) - 20, d(77, 76) + 30);
  const fill = useT(d(77, 76) + 10, d(78, 76) + 20);
  return (
    <Graded grade="lab">
      <LabBackdrop tint="#2A2620" />
      <CrackHeal crack={crack} water={water} dissolve={dissolve} fill={fill} />
      <Sfx name="crack" volume={0.6} />
      <Sfx name="water" at={20} volume={0.45} />
      <Sfx name="riser" at={d(77, 76)} volume={0.3} />
      <Sfx name="ding" at={d(78, 76) + 20} volume={0.35} />
      <Callout tx={960} ty={470} x={700} y={240} text="lime lump" sub="spare ingredients" delay={0} color="#FFF7E8" />
      <Callout tx={520} ty={432} x={420} y={800} text="water seeps in" delay={30} color="#5BC0EB" />
      <Callout tx={1260} ty={470} x={1200} y={800} text="calcium carbonate fills it" delay={d(77, 76) + 10} />
    </Graded>
  );
};

const HotMixBeat: React.FC = () => {
  const heat = useT(10, d(74, 72));
  return (
    <WorksiteBg>
      <HotMixPit heat={heat} />
      <Thermometer level={0.15 + 0.75 * heat} x={1500} y={330} label="HOT" />
      <Character x={420} y={960} height={260} costume="worker" pose="pour" prop="amphora" seed={1} expression="surprised" />
      <Sfx name="water" at={10} volume={0.4} />
      <Sfx name="wind" at={20} volume={0.3} />
      <Callout tx={900} ty={520} x={1080} y={250} text="quicklime + water" sub="heats up fast" delay={d(73, 72)} />
    </WorksiteBg>
  );
};

const WorksiteBg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <WorksiteShot focus="mix" cam={{ from: { x: 200, zoom: 1.05 }, to: { x: 260, zoom: 1.08 }, dur: 400 }} />
    <Graded grade="golden" grain={false}>
      {children}
    </Graded>
  </>
);

const PantheonBeat: React.FC<{ dimAt: number; recordAt: number }> = ({ dimAt, recordAt }) => {
  const draw = useT(0, 50);
  const sphere = useT(dimAt - 10, dimAt + 20);
  const dim = useT(dimAt, dimAt + 40);
  return (
    <Graded grade="fresco">
      <LabBackdrop tint="#2E2418" />
      <PantheonSection draw={draw} sphere={sphere} dim={dim} x={960} y={470} scale={0.78} />
      <Sfx name="whoosh-long" volume={0.3} />
      <Sfx name="tick" at={dimAt} volume={0.5} />
      <TitlePanel text="The **Pantheon**, Rome" sub="finished c. AD 125" x={80} />
      <CineBadge kind="documented" delay={recordAt} />
    </Graded>
  );
};

const PantheonBandsBeat: React.FC = () => {
  const bands = useT(d(86, 85) - 10, d(86, 85) + 40);
  return (
    <Graded grade="fresco">
      <LabBackdrop tint="#2E2418" />
      <PantheonSection draw={1} bands={bands} x={820} y={520} scale={0.92} />
      <Sfx name="whoosh-long" at={d(86, 85) - 10} volume={0.3} />
    </Graded>
  );
};

const ForceBeat: React.FC = () => {
  const show = useT(0, 20);
  const arrows = useT(d(84, 82), d(84, 82) + 30);
  return (
    <Graded grade="fresco">
      <LabBackdrop tint="#2E2418" />
      <ForceDiagram show={show} arrows={arrows} />
      <Sfx name="pop" volume={0.4} />
      <Sfx name="whoosh" at={d(84, 82)} volume={0.35} />
    </Graded>
  );
};

const LabCrackTest: React.FC = () => {
  const frame = useCurrentFrame();
  const days = Math.min(14, Math.round(14 * ease(frame, 20, d(105, 104) + 10)));
  const healed = ease(frame, d(105, 104) - 10, 30);
  const controlShow = ease(frame, d(106, 104), 15);
  return (
    <Graded grade="lab">
      <LabBackdrop />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: FONT.sans, fontWeight: 800, fontSize: 70, color: "#FFF7E8" }}>
        DAY {days}
      </div>
      <Sfx name="clock" at={20} volume={0.25} duration={d(105, 104) - 10} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, scale: "0.62", translate: "-280px 30px" }}>
        <CrackHeal crack={1} water={1} dissolve={healed} fill={healed} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, scale: "0.62", translate: "300px 30px", opacity: controlShow }}>
        <CrackHeal crack={1} water={1} dissolve={0} fill={0} />
      </div>
      <div style={{ position: "absolute", left: 290, top: 760, width: 760, textAlign: "center", fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: "#7CE0A3", opacity: healed }}>
        hot-mixed lime: cracks sealed
      </div>
      <div style={{ position: "absolute", left: 880, top: 760, width: 760, textAlign: "center", fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: "#FF8A7A", opacity: controlShow }}>
        no lime lumps: still cracked
      </div>
      <Sfx name="ding" at={d(105, 104)} volume={0.35} />
      <Sfx name="strike" at={d(106, 104)} volume={0.4} />
    </Graded>
  );
};

const SurvivorBeat: React.FC = () => {
  const fall = useT(d(116, 115), d(117, 115) + 20);
  return (
    <>
      <RomeShot blur cam={{ from: { x: 0, zoom: 1.02 } }} crowd={false} />
      <Graded grade="golden" grain={false}>
        <AbsoluteFill style={{ background: "rgba(10,8,14,0.35)" }} />
        <Survivorship fall={fall} />
      </Graded>
      <Sfx name="crack" at={d(116, 115)} volume={0.5} />
      <Sfx name="thud" at={d(116, 115) + 20} volume={0.5} />
      <TitlePanel text="We only see the **survivors**" delay={d(117, 115)} />
    </>
  );
};

/* ------------------------------------------------------------------ */

export const Episode02: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
      <Audio src={staticFile("ep02/voiceover.mp3")} />
      <Sfx name="drone" volume={0.22} />

      {/* ───────── COLD OPEN ───────── */}
      <Scene name="Cold open" from={0} to={c(7)}>
        <Beat name="Pouring into the sea" at={0} until={c(3)}>
          <HarbourShot grade="dusk" sky="dusk" pour />
          <TitlePanel text="Bay of Naples · **c. 1st century AD**" delay={20} />
        </Beat>
        <Beat name="2,000 years" at={c(3)} until={c(5)}>
          <TimeLapseShot dur={d(5, 3) - 20} />
        </Beat>
        <Beat name="Modern vs Roman" at={c(5)} until={c(6)}>
          <SeawallCompare crackAt={20} />
        </Beat>
        <Beat name="Question" at={c(6)}>
          <HarbourShot grade="dusk" sky="dusk" people={false} cam={{ from: { zoom: 1.1 }, to: { zoom: 1.14 } }} />
          <CineQuestion text="What did the Romans know **that we didn't?**" />
        </Beat>
      </Scene>

      {/* ───────── MYTHS ───────── */}
      <Scene name="Myths" from={c(7)} to={c(15)}>
        <Beat name="Myths" at={c(7)} until={c(12)}>
          <RomeShot blur cam={{ from: { x: -100, zoom: 1.03 }, to: { x: 0, zoom: 1.05 } }} crowd={false} />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.35)" }} />
          <MythCard text="“Stronger than ours”" verdict="WEAKER" x={560} y={470} delay={0} stampAt={d(8, 7)} />
          <MythCard text="“The recipe was lost”" verdict="NOT QUITE" x={1360} y={470} delay={d(10, 7)} stampAt={d(11, 7)} />
        </Beat>
        <Beat name="Stranger" at={c(12)}>
          <HarbourShot grade="sea" people={false} cam={{ from: { zoom: 1.12, x: 80 }, to: { zoom: 1.16, x: 100 } }} />
          <CineQuestion text="The real secret is **stranger.**" sub={undefined} />
          <MiniClue />
        </Beat>
      </Scene>

      {/* ───────── CONTEXT ───────── */}
      <Scene name="Context" from={c(15)} to={c(32)}>
        <Beat name="Rome" at={c(15)} until={c(18)}>
          <RomeShot />
          <TitlePanel text="Rome · **1st–2nd century AD**" sub="An empire building on an unprecedented scale" delay={10} />
          <Callout tx={1040} ty={500} x={1180} y={330} text="Harbours · bridges · baths · domes" delay={d(17, 15)} />
        </Beat>
        <Beat name="Opus caementicium" at={c(18)} until={c(20)}>
          <WorksiteShot />
          <TitlePanel text="**Opus caementicium**" sub="Roman concrete" delay={d(19, 18)} />
        </Beat>
        <Beat name="Pantheon piazza" at={c(20)} until={c(22)}>
          <PantheonPiazza />
        </Beat>
        <Beat name="Pantheon section" at={c(22)} until={c(24)}>
          <PantheonBeat dimAt={20} recordAt={d(23, 22)} />
          <TitlePanel text="Largest dome of **unreinforced** concrete" sub="still, after ~1,900 years" x={1250} y={300} size={30} delay={d(23, 22)} />
        </Beat>
        <Beat name="Vitruvius" at={c(24)} until={c(26)}>
          <StudyShot who="vitruvius" />
          <DocCard
            kind="documented"
            eyebrow="Ancient source"
            title="Vitruvius, De Architectura"
            lines={["Book II: lime, sand, volcanic ash", "A working architect's handbook"]}
            cite="c. 30–15 BC"
            x={1340}
            y={430}
            w={820}
            delay={d(25, 24)}
          />
        </Beat>
        <Beat name="Pliny" at={c(26)} until={c(30)}>
          <StudyShot who="pliny" />
          <DocCard
            kind="documented"
            eyebrow="Ancient source · paraphrased"
            title="Pliny the Elder"
            lines={["Sea concrete becomes one mass of stone", "…and grows stronger every day"]}
            cite="Natural History 35.166"
            x={620}
            y={430}
            w={860}
            delay={d(27, 26)}
          />
        </Beat>
        <Beat name="He was right" at={c(30)}>
          <HarbourShot grade="sea" people={false} cam={{ from: { zoom: 1.0 }, to: { zoom: 1.08 } }} />
          <CineQuestion text="For centuries it sounded exaggerated." sub="It turns out he was right." />
        </Beat>
      </Scene>

      {/* ───────── REAL PROBLEM ───────── */}
      <Scene name="Real problem" from={c(32)} to={c(48)}>
        <Beat name="Strong already" at={c(32)} until={c(34)}>
          <ModernCityShot />
          <TitlePanel text="Modern concrete: **already very strong**" delay={d(33, 32)} />
        </Beat>
        <Beat name="Time" at={c(34)} until={c(35)}>
          <ModernCityShot engineer={false} />
          <CineQuestion text="The real problem is **time.**" />
        </Beat>
        <Beat name="Rebar rust" at={c(35)} until={c(41)}>
          <RustBeat />
        </Beat>
        <Beat name="Design life" at={c(41)} until={c(43)}>
          <HarbourShot grade="sea" people={false} cam={{ from: { zoom: 1.1 } }} />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.4)" }} />
          <BarChart
            title="How long it lasts"
            max={2000}
            bars={[
              { label: "Modern design life", value: 100, display: "50–100 years", color: "#5BC0EB" },
              { label: "Some Roman harbour walls", value: 2000, display: "~2,000 years", color: "#F2C26B" },
            ]}
            note="≈ 20× longer (our rough calculation: 2,000 ÷ 100)"
          />
          <CineBadge kind="calc" delay={d(42, 41)} />
        </Beat>
        <Beat name="CO2" at={c(43)} until={c(46)}>
          <ModernCityShot smoke engineer={false} />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.3)" }} />
          <BigStat to={8} suffix="%" label="OF THE WORLD'S CO₂ — FROM MAKING CEMENT" x={620} y={480} delay={d(45, 43)} dur={40} />
          <CineBadge kind="documented" delay={d(45, 43)} />
          <CineSource text="Chatham House (2018), Making Concrete Change" delay={d(45, 43)} />
        </Beat>
        <Beat name="It matters" at={c(46)}>
          <ModernCityShot smoke engineer={false} />
          <CineQuestion text="A concrete that lasts longer **matters.**" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 1: INGREDIENTS ───────── */}
      <Scene name="Piece 1 · Ingredients" from={c(48)} to={c(52)}>
        <Beat name="Five pieces" at={c(48)} until={c(49)}>
          <RomeShot blur crowd={false} cam={{ from: { zoom: 1.05 } }} />
          <CineQuestion text="The answer comes in **five pieces.**" />
        </Beat>
        <Beat name="Kiln" at={c(49)}>
          <WorksiteShot />
          <Callout tx={1240} ty={640} x={1120} y={300} text="limestone → kiln → lime" delay={d(50, 49) + 20} />
          <IngredientRow at={d(51, 49)} />
        </Beat>
        <Beat name="Chapter" at={c(49)}>
          <CineChapter n={1} title="The ingredients" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 2: ASH ───────── */}
      <Scene name="Piece 2 · Ash" from={c(52)} to={c(58)}>
        <Beat name="Map" at={c(52)} until={c(55)}>
          <MapBeat />
        </Beat>
        <Beat name="Reaction" at={c(55)} until={c(57)}>
          <AshBeat />
        </Beat>
        <Beat name="Sets underwater" at={c(57)}>
          <MarineBuildShot fill={0.6} />
          <TitlePanel text="Sets **even under water**" delay={10} />
          <CineBadge kind="documented" delay={10} />
        </Beat>
        <Beat name="Chapter" at={c(52)} until={c(55)}>
          <CineChapter n={2} title="The right ash" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 3: THE SEA ───────── */}
      <Scene name="Piece 3 · The sea" from={c(58)} to={c(68)}>
        <Beat name="Formwork" at={c(58)} until={c(62)}>
          <MarineFill />
          <Callout tx={900} ty={760} x={1300} y={820} text="wooden frames, sunk in the sea" delay={d(59, 58) + 40} />
        </Beat>
        <Beat name="Crystals" at={c(62)} until={c(67)}>
          <SeaBeat />
        </Beat>
        <Beat name="The sea helped" at={c(67)}>
          <HarbourShot grade="sea" people={false} cam={{ from: { zoom: 1.0 }, to: { zoom: 1.06 } }} />
          <CineQuestion text="The sea wasn't destroying it. It was **helping to build it.**" size={78} />
        </Beat>
        <Beat name="Chapter" at={c(58)}>
          <CineChapter n={3} title="The sea joins in" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 4: WHITE LUMPS ───────── */}
      <Scene name="Piece 4 · White lumps" from={c(68)} to={c(79)}>
        <Beat name="Lumps" at={c(68)} until={c(72)}>
          <LumpsBeat />
        </Beat>
        <Beat name="Hot mixing" at={c(72)} until={c(76)}>
          <HotMixBeat />
          <TitlePanel text="Hot mixing leaves **lumps**" sub="a store of spare lime" delay={d(74, 72)} />
        </Beat>
        <Beat name="Heal" at={c(76)}>
          <HealBeat />
          <TitlePanel text="The concrete **repairs itself**" delay={d(78, 76)} />
        </Beat>
        <Beat name="Chapter" at={c(68)} until={c(72)}>
          <CineChapter n={4} title="The white lumps" />
        </Beat>
      </Scene>

      {/* ───────── PIECE 5: NO STEEL ───────── */}
      <Scene name="Piece 5 · No steel" from={c(79)} to={c(87)}>
        <Beat name="No rust" at={c(79)} until={c(82)}>
          <PantheonPiazza cam={{ from: { zoom: 1.1 }, to: { zoom: 1.16 } }} />
        </Beat>
        <Beat name="Shape" at={c(82)} until={c(85)}>
          <ForceBeat />
        </Beat>
        <Beat name="Lighter at the top" at={c(85)}>
          <PantheonBandsBeat />
          <TitlePanel text="Changing the recipe **as they went up**" delay={10} size={34} />
        </Beat>
        <Beat name="Chapter" at={c(79)} until={c(82)}>
          <CineChapter n={5} title="No steel" />
        </Beat>
      </Scene>

      {/* ───────── EVIDENCE ───────── */}
      <Scene name="Evidence" from={c(87)} to={c(107)}>
        <Beat name="Prove it" at={c(87)} until={c(89)}>
          <LabShot people="jackson" />
          <CineQuestion text="That's the theory." sub="But how much can we actually prove?" />
        </Beat>
        <Beat name="Drill cores" at={c(89)} until={c(92)}>
          <DrillBeat />
          <TitlePanel text="**2017** · cores from Roman harbours" delay={d(90, 89)} />
        </Beat>
        <Beat name="Minerals" at={c(92)} until={c(94)}>
          <LabShot people="jackson" cam={{ from: { zoom: 1.05 }, to: { zoom: 1.12 } }} />
          <DocCard
            kind="documented"
            eyebrow="Peer-reviewed study"
            title="New minerals inside"
            lines={["Aluminous tobermorite", "Phillipsite, growing through the concrete"]}
            cite="Jackson et al., American Mineralogist (2017)"
            x={1300}
            y={420}
            w={880}
          />
        </Beat>
        <Beat name="Hot vs cold" at={c(94)} until={c(97)}>
          <Graded grade="lab">
            <LabBackdrop />
            <Thermometer level={0.92} x={600} y={300} label="LAB" />
            <Thermometer level={0.2} x={1240} y={300} label="SEA" />
          </Graded>
          <TitlePanel text="Lab: **high temperatures**" x={420} y={720} size={30} delay={d(95, 94)} />
          <TitlePanel text="Rome: **sea temperature, centuries**" x={1000} y={720} size={30} delay={d(96, 94)} />
        </Beat>
        <Beat name="MIT lab" at={c(97)} until={c(102)}>
          <LabShot people="mit" />
          <TitlePanel text="**2023** · Roman city-wall samples" sub="lime lumps formed at high temperature" delay={d(99, 97)} />
          <CineBadge kind="documented" delay={d(100, 97)} />
        </Beat>
        <Beat name="Crack test" at={c(102)} until={c(104)}>
          <LabShot people="mit" cam={{ from: { zoom: 1.08 }, to: { zoom: 1.14 } }} />
          <TitlePanel text="Then they **tried it themselves**" delay={10} />
        </Beat>
        <Beat name="Two weeks" at={c(104)}>
          <LabCrackTest />
          <CineBadge kind="experimental" delay={10} />
          <CineSource text="Seymour, Masic et al., Science Advances (2023)" delay={10} />
        </Beat>
      </Scene>

      {/* ───────── COMPLICATION ───────── */}
      <Scene name="Complication" from={c(107)} to={c(121)}>
        <Beat name="Not the whole story" at={c(107)} until={c(108)}>
          <ModernCityShot engineer={false} />
          <CineQuestion text="But this isn't the **whole story.**" />
        </Beat>
        <Beat name="Weaker" at={c(108)} until={c(110)}>
          <ModernCityShot engineer={false} />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.45)" }} />
          <BarChart
            title="Compressive strength (squeezing)"
            max={100}
            bars={[
              { label: "Modern concrete", value: 100, display: "much stronger", color: "#5BC0EB" },
              { label: "Roman concrete", value: 30, display: "much weaker", color: "#F2C26B" },
            ]}
            note="Illustrative proportions only"
          />
        </Beat>
        <Beat name="Slow" at={c(110)} until={c(113)}>
          <Graded grade="lab">
            <LabBackdrop />
          </Graded>
          <StrengthCurve draw={1} />
        </Beat>
        <Beat name="Ash only in places" at={c(113)} until={c(115)}>
          <AshZonesBeat />
        </Beat>
        <Beat name="Survivors" at={c(115)} until={c(118)}>
          <SurvivorBeat />
        </Beat>
        <Beat name="Lab caveat" at={c(118)}>
          <LabShot people="mit" />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.4)" }} />
          <CaveatCard />
          <CineBadge kind="experimental" delay={10} />
        </Beat>
      </Scene>

      {/* ───────── WHAT WE KNOW ───────── */}
      <Scene name="What we know" from={c(121)} to={c(132)}>
        <Beat name="Recap" at={c(121)}>
          <RomeShot blur crowd={false} cam={{ from: { zoom: 1.04 }, to: { zoom: 1.08 }, dur: 600 }} />
          <AbsoluteFill style={{ background: "rgba(10,8,14,0.35)" }} />
          <CineRecap
            items={[
              { kind: "documented", text: "Lime + volcanic ash, recipe written down", delay: d(122, 121) },
              { kind: "documented", text: "Marine concrete grew new minerals", delay: d(125, 121) },
              { kind: "experimental", text: "Hot-mixed lime lumps can heal cracks", delay: d(127, 121) },
              { kind: "reconstruction", text: "Exactly how each workshop mixed it", delay: d(129, 121) },
              { kind: "reconstruction", text: "How much the builders understood", delay: d(131, 121) },
            ]}
          />
        </Beat>
      </Scene>

      {/* ───────── PAYOFF ───────── */}
      <Scene name="Payoff" from={c(132)} to={c(143)}>
        <Beat name="Why" at={c(132)} until={c(133)}>
          <HarbourShot grade="sea" people={false} />
          <CineQuestion text="So why does it **heal itself?**" />
        </Beat>
        <Beat name="Kept changing" at={c(133)} until={c(134)}>
          <HarbourShot grade="golden" sky="golden" people={false} cam={{ from: { zoom: 1.05 }, to: { zoom: 1.12 } }} />
          <CineQuestion text="Because it **kept changing.**" />
        </Beat>
        <Beat name="Ash" at={c(134)} until={c(135)}>
          <Graded grade="lab">
            <LabBackdrop />
            <Microscope>
              <AshReaction water={1} bind={1} />
            </Microscope>
          </Graded>
        </Beat>
        <Beat name="Crystals" at={c(135)} until={c(136)}>
          <Graded grade="lab">
            <LabBackdrop tint="#14303E" />
            <Microscope>
              <SeaCrystals flow={1} dissolve={1} grow={1} />
            </Microscope>
          </Graded>
        </Beat>
        <Beat name="Lumps" at={c(136)} until={c(137)}>
          <Graded grade="lab">
            <LabBackdrop tint="#2A2620" />
            <CrackHeal crack={1} water={1} dissolve={1} fill={1} />
          </Graded>
        </Beat>
        <Beat name="Day one vs last" at={c(137)} until={c(139)}>
          <SplitTruth />
        </Beat>
        <Beat name="Engineers today" at={c(139)}>
          <LabShot people="engineers" />
          <TitlePanel text="Borrowing Roman ideas: **ash + hot-mixed lime**" sub="longer life · less CO₂" delay={10} />
        </Beat>
      </Scene>

      {/* ───────── NEXT ───────── */}
      <Scene name="Next" from={c(143)} to={EP02_DURATION}>
        <Beat name="Aqueduct" at={c(143)}>
          <AqueductBeat />
          <NextCard title={"How Did the Romans Make\nWater Flow Uphill?"} delay={d(146, 143)} />
        </Beat>
      </Scene>

      <Letterbox />
      <CineBug />
      <CineCaptions cues={CUES} />
    </AbsoluteFill>
  );
};

/* ---------- remaining composite beats ---------- */

const MiniClue: React.FC = () => {
  const frame = useCurrentFrame();
  const a = ease(frame, 50, 15);
  const b = ease(frame, 50 + (c(14) - c(12) - 50), 15);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 60 }}>
      <Sfx name="pop" at={50} volume={0.4} />
      <Sfx name="pop" at={c(14) - c(12)} volume={0.4} />
      <div style={{ opacity: a, background: "rgba(18,14,22,0.78)", borderRadius: 14, padding: "16px 28px", fontFamily: FONT.sans, fontWeight: 800, fontSize: 34, color: "#9ED8F5" }}>🌊 a reaction with the sea</div>
      <div style={{ opacity: b, background: "rgba(18,14,22,0.78)", borderRadius: 14, padding: "16px 28px", fontFamily: FONT.sans, fontWeight: 800, fontSize: 34, color: "#FFF7E8" }}>⚪ something that looks like a mistake</div>
    </div>
  );
};

const IngredientRow: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const items = [
    { t: "Lime", c: "#F3F1EA" },
    { t: "Volcanic ash", c: "#6E6A66" },
    { t: "Rock & rubble", c: "#8E7A60" },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 250, display: "flex", justifyContent: "center", gap: 40 }}>
      {items.map((it, i) => (
        <React.Fragment key={it.t}>
          <Sfx name="pop" at={at + i * 14} volume={0.4} />
          <div style={{ opacity: ease(frame, at + i * 14, 12), translate: `0 ${(1 - ease(frame, at + i * 14, 12)) * 30}px`, background: "rgba(18,14,22,0.82)", borderRadius: 16, padding: "18px 28px", display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 46, height: 46, borderRadius: 999, background: it.c, border: "3px solid #000" }} />
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 38, color: "#FFF7E8" }}>{it.t}</div>
          </div>
          {i < 2 ? <div style={{ alignSelf: "center", fontSize: 50, color: "#F2C26B", fontWeight: 800, opacity: ease(frame, at + i * 14 + 8, 10) }}>+</div> : null}
        </React.Fragment>
      ))}
    </div>
  );
};

const MapBeat: React.FC = () => {
  const zoom = useT(d(53, 52), d(53, 52) + 60);
  const pozz = useT(d(53, 52) + 40, d(53, 52) + 60);
  return (
    <>
      <ItalyMap zoom={zoom} pozzuoli={pozz} />
      <Sfx name="whoosh-long" at={d(53, 52)} volume={0.35} />
      <Sfx name="pop" at={d(53, 52) + 40} volume={0.4} />
      <TitlePanel text="Pozzuoli → **pozzolana**" sub="ash still named after the town" x={1100} y={700} delay={d(54, 52)} />
    </>
  );
};

const AshZonesBeat: React.FC = () => {
  const zones = useT(10, 50);
  return (
    <>
      <ItalyMap zoom={0} pozzuoli={1} ashZones={zones} />
      <TitlePanel text="The best ash: **only in certain places**" delay={10} />
    </>
  );
};

const MarineFill: React.FC = () => {
  const fill = useT(d(59, 58), d(62, 58));
  return (
    <>
      <MarineBuildShot fill={fill} />
      <Sfx name="sand-drag" at={d(59, 58)} volume={0.3} />
      <Sfx name="sand-drag" at={d(59, 58) + 110} volume={0.3} />
      <Sfx name="thud" at={d(61, 58)} volume={0.4} />
    </>
  );
};

const LumpsBeat: React.FC = () => {
  const tag = useT(d(70, 68), d(70, 68) + 40);
  const zoom = useT(d(70, 68) + 20, d(70, 68) + 50);
  const frame = useCurrentFrame();
  const sloppy = ease(frame, d(71, 68), 12);
  return (
    <Graded grade="fresco">
      <LimeLumps zoom={zoom} tag={tag} />
      <Sfx name="whoosh" at={d(70, 68) + 20} volume={0.35} />
      <Sfx name="stamp" at={d(71, 68)} volume={0.5} />
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 420,
          rotate: "-10deg",
          opacity: sloppy,
          scale: String(1.4 - 0.4 * sloppy),
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 60,
          color: "#FF6B5A",
          border: "8px solid #FF6B5A",
          borderRadius: 14,
          padding: "8px 24px",
          background: "rgba(20,10,10,0.7)",
        }}
      >
        “SLOPPY MIXING?”
      </div>
    </Graded>
  );
};

const DrillBeat: React.FC = () => {
  const drill = useT(d(91, 89), d(91, 89) + 80);
  return (
    <>
      <DrillShot drill={drill} />
      <Sfx name="sand-drag" at={d(91, 89)} volume={0.4} />
      <Sfx name="sand-drag" at={d(91, 89) + 100} volume={0.35} />
    </>
  );
};

const CaveatCard: React.FC = () => {
  const frame = useCurrentFrame();
  const b = ease(frame, d(120, 118), 15);
  return (
    <div style={{ position: "absolute", left: 960, top: 470, translate: "-50% -50%", width: 1100, background: "rgba(18,14,22,0.85)", borderRadius: 24, padding: "40px 50px", fontFamily: FONT.sans }}>
      <Sfx name="pop" at={10} volume={0.4} />
      <Sfx name="pop" at={d(120, 118)} volume={0.4} />
      <div style={{ fontWeight: 800, fontSize: 44, color: "#7CE0A3", opacity: ease(frame, 10, 12) }}>✓ Strong evidence for how the mechanism works</div>
      <div style={{ fontWeight: 800, fontSize: 44, color: "#F2C26B", marginTop: 26, opacity: b }}>? Not proof of how every Roman batch was mixed</div>
    </div>
  );
};

const SplitTruth: React.FC = () => {
  const frame = useCurrentFrame();
  const r = ease(frame, d(138, 137), 15);
  return (
    <AbsoluteFill style={{ flexDirection: "row" }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRight: "6px solid #000" }}>
        <div style={{ position: "absolute", left: -480, width: 1920, height: 1080 }}>
          <ModernCityShot engineer={false} />
        </div>
        <Big text="Strong on" big="day one" color="#9FD3F0" o={ease(frame, 0, 12)} />
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -480, width: 1920, height: 1080 }}>
          <HarbourShot grade="golden" sky="golden" people={false} />
        </div>
        <Big text="Built to" big="last" color="#F2C26B" o={r} />
      </div>
      <Sfx name="whoosh" volume={0.3} />
      <Sfx name="whoosh" at={d(138, 137)} volume={0.3} />
    </AbsoluteFill>
  );
};

const Big: React.FC<{ text: string; big: string; color: string; o: number }> = ({ text, big, color, o }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: o, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
    <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 44, color: "#FFF7E8", letterSpacing: 3 }}>{text.toUpperCase()}</div>
    <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 130, color }}>{big}</div>
  </div>
);

const AqueductBeat: React.FC = () => {
  const draw = useT(0, d(145, 143) + 30);
  return (
    <>
      <AqueductShot draw={draw} />
      <Sfx name="water" at={d(145, 143)} volume={0.35} />
      <TitlePanel text="A city of a million people · **no pumps**" delay={d(145, 143)} />
    </>
  );
};
