import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, FONT, VIDEO } from "../../theme";
import { Beat, Scene, makeCueFrame } from "../../lib/timeline";
import { CUES } from "./captions";
import {
  BigNumber,
  Captions,
  ChannelBug,
  ChapterTitle,
  EvidenceBadge,
  ForceGauge,
  Heading,
  IconCard,
  Paper,
  QuestionCard,
  Row,
  SourceCard,
  SourceTag,
  SplitCompare,
  TimelineBar,
} from "../../components/ui";
import { MapReveal } from "../../components/MapReveal";
import {
  Alien,
  Block,
  Boat,
  Bone,
  Bread,
  Car,
  Chisel,
  Clock,
  Painting,
  Person,
  Pulley,
  Pyramid,
  SandTray,
  Scroll,
  Sledge,
  Tomb,
  Wheel,
  Whip,
} from "../../components/art";
import {
  Grains,
  HatnubRamp,
  IceSlide,
  NextNorth,
  Plough,
  RampSlope,
  RampTheories,
  Recap,
  RitualOrEngineering,
  RiverRun,
  SledgeDiagram,
  TombPainting,
  WaterCurve,
  WheelSink,
} from "./scenes";
import { ease } from "../../lib/anim";
import { Sfx } from "../../components/sfx";
import { Atmosphere, DesertBackdrop, SandGround, Shadow } from "../../components/scenery";

const c = makeCueFrame(CUES, VIDEO.fps);
/** Frames from cue `from` to cue `n` (for delays inside a beat). */
const d = (n: number, from: number) => c(n) - c(from);

const AUDIO_FRAMES = Math.ceil((CUES[CUES.length - 1].endMs / 1000) * VIDEO.fps);
export const EP01_DURATION = AUDIO_FRAMES + 2 * VIDEO.fps;

const Center: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = -60 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ translate: `0px ${y}px` }}>{children}</div>
  </AbsoluteFill>
);

const PyramidRise: React.FC<{ markerAt: number; dur: number }> = ({ markerAt, dur }) => {
  const frame = useCurrentFrame();
  const build = ease(frame, 0, dur);
  const m = ease(frame, markerAt, 20);
  return (
    <AbsoluteFill>
      <DesertBackdrop horizon={830} pyramids={false} />
      <Sfx name="wind" volume={0.3} />
      <Sfx name="riser" at={Math.max(0, dur - 50)} volume={0.3} />
      <Sfx name="tick" at={markerAt} volume={0.5} />
      <Shadow x={540} y={838} w={900} opacity={0.3} />
      <div style={{ position: "absolute", left: 560, top: 830 - 496 }}>
        <Pyramid width={800} build={build} />
      </div>
      <SandGround top={830} />
      <div style={{ position: "absolute", left: 1400, top: 334, height: 496, borderLeft: `5px dashed ${C.accent}`, opacity: m }} />
      <div style={{ position: "absolute", left: 1430, top: 520, opacity: m }}>
        <BigNumber to={146} dur={30} label="metres" color={C.accent} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 750 }}>
        <Person width={40} />
      </div>
    </AbsoluteFill>
  );
};

export const Episode01: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, fontFamily: FONT.sans }}>
      <Paper />
      <Audio src={staticFile("ep01/voiceover.mp3")} />
      <Sfx name="drone" volume={0.25} />

      {/* ───────────── COLD OPEN ───────────── */}
      <Scene name="Cold open" from={c(1)} to={c(7)}>
        <Beat name="2.3M blocks" at={c(1)} until={c(2)}>
          <Center>
            <BigNumber to={2300000} dur={60} label="blocks of stone" />
          </Center>
        </Beat>
        <Beat name="Heavier than a car" at={c(2)} until={c(3)}>
          <Sfx name="thud" at={2} volume={0.6} />
          <Sfx name="pop" at={14} volume={0.35} />
          <Row gap={120}>
            <div style={{ textAlign: "center" }}>
              <Block width={420} />
            </div>
            <div style={{ alignSelf: "flex-end" }}>
              <Car width={340} />
            </div>
          </Row>
          <Heading text="Many heavier than a car" top={150} />
        </Beat>
        <Beat name="No tools / pulleys / wheels" at={c(3)} until={c(4)}>
          <Row>
            <IconCard icon={<Chisel width={180} />} label="No iron tools" crossed crossDelay={15} />
            <IconCard icon={<Pulley width={180} />} label="No pulleys" sub="as we know them" delay={40} crossed crossDelay={15} />
            <IconCard icon={<Wheel width={170} />} label="No wheels" delay={100} crossed crossDelay={10} />
          </Row>
        </Beat>
        <Beat name="146 m" at={c(4)} until={c(6)}>
          <PyramidRise markerAt={d(5, 4)} dur={d(6, 4) - 20} />
        </Beat>
        <Beat name="Question" at={c(6)}>
          <QuestionCard text="So how did they actually move them?" />
        </Beat>
      </Scene>

      {/* ───────────── MYTHS & CLUES ───────────── */}
      <Scene name="Myths" from={c(7)} to={c(14)}>
        <Beat name="Popular answers" at={c(7)} until={c(11)}>
          <Heading text="The popular answers" />
          <Row gap={80}>
            <IconCard icon={<Whip width={180} />} label="Armies of slaves" delay={d(8, 7)} crossed crossDelay={d(10, 8)} width={480} />
            <IconCard icon={<Alien width={180} />} label="Not human at all" delay={d(9, 7)} crossed crossDelay={d(10, 9)} width={480} />
          </Row>
        </Beat>
        <Beat name="Three clues" at={c(11)} until={c(13)}>
          <Heading text="Three clues" />
          <Row>
            <IconCard icon={<Painting width={220} />} label="A tomb painting" />
            <IconCard icon={<Scroll width={220} />} label="A 4,500-year-old logbook" delay={d(12, 11)} />
            <IconCard icon={<SandTray width={220} />} label="A tray of wet sand" delay={d(12, 11) + 75} />
          </Row>
        </Beat>
        <Beat name="One at a time" at={c(13)}>
          <QuestionCard text="One problem at a time." />
        </Beat>
      </Scene>

      {/* ───────────── CONTEXT ───────────── */}
      <Scene name="Context" from={c(14)} to={c(31)}>
        <Beat name="Map" at={c(14)} until={c(24)}>
          <MapReveal
            markers={[
              { x: 870, y: 400, label: "Giza", sub: "c. 2560 BC · Khufu", delay: 15, side: "left" },
              { x: 935, y: 445, label: "Tura", sub: "fine white limestone", delay: d(20, 14) },
              { x: 826, y: 960, label: "Aswan", sub: "granite · 800+ km south", delay: d(21, 14) },
            ]}
            routes={[
              {
                d: "M 826 960 C 832 900, 800 880, 840 820 S 900 700, 880 600 S 860 470, 885 410",
                delay: d(22, 14),
                dur: 60,
              },
            ]}
          />
        </Beat>
        <Beat name="Core blocks on site" at={c(17)} until={c(20)}>
          <div style={{ position: "absolute", left: 120, top: 330 }}>
            <IconCard icon={<Block width={240} />} label="Core blocks" sub="quarried on the plateau itself" width={440} />
          </div>
        </Beat>
        <Beat name="Granite beams" at={c(23)} until={c(24)}>
          <div style={{ position: "absolute", left: 1200, top: 600 }}>
            <IconCard icon={<Block width={300} color="#B07D72" />} label="Granite beams" sub="estimated 50+ tonnes" width={460} />
          </div>
        </Beat>
        <Beat name="Workers" at={c(24)} until={c(28)}>
          <Heading text="And the people doing the moving?" />
          <Row>
            <IconCard icon={<Bread width={190} />} label="Bakeries" delay={d(25, 24)} />
            <IconCard icon={<Bone width={190} />} label="Cattle & sheep bones" delay={d(26, 24)} />
            <IconCard icon={<Tomb width={190} />} label="Workers' own tombs" delay={d(27, 24)} />
          </Row>
          <EvidenceBadge kind="documented" delay={d(25, 24)} />
          <SourceTag text="Lehner / AERA (workers' town); Hawass (workers' cemetery)" delay={d(25, 24)} />
        </Beat>
        <Beat name="Not slaves" at={c(28)}>
          <QuestionCard text="These weren't slaves." sub="Organised crews · rotating labourers · housed and fed by the state" />
          <EvidenceBadge kind="documented" />
        </Beat>
      </Scene>

      {/* ───────────── THE REAL PROBLEM ───────────── */}
      <Scene name="Real problem" from={c(31)} to={c(49)}>
        <Beat name="Weight" at={c(31)} until={c(34)}>
          <Sfx name="thud" at={4} volume={0.6} />
          <Sfx name="pop" at={20} volume={0.4} />
          <Heading text="The weight?" />
          <Row gap={60} y={-20}>
            <div style={{ textAlign: "center" }}>
              <Block width={420} label="≈ 2.5 t" />
            </div>
            <div style={{ fontFamily: FONT.serif, fontSize: 140, fontWeight: 800, color: C.ink, alignSelf: "center", opacity: 0.6 }}>≈</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Car width={300} />
              <Car width={300} />
            </div>
          </Row>
        </Beat>
        <Beat name="Ice" at={c(34)} until={c(36)}>
          <IceSlide />
        </Beat>
        <Beat name="Friction" at={c(36)} until={c(38)}>
          <QuestionCard text="The real enemy: friction." sub="And in Egypt, friction meant sand." />
        </Beat>
        <Beat name="Dry sand" at={c(38)} until={c(42)}>
          <Heading text="Dry sand" color={C.accent} />
          <Plough label="RUNNERS SINK · SAND PILES UP" />
        </Beat>
        <Beat name="The clock" at={c(42)} until={c(47)}>
          <ClockBeat />
          <Sfx name="clock" volume={0.35} />
          <Sfx name="clock" at={180} volume={0.3} />
          <EvidenceBadge kind="calc" delay={d(45, 42)} />
        </Beat>
        <Beat name="Again and again" at={c(47)}>
          <QuestionCard text="One heavy stone…" sub="again and again, without ever stopping." />
        </Beat>
      </Scene>

      {/* ───────────── PIECE 1: SLEDGE ───────────── */}
      <Scene name="Piece 1 · Sledge" from={c(49)} to={c(60)}>
        <Beat name="Five pieces" at={c(49)} until={c(50)}>
          <QuestionCard text="The answer comes in five pieces." />
        </Beat>
        <Beat name="Wheel" at={c(51)} until={c(56)}>
          <WheelSink crackAt={d(55, 51)} />
        </Beat>
        <Beat name="Sledge" at={c(56)}>
          <SledgeDiagram />
        </Beat>
        <Beat name="Chapter" at={c(50)}>
          <ChapterTitle n={1} title="The sledge" />
        </Beat>
      </Scene>

      {/* ───────────── PIECE 2: THE JAR ───────────── */}
      <Scene name="Piece 2 · The jar" from={c(60)} to={c(68)}>
        <Beat name="Painting" at={c(61)} until={c(66)}>
          <TombPainting pourAt={d(65, 61)} />
          <EvidenceBadge kind="documented" delay={10} />
          <SourceTag text="Stylised redraw · tomb of Djehutihotep, Deir el-Bersha (c. 1900 BC)" delay={10} />
        </Beat>
        <Beat name="Ritual?" at={c(66)}>
          <RitualOrEngineering flipAt={d(67, 66)} />
        </Beat>
        <Beat name="Chapter" at={c(60)}>
          <ChapterTitle n={2} title="The man with the jar" />
        </Beat>
      </Scene>

      {/* ───────────── PIECE 3: WET SAND ───────────── */}
      <Scene name="Piece 3 · Wet sand" from={c(68)} to={c(75)}>
        <Beat name="Grains" at={c(69)} until={c(73)}>
          <SplitCompare
            left={{ label: "Dry sand: collapses", node: <Grains />, color: C.accent }}
            right={{ label: "Damp sand: holds", node: <Grains wet />, color: C.experimental }}
            rightDelay={d(71, 69)}
          />
        </Beat>
        <Beat name="Glide" at={c(73)}>
          <Plough wet label="FIRM SURFACE · THE SLEDGE GLIDES" />
        </Beat>
        <Beat name="Chapter" at={c(68)}>
          <ChapterTitle n={3} title="Wet sand" />
        </Beat>
      </Scene>

      {/* ───────────── PIECE 4: RIVER ───────────── */}
      <Scene name="Piece 4 · River" from={c(75)} to={c(82)}>
        <Beat name="Boat" at={c(76)} until={c(80)}>
          <RiverRun />
          <Heading text="Boats · canals · the annual flood" top={200} size={48} delay={d(78, 76)} />
        </Beat>
        <Beat name="Division of labour" at={c(80)}>
          <Row>
            <IconCard icon={<Boat width={220} />} label="Boats" sub="for distance" />
            <IconCard icon={<Sledge width={240} />} label="Sledges" sub="for the last stretch" delay={30} />
            <IconCard icon={<Person width={70} lean={20} armOut />} label="People" sub="only where they had to" delay={d(81, 80)} />
          </Row>
        </Beat>
        <Beat name="Chapter" at={c(75)}>
          <ChapterTitle n={4} title="Let the river lift" />
        </Beat>
      </Scene>

      {/* ───────────── PIECE 5: RAMP ───────────── */}
      <Scene name="Piece 5 · Ramp" from={c(82)} to={c(89)}>
        <Beat name="Ramp" at={c(83)} until={c(87)}>
          <RampSlope />
        </Beat>
        <Beat name="Prove it" at={c(87)}>
          <QuestionCard text="That's the theory." sub="But how much of it can we actually prove?" />
        </Beat>
        <Beat name="Chapter" at={c(82)} until={c(87)}>
          <ChapterTitle n={5} title="Up the ramp" />
        </Beat>
      </Scene>

      {/* ───────────── EVIDENCE ───────────── */}
      <Scene name="Evidence" from={c(89)} to={c(109)}>
        <Beat name="Amsterdam" at={c(89)} until={c(96)}>
          <SplitCompare
            left={{ label: "Dry sand", node: <GaugeBox v={1} />, color: C.accent }}
            right={{ label: "Right amount of water", node: <GaugeBox v={1} drop={d(93, 89)} />, color: C.experimental }}
            rightDelay={d(92, 89)}
          />
          <EvidenceBadge kind="experimental" delay={d(90, 89)} />
          <SourceTag text="Fall et al., Physical Review Letters (2014) · University of Amsterdam" delay={d(90, 89)} />
        </Beat>
        <Beat name="Curve" at={c(96)} until={c(101)}>
          <WaterCurve muddyAt={d(97, 96)} />
        </Beat>
        <Beat name="Wadi al-Jarf" at={c(101)} until={c(104)}>
          <MapReveal
            markers={[
              { x: 870, y: 400, label: "Giza", delay: 0, side: "left" },
              { x: 935, y: 445, label: "Tura", delay: 0 },
              { x: 1530, y: 560, label: "Wadi al-Jarf", sub: "Red Sea harbour · papyri found 2013", delay: d(102, 101) },
            ]}
          />
        </Beat>
        <Beat name="Merer" at={c(104)}>
          <SourceCard
            kind="documented"
            eyebrow="Wadi al-Jarf papyri"
            title="The Diary of Merer"
            lines={["Oldest inscribed papyri found in Egypt", "A boat crew's day-by-day logbook", "Tura limestone → Giza, under Khufu"]}
            cite="Pierre Tallet, The Red Sea Scrolls (2021)"
            icon={<Scroll width={260} />}
          />
        </Beat>
      </Scene>

      {/* ───────────── COMPLICATION ───────────── */}
      <Scene name="Complication" from={c(109)} to={c(131)}>
        <Beat name="Not perfect" at={c(109)} until={c(111)}>
          <QuestionCard text="But the evidence isn't perfect." />
        </Beat>
        <Beat name="650-year gap" at={c(111)} until={c(115)}>
          <TimelineBar
            start={-2700}
            end={-1750}
            events={[
              { year: -2560, label: "Great Pyramid", sub: "Khufu", delay: 0, color: C.ink },
              { year: -1900, label: "Tomb painting", sub: "Djehutihotep", delay: d(112, 111), color: C.accent },
            ]}
            gap={{ from: -2560, to: -1900, label: "≈ 650 years", delay: d(113, 111) }}
          />
        </Beat>
        <Beat name="Model vs beam" at={c(115)} until={c(117)}>
          <SplitCompare
            left={{ label: "In the lab", node: <Center y={40}><SandTray width={300} /></Center> }}
            right={{ label: "At Giza", node: <Center y={40}><Block width={560} color="#B07D72" label="50 t granite" /></Center> }}
            rightDelay={d(116, 115)}
          />
        </Beat>
        <Beat name="Ramp theories" at={c(117)} until={c(124)}>
          <Heading text="The shape of the ramps" />
          <RampTheories delays={[d(118, 117), d(120, 117), d(121, 117), d(122, 117)]} />
          <EvidenceBadge kind="reconstruction" delay={d(118, 117)} />
        </Beat>
        <Beat name="Hatnub" at={c(124)}>
          <HatnubRamp ropeAt={d(126, 124)} />
          <EvidenceBadge kind="documented" delay={d(125, 124)} />
          <SourceTag text="IFAO & University of Liverpool, Hatnub quarry (2018)" delay={d(125, 124)} />
        </Beat>
      </Scene>

      {/* ───────────── WHAT WE KNOW ───────────── */}
      <Scene name="What we know" from={c(131)} to={c(144)}>
        <Beat name="Recap" at={c(131)}>
          <Recap
            items={[
              { kind: "documented", text: "Stone mostly quarried on site; the rest by boat & canal", delay: d(133, 131) },
              { kind: "documented", text: "Heavy loads on sledges, water poured in front", delay: d(135, 131) },
              { kind: "documented", text: "Organised, fed, honoured workers", delay: d(140, 131) },
              { kind: "experimental", text: "The right water ≈ halves the force", delay: d(138, 131) },
              { kind: "reconstruction", text: "The exact ramp design", delay: d(141, 131) + 40 },
              { kind: "reconstruction", text: "How the top blocks were placed", delay: d(142, 131) },
            ]}
          />
        </Beat>
      </Scene>

      {/* ───────────── PAYOFF ───────────── */}
      <Scene name="Payoff" from={c(144)} to={c(153)}>
        <Beat name="So how" at={c(144)} until={c(145)}>
          <QuestionCard text="So how did they do it?" />
        </Beat>
        <Beat name="Chain" at={c(145)} until={c(150)}>
          <Row gap={30}>
            <IconCard icon={<Boat width={200} />} label="Boats" sub="most of the way" width={380} />
            <IconCard icon={<Sledge width={230} />} label="Wet-sand sledges" sub="across the ground" delay={d(146, 145)} width={380} />
            <IconCard icon={<Pyramid width={230} build={0.7} />} label="Ramps" sub="of some shape" delay={d(147, 145)} width={380} />
            <IconCard
              icon={
                <div style={{ display: "flex" }}>
                  <Person width={50} />
                  <Person width={50} />
                  <Person width={50} />
                </div>
              }
              label="Organised people"
              sub="one block at a time"
              delay={d(148, 145)}
              width={380}
            />
          </Row>
        </Beat>
        <Beat name="No aliens" at={c(150)}>
          <QuestionCard text="No aliens. No miracle." sub="Just very good engineering — and a man with a jar of water." />
        </Beat>
      </Scene>

      {/* ───────────── NEXT ───────────── */}
      <Scene name="Next episode" from={c(153)} to={EP01_DURATION}>
        <Beat name="North" at={c(153)}>
          <NextNorth textAt={d(154, 153)} cardAt={d(157, 153)} />
        </Beat>
      </Scene>

      <Atmosphere />
      <ChannelBug />
      <Captions cues={CUES} />
    </AbsoluteFill>
  );
};

const ClockBeat: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 90, paddingBottom: 140 }}>
      <ClockSpin frame={frame} />
      <div>
        <div >
          <BigNumber to={2} dur={20} label="minutes per block" color={C.accent} />
        </div>
        <div style={{ marginTop: 30, fontSize: 30, color: C.inkSoft, textAlign: "center", opacity: ease(frame, 120, 20), fontFamily: FONT.sans }}>
          2.3M blocks ÷ (20 yrs × 365 days × 10 hrs) ≈ 1 every 1.9 min
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ClockSpin: React.FC<{ frame: number }> = ({ frame }) => <Clock width={380} t={frame / 240} />;

const GaugeBox: React.FC<{ v: number; drop?: number }> = ({ v, drop }) => {
  const frame = useCurrentFrame();
  const value = drop !== undefined ? v - 0.5 * ease(frame, drop, 40) : v;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40 }}>
      {drop !== undefined ? (
        <>
          <Sfx name="water" at={drop - 30} volume={0.35} />
          <Sfx name="whoosh" at={drop} volume={0.35} />
          <Sfx name="ding" at={drop + 40} volume={0.3} />
        </>
      ) : null}
      <Sledge width={360} />
      <ForceGauge value={value} label="pulling force" color={drop !== undefined ? C.experimental : C.accent} width={560} />
      {drop !== undefined ? (
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 34, color: C.experimental, opacity: ease(frame, drop + 120, 20) }}>
          ½ the force → ½ the people on the rope
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
