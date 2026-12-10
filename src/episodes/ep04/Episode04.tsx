import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { FONT, VIDEO } from "../../theme";
import { ease, pop } from "../../lib/anim";
import { Beat, Scene, makeCueFrame } from "../../lib/timeline";
import { Sfx } from "../../components/sfx";
import { Letterbox } from "../../cinematic/look";
import { BigStat, Callout, CineBadge, CineBug, CineCaptions, CineChapter, CineQuestion, CineSource, DocCard, GLASS, GOLD, NextCard, TitlePanel } from "../../cinematic/overlays";
import { BridgeShot, CountryShot, FrontinusShot, RoadShot, RomeStreetShot } from "./shots";
import { Castellum, ChorobatesClose, HeightFuel, HiddenChannel, IllegalTap, LeadPipe, LyonMap, NimesProfile, RouteMap, Siphon, SlopeDiagram, StepSurvey, ThumbField } from "./diagrams";
import { CUES } from "./captions";

const c = makeCueFrame(CUES, VIDEO.fps);
const d = (n: number, from: number) => c(n) - c(from);

const AUDIO_FRAMES = Math.ceil((CUES[CUES.length - 1].endMs / 1000) * VIDEO.fps);
export const EP04_DURATION = AUDIO_FRAMES + 2 * VIDEO.fps;

const useT = (a: number, b: number) => ease(useCurrentFrame(), a, Math.max(1, b - a));

const Dim: React.FC<{ o?: number }> = ({ o = 0.45 }) => <AbsoluteFill style={{ background: `rgba(10,8,14,${o})` }} />;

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
          rotate: "-10deg",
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

/* ---------- composite beats ---------- */

const SlopeBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const mode = frame < d(34, 32) ? "ok" : frame < d(35, 32) ? "steep" : frame < d(36, 32) ? "shallow" : "uphill";
  return (
    <>
      <SlopeDiagram mode={mode} />
      <Sfx name="water" volume={0.25} />
      <Sfx name="crack" at={d(34, 32)} volume={0.35} />
      <Sfx name="thud" at={d(36, 32)} volume={0.35} />
    </>
  );
};

const ThumbBeat: React.FC = () => {
  const k = useT(15, 55);
  return (
    <>
      <ThumbField k={k} />
      <BigStat to={2.5} decimals={1} suffix=" cm" label="PER 100 METRES" x={620} y={380} size={150} delay={0} color="#3A2E26" />
    </>
  );
};

const NoToolsBeat: React.FC = () => (
  <>
    <CountryShot cast="crew" arcade={false} cam={{ from: { zoom: 1.04 }, to: { zoom: 1.1 } }} />
    <Dim o={0.3} />
    <BigStat to={50} suffix=" km" label="OF IT" x={1380} y={330} size={170} />
    <Stamp text="NO LASERS" at={d(42, 41)} x={1240} y={640} size={48} />
    <Stamp text="NO GPS" at={d(42, 41) + 18} x={1560} y={720} size={48} />
    <Stamp text="NO MAPS" at={d(42, 41) + 36} x={1300} y={800} size={48} />
  </>
);

const FuelBeat: React.FC = () => {
  const k = useT(10, d(49, 47) + 30);
  return (
    <>
      <HeightFuel k={k} />
      <Sfx name="water" volume={0.2} />
    </>
  );
};

const ChoroBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const fill = ease(frame, d(53, 51), 30);
  const tilt = frame < d(54, 51) ? 2.2 : 2.2 * (1 - ease(frame, d(54, 51), 30));
  const line = ease(frame, d(55, 51), 20);
  return (
    <>
      <ChorobatesClose fill={fill} tilt={tilt} showLine={line} />
      <Sfx name="water" at={d(53, 51)} volume={0.35} duration={60} />
      <Sfx name="ding" at={d(54, 51) + 30} volume={0.3} />
    </>
  );
};

const SiphonBeat: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, ease(frame, d(105, start), d(108, start) - d(105, start)) * 0.62 + ease(frame, d(109, start), d(110, start) - d(109, start) + 20) * 0.38);
  const line = ease(frame, d(111, start), 20);
  return (
    <>
      <Siphon k={k} showLine={line} />
      <Sfx name="water" at={d(105, start)} volume={0.35} duration={200} />
      <Sfx name="riser" at={d(108, start)} volume={0.3} />
    </>
  );
};

const ClimbBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, 6, 16));
  return (
    <>
      <Siphon k={1} showLine={1} labels={0} />
      <Dim o={0.35} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: p, scale: String(0.9 + 0.1 * p), fontFamily: FONT.serif, fontWeight: 800, fontSize: 130, color: "#FFF7E8", textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
        Roman water <span style={{ color: GOLD }}>climbed.</span>
      </div>
      <TitlePanel text="Just never higher than **where it began**" x={560} y={620} size={36} delay={d(116, 115)} />
      <Sfx name="thud" at={6} volume={0.5} />
    </>
  );
};

/* ------------------------------------------------------------------ */

export const Episode04: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0C" }}>
      <Audio src={staticFile("ep04/voiceover.mp3")} />
      <Sfx name="drone" volume={0.2} />

      {/* ───────── 1. IMPOSSIBLE IMAGE ───────── */}
      <Scene name="Hook" from={0} to={c(9)}>
        <Beat name="River on arches" at={0} until={c(3)}>
          <BridgeShot move="hook" grade="dusk" />
          <TitlePanel text="A river · **more than 90 km long**" delay={14} />
        </Beat>
        <Beat name="Rome 100 AD" at={c(3)} until={c(6)}>
          <RomeStreetShot />
          <TitlePanel text="Rome · **around 100 AD**" delay={6} />
          <TitlePanel text="Perhaps **a million people**" y={210} size={32} delay={d(4, 3)} />
          <CineBadge kind="reconstruction" delay={d(4, 3) + 10} />
          <Pills items={[{ t: "fountains", at: d(5, 3) }, { t: "public baths", at: d(5, 3) + 30 }, { t: "day and night", at: d(5, 3) + 70, color: "#7CC8E0" }]} y={330} />
        </Beat>
        <Beat name="No pump" at={c(6)} until={c(7)}>
          <RomeStreetShot people={false} cam={{ from: { zoom: 1.12, x: -60 }, to: { zoom: 1.16, x: -60 } }} />
          <CineQuestion text="And not a single **pump.**" />
        </Beat>
        <Beat name="Question" at={c(7)}>
          <BridgeShot move="wide" />
          <CineQuestion text="How did Rome make water **flow uphill?**" size={84} dim={0.35} />
        </Beat>
      </Scene>

      {/* ───────── 2. MYTH + PROMISE ───────── */}
      <Scene name="Myth + promise" from={c(9)} to={c(18)}>
        <Beat name="Arches" at={c(9)} until={c(11)}>
          <BridgeShot move="hero" />
          <TitlePanel text="The picture: **a bridge of arches**" delay={6} />
          <Stamp text="MISLEADING" at={d(10, 9) + 6} x={1360} y={700} />
        </Beat>
        <Beat name="Hidden channel" at={c(11)} until={c(12)}>
          <HiddenChannelBeat />
        </Beat>
        <Beat name="Strange answer" at={c(12)} until={c(14)}>
          <BridgeShot move="wide" grade="dusk" />
          <Dim o={0.35} />
          <CineQuestion text="Mostly, they **didn't.**" sub="Except in one place." dim={0.1} />
        </Beat>
        <Beat name="Lyon promise" at={c(14)} until={c(16)}>
          <LyonMap k={0.35} />
          <TitlePanel text="We'll get there: **the hills around Lyon**" delay={6} />
        </Beat>
        <Beat name="Line of water" at={c(16)}>
          <ChorobatesClose fill={1} tilt={0} showLine={0} />
          <Dim o={0.25} />
          <CineQuestion text="It all depended on **a thin line of still water.**" size={72} dim={0.15} />
        </Beat>
      </Scene>

      {/* ───────── 3. ENTER THE STORY ───────── */}
      <Scene name="Story" from={c(18)} to={c(27)}>
        <Beat name="Aqua Appia" at={c(18)} until={c(20)}>
          <CountryShot cast="none" />
          <TitlePanel text="**Aqua Appia** · 312 BC" sub="Rome's first aqueduct" delay={6} />
          <TitlePanel text="+ **10 more** over five centuries" y={250} size={32} delay={d(19, 18)} />
          <CineBadge kind="documented" delay={d(19, 18)} />
        </Beat>
        <Beat name="Commissioner" at={c(20)} until={c(23)}>
          <RomeStreetShot people cam={{ from: { zoom: 1.04 }, to: { zoom: 1.1 } }} />
          <TitlePanel text="The **curator aquarum**" sub="the water commissioner" delay={d(22, 20)} />
        </Beat>
        <Beat name="Frontinus" at={c(23)} until={c(26)}>
          <FrontinusShot />
          <TitlePanel text="**Sextus Julius Frontinus**" sub="water commissioner from 97 AD" delay={6} />
          <Pills items={[{ t: "where it began", at: d(25, 23) }, { t: "how much it carried", at: d(25, 23) + 40 }, { t: "who was stealing it", at: d(25, 23) + 90, color: "#FF8A7A" }]} y={300} />
        </Beat>
        <Beat name="Thieves" at={c(26)}>
          <IllegalTapBeat />
        </Beat>
      </Scene>

      {/* ───────── 4. THE HIDDEN OBSTACLE ───────── */}
      <Scene name="Obstacle" from={c(27)} to={c(46)}>
        <Beat name="Distance" at={c(27)} until={c(31)}>
          <RoadShot />
          <TitlePanel text="The hardest part: **the distance?**" delay={6} />
          <Stamp text="NO" at={d(28, 27)} x={1400} y={520} size={90} />
          <TitlePanel text="Roman roads **crossed the whole empire**" y={250} size={32} delay={d(30, 27)} />
        </Beat>
        <Beat name="Enemy" at={c(31)} until={c(32)}>
          <CountryShot cast="crew" />
          <CineQuestion text="The real enemy was **the slope.**" />
        </Beat>
        <Beat name="Slope" at={c(32)} until={c(38)}>
          <SlopeBeat />
        </Beat>
        <Beat name="Imagine" at={c(38)} until={c(40)}>
          <CountryShot cast="surveyor" spring cam={{ from: { zoom: 1.0, x: 80 }, to: { zoom: 1.06, x: -40 } }} />
          <TitlePanel text="Imagine **you're the engineer**" sub="your spring: 50 km away" delay={6} />
          <CineBadge kind="reconstruction" delay={20} />
        </Beat>
        <Beat name="Thumb" at={c(40)} until={c(41)}>
          <ThumbBeat />
        </Beat>
        <Beat name="No tools" at={c(41)} until={c(43)}>
          <NoToolsBeat />
        </Beat>
        <Beat name="What would you do" at={c(43)}>
          <CountryShot cast="crew" arcade={false} cam={{ from: { zoom: 1.1 } }} />
          <CineQuestion text="What would **you** do?" />
          <Pills items={[{ t: "build higher", at: d(44, 43) }, { t: "dig deeper", at: d(44, 43) + 30 }, { t: "make water climb", at: d(44, 43) + 60, color: "#7CC8E0" }]} y={720} />
        </Beat>
      </Scene>

      {/* ───────── 5a. DISCOVERY 1 ───────── */}
      <Scene name="Discovery 1 · Start high" from={c(46)} to={c(50)}>
        <Beat name="Springs" at={c(46)} until={c(48)}>
          <CountryShot cast="none" spring cam={{ from: { zoom: 1.0 }, to: { zoom: 1.12, x: -260, y: -80 } }} />
          <Callout tx={500} ty={420} x={800} y={250} text="springs, rivers, lakes" sub="well above the city" delay={30} />
        </Beat>
        <Beat name="Fuel" at={c(48)}>
          <FuelBeat />
        </Beat>
        <Beat name="Chapter" at={c(46)} until={c(48)}>
          <CineChapter n={1} of={3} title="Start high" label="DISCOVERY" />
        </Beat>
      </Scene>

      {/* ───────── 5b. DISCOVERY 2 ───────── */}
      <Scene name="Discovery 2 · Level of water" from={c(50)} to={c(58)}>
        <Beat name="Chorobates" at={c(50)} until={c(56)}>
          <ChoroBeat />
        </Beat>
        <Beat name="Steps" at={c(56)} until={c(57)}>
          <StepsBeat />
        </Beat>
        <Beat name="Hills remain" at={c(57)}>
          <CountryShot cast="surveyor" cam={{ from: { zoom: 1.0 }, to: { zoom: 1.05 } }} />
          <CineQuestion text="But knowing the slope doesn't **remove the hills.**" size={74} dim={0.35} />
        </Beat>
        <Beat name="Chapter" at={c(50)} until={c(51)}>
          <CineChapter n={2} of={3} title="A level made of water" label="DISCOVERY" />
        </Beat>
      </Scene>

      {/* ───────── 5c. DISCOVERY 3 ───────── */}
      <Scene name="Discovery 3 · Around or through" from={c(58)} to={c(65)}>
        <Beat name="Route" at={c(58)} until={c(63)}>
          <RouteBeat />
        </Beat>
        <Beat name="Underground" at={c(63)}>
          <HiddenChannel reveal={1} />
          <Pills items={[{ t: "cooler", at: d(64, 63) }, { t: "cleaner", at: d(64, 63) + 20 }, { t: "harder to cut", at: d(64, 63) + 45, color: "#FF8A7A" }]} y={180} />
        </Beat>
        <Beat name="Chapter" at={c(58)} until={c(59)}>
          <CineChapter n={3} of={3} title="Around, or through" label="DISCOVERY" />
        </Beat>
      </Scene>

      {/* ───────── 6. MIDPOINT RESET ───────── */}
      <Scene name="Midpoint" from={c(65)} to={c(76)}>
        <Beat name="Plan works" at={c(65)} until={c(67)}>
          <HeightFuel k={0.55} />
          <TitlePanel text="Everything flows gently downhill · **the plan works**" delay={6} size={34} />
        </Beat>
        <Beat name="Land drops" at={c(67)} until={c(68)}>
          <CountryShot cast="crew" arcade={false} cam={{ from: { zoom: 1.08 }, to: { zoom: 1.0, y: 60 } }} />
          <CineQuestion text="…until the land **drops away.**" />
        </Beat>
        <Beat name="Detour" at={c(68)} until={c(70)}>
          <RouteMap k={0.45} detour />
        </Beat>
        <Beat name="Bridges" at={c(70)} until={c(71)}>
          <BridgeShot move="wide" />
          <TitlePanel text="Bridges · **only where they had to**" delay={6} />
        </Beat>
        <Beat name="Pont du Gard" at={c(71)} until={c(73)}>
          <BridgeShot move="hero" />
          <TitlePanel text="**Pont du Gard** · southern France" sub="carried water to Nîmes" delay={6} />
          <CineBadge kind="documented" delay={20} />
        </Beat>
        <Beat name="Stats" at={c(73)}>
          <BridgeShot move="rise" />
          <Dim o={0.2} />
          <BigStat to={50} prefix="≈ " suffix=" m" label="HIGH" x={1420} y={360} size={150} />
          <TitlePanel text="Huge blocks held by **their own weight**" sub="no mortar" delay={d(74, 73)} y={760} />
        </Beat>
      </Scene>

      {/* ───────── 7. THE PROOF HUNT ───────── */}
      <Scene name="Proof" from={c(76)} to={c(88)}>
        <Beat name="How do we know" at={c(76)} until={c(78)}>
          <BridgeShot move="channel" />
          <CineQuestion text="How do we know it **worked the way we think?**" size={76} dim={0.35} />
        </Beat>
        <Beat name="Profile" at={c(78)} until={c(81)}>
          <ProfileBeat />
        </Beat>
        <Beat name="Paperwork" at={c(81)} until={c(85)}>
          <FrontinusShot cam={{ from: { zoom: 1.06 }, to: { zoom: 1.1 } }} />
          <Dim o={0.45} />
          <DocCard kind="documented" eyebrow="Vitruvius · On Architecture, Book 8" title="The chorobates" lines={["A levelling table with a water groove"]} cite="c. 25 BC" x={560} y={470} w={760} delay={d(82, 81)} />
          <DocCard kind="documented" eyebrow="Frontinus · De aquaeductu" title="Rome's water" lines={["Every aqueduct, listed", "Maintenance crews of hundreds", "Illegal pipes found"]} cite="c. 97–98 AD" x={1360} y={520} w={760} delay={d(83, 81)} />
        </Beat>
        <Beat name="Castellum" at={c(85)}>
          <CastellumBeat />
        </Beat>
      </Scene>

      {/* ───────── 8. THE TEST THAT ALMOST BROKE IT ───────── */}
      <Scene name="Problem" from={c(88)} to={c(101)}>
        <Beat name="Problem" at={c(88)} until={c(90)}>
          <ChorobatesClose fill={1} tilt={0} />
          <Dim o={0.5} />
          <CineQuestion text="But there's a problem. **A big one.**" dim={0.1} />
        </Beat>
        <Beat name="Never found" at={c(90)} until={c(93)}>
          <ChorobatesClose fill={1} tilt={0} />
          <Dim o={0.35} />
          <Stamp text="NEVER FOUND" at={6} x={960} y={420} />
          <TitlePanel text="We only have **the description**" y={640} x={560} delay={d(91, 90)} />
          <CineBadge kind="reconstruction" delay={d(92, 90)} />
        </Beat>
        <Beat name="Uneven" at={c(93)} until={c(98)}>
          <UnevenBeat />
        </Beat>
        <Beat name="Not perfect" at={c(98)}>
          <SlopeDiagram mode="ok" />
          <TitlePanel text="It didn't need to be **perfect**" delay={6} />
          <TitlePanel text="No stretch uphill → **the water kept moving**" y={250} size={32} delay={d(99, 98)} />
          <TitlePanel text="…**for centuries**" y={370} size={32} delay={d(100, 98)} />
        </Beat>
      </Scene>

      {/* ───────── 9. THE BIG REVEAL ───────── */}
      <Scene name="Reveal · siphon" from={c(101)} to={c(122)}>
        <Beat name="Exception" at={c(101)} until={c(104)}>
          <BridgeShot move="wide" grade="dusk" />
          <Dim o={0.3} />
          <CineQuestion text="Some valleys were too deep **even for a bridge.**" sub="Here, Roman water really did go uphill." size={74} dim={0.1} />
        </Beat>
        <Beat name="Siphon" at={c(104)} until={c(112)}>
          <SiphonBeat start={104} />
        </Beat>
        <Beat name="Lyon" at={c(112)} until={c(115)}>
          <LyonBeat />
        </Beat>
        <Beat name="Climbed" at={c(115)} until={c(117)}>
          <ClimbBeat />
        </Beat>
        <Beat name="Lead" at={c(117)}>
          <LeadBeat />
        </Beat>
      </Scene>

      {/* ───────── 10. PAYOFF ───────── */}
      <Scene name="Payoff" from={c(122)} to={c(131)}>
        <Beat name="Question" at={c(122)} until={c(123)}>
          <BridgeShot move="channel" />
          <CineQuestion text="So how did Roman aqueducts get water **to go uphill?**" size={76} dim={0.35} />
        </Beat>
        <Beat name="Answer" at={c(123)} until={c(128)}>
          <BridgeShot move="channel" />
          <Dim o={0.25} />
          <TitlePanel text="Mostly, they **didn't need to**" delay={0} />
          <Pills
            items={[
              { t: "start high", at: d(124, 123) },
              { t: "a line of still water", at: d(125, 123), color: "#7CC8E0" },
              { t: "let gravity work", at: d(126, 123) },
              { t: "a thumb per field", at: d(127, 123) },
            ]}
            y={760}
          />
        </Beat>
        <Beat name="Siphon recap" at={c(128)} until={c(130)}>
          <Siphon k={1} labels={0} />
          <TitlePanel text="Too deep? **A sealed pipe let it climb back up**" delay={6} size={34} />
        </Beat>
        <Beat name="Payoff line" at={c(130)}>
          <BridgeShot move="outro" grade="dusk" />
          <PayoffLine />
        </Beat>
      </Scene>

      {/* ───────── BRIDGE TO NEXT ───────── */}
      <Scene name="Next" from={c(131)} to={EP04_DURATION}>
        <Beat name="Next" at={c(131)}>
          <NextBeat />
        </Beat>
      </Scene>

      <Letterbox />
      <CineBug />
      <CineCaptions cues={CUES} />
    </AbsoluteFill>
  );
};

/* ---------- beats that need their own hooks ---------- */

const HiddenChannelBeat: React.FC = () => {
  const r = useT(10, 50);
  return (
    <>
      <HiddenChannel reveal={r} />
      <Sfx name="whoosh" at={10} volume={0.3} />
    </>
  );
};

const IllegalTapBeat: React.FC = () => {
  const k = useT(d(26, 26) + 20, d(26, 26) + 50);
  return (
    <>
      <IllegalTap k={k} />
      <Sfx name="strike" at={20} volume={0.3} />
    </>
  );
};

const StepsBeat: React.FC = () => {
  const k = useT(0, d(57, 56));
  return <StepSurvey k={k} />;
};

const RouteBeat: React.FC = () => {
  const k = useT(10, d(62, 58) + 30);
  return (
    <>
      <RouteMap k={k} />
      <Sfx name="sand-drag" at={d(61, 58)} volume={0.25} duration={60} />
    </>
  );
};

const ProfileBeat: React.FC = () => {
  const k = useT(10, d(79, 78) + 20);
  return (
    <>
      <NimesProfile k={k} uneven={0} />
      <BigStat to={25} prefix="≈ " suffix=" cm" label="FALL PER KILOMETRE" x={1260} y={330} size={120} delay={d(80, 78)} color="#3A2E26" />
      <CineBadge kind="documented" delay={d(80, 78)} />
    </>
  );
};

const CastellumBeat: React.FC = () => {
  const k = useT(10, d(87, 85) + 40);
  return (
    <>
      <Castellum k={k} />
      <Sfx name="water" volume={0.3} />
      <CineBadge kind="documented" delay={20} />
    </>
  );
};

const UnevenBeat: React.FC = () => {
  const u = useT(d(94, 93), d(95, 93) + 20);
  return (
    <>
      <NimesProfile k={1} uneven={u} />
      <TitlePanel text="Plan, or **surveying mistake?**" x={1080} y={820} size={34} delay={d(96, 93)} />
      <CineSource text="historians still argue" delay={d(97, 93) + 40} />
    </>
  );
};

const LyonBeat: React.FC = () => {
  const k = useT(0, d(114, 112) + 30);
  return (
    <>
      <LyonMap k={k} />
      <Callout tx={1300} ty={700} x={1500} y={540} text="stone tanks" sub="where pipes began and ended" delay={d(113, 112)} />
      <Callout tx={1520} ty={810} x={1180} y={940} text="low bridges" sub="across the valley floor" delay={d(114, 112)} />
      <CineBadge kind="documented" delay={20} />
    </>
  );
};

const LeadBeat: React.FC = () => {
  const k = useT(d(118, 117), d(119, 117));
  return (
    <>
      <LeadPipe k={k} />
      <TitlePanel text="Probably **reduced** the risk" x={1100} y={820} size={32} delay={d(120, 117)} />
      <TitlePanel text="Probably didn't **remove** it" x={1100} y={920} size={32} delay={d(121, 117)} />
      <CineBadge kind="reconstruction" delay={d(120, 117)} />
    </>
  );
};

const PayoffLine: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["No pumps.", "Just height,", "patience,", "and very careful measurement."];
  const step = Math.max(12, Math.round((c(131) - c(130)) / 6));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `rgba(10,8,14,${0.35 * ease(frame, 0, 20)})` }}>
      <div style={{ textAlign: "center", fontFamily: FONT.serif, fontWeight: 800, fontSize: 84, color: "#FFF7E8", lineHeight: 1.2, textShadow: "0 10px 40px rgba(0,0,0,0.6)", maxWidth: 1500 }}>
        {words.map((w, i) => (
          <span key={w} style={{ opacity: ease(frame, i * step, 12), color: i === 0 ? GOLD : undefined }}>
            {w}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const NextBeat: React.FC = () => {
  const start = c(131);
  const rel = (n: number) => c(n) - start;
  const frame = useCurrentFrame();
  return (
    <>
      <RomeStreetShot grade="dusk" sky="dusk" cam={{ from: { zoom: 1.06 }, to: { zoom: 1.14 }, dur: 500 }} />
      <Dim o={0.2 + 0.3 * ease(frame, 0, 200)} />
      <TitlePanel text="Water kept **a million people** alive" delay={0} />
      <TitlePanel text="But an operation? **No way to sleep through it**" y={220} size={32} delay={rel(132)} />
      <NextCard title={"How Did Doctors Do Surgery\nBefore Anesthesia?"} delay={rel(135)} />
    </>
  );
};
