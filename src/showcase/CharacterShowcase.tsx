import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Character } from "../cinematic/Character";
import { HeroCharacter, HeroExpression } from "../cinematic/hero/HeroCharacter";
import { Graded, Letterbox, SANS, SERIF } from "../cinematic/look";
import { TheatreBackdrop } from "../cinematic/victorian";
import { Hills, Sky, Temple } from "../cinematic/world";

/** Character detail test: what the hero rig can do, in four short shots. */

export const SHOWCASE_DURATION = 900;

const Label: React.FC<{ x: number; y: number; title: string; sub?: string; align?: "left" | "center"; delay?: number; size?: number }> = ({
  x, y, title, sub, align = "center", delay = 0, size = 40,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [delay, delay + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${align === "center" ? "-50%" : "0"}, ${(1 - o) * 12}px)`,
        opacity: o,
        textAlign: align,
        color: "#FFF6E6",
        textShadow: "0 2px 12px rgba(0,0,0,0.6)",
        ...(align === "left" ? { background: "rgba(20,12,10,0.55)", padding: "18px 26px", borderRadius: 14, borderLeft: "4px solid #E2B354" } : {}),
      }}
    >
      <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: size }}>{title}</div>
      {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size * 0.48, opacity: 0.85, marginTop: 6, whiteSpace: "pre-line" }}>{sub}</div> : null}
    </div>
  );
};

const Studio: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #5A4636 0%, #2C211C 55%, #140E0C 100%)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: "linear-gradient(180deg, #3A2C22, #1A1210)" }} />
    {[420, 960, 1500].map((x) => (
      <div key={x} style={{ position: "absolute", left: x - 260, top: 120, width: 520, height: 900, background: "radial-gradient(ellipse at 50% 100%, rgba(255,214,150,0.22), rgba(255,214,150,0) 70%)" }} />
    ))}
  </AbsoluteFill>
);

/* Shot 1: the three hero characters, idle (breathing, blinking, glancing). */
const Lineup: React.FC = () => (
  <Graded grade="golden">
    <Studio />
    <HeroCharacter outfit="egyptian" x={420} y={960} height={720} turn={0.35} gesture="hold" expression="determined" seed={2} />
    <HeroCharacter outfit="roman" x={960} y={960} height={740} turn={0} gesture="talk" talking expression="happy" seed={1} />
    <HeroCharacter outfit="surgeon" x={1500} y={960} height={730} turn={-0.35} gesture="hold" expression="thinking" seed={3} />
    <Label x={420} y={975} title="Hauler" sub="Giza · c. 2560 BC" size={34} delay={10} />
    <Label x={960} y={975} title="Surveyor" sub="Rome · c. 100 AD" size={34} delay={16} />
    <Label x={1500} y={975} title="Surgeon" sub="London · 1840s" size={34} delay={22} />
    <Letterbox />
    <Label x={960} y={86} title="Hero characters" sub="layered shading · rim light from the grade · breathing · blinks · eye darts" size={44} />
  </Graded>
);

/* Shot 2: close-up. 2.5D head turn, lip sync, expressions. */
const EXPRS: HeroExpression[] = ["neutral", "happy", "surprised", "thinking", "worried", "determined"];
const CloseUp: React.FC = () => {
  const frame = useCurrentFrame();
  const turn = Math.sin(frame / 34) * 0.9;
  const expression = EXPRS[Math.floor(frame / 40) % EXPRS.length];
  return (
    <Graded grade="golden">
      <Sky kind="golden" horizon={760} />
      <Hills y={760} />
      <Temple x={1180} y={900} w={560} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, bottom: 0, background: "#9C8562" }} />
      <HeroCharacter outfit="roman" x={760} y={2600} height={2500} turn={turn} gesture="talk" talking expression={expression} seed={1} />
      <Letterbox />
      <Label x={1300} y={150} align="left" title="2.5D head turn" sub={`turn ${turn >= 0 ? "+" : ""}${turn.toFixed(2)}\nfeatures slide · far eye foreshortens\nnear ear appears · hair moves in layers`} size={46} />
      <Label x={1300} y={430} align="left" title={`Expression: ${expression}`} sub={"brows · lids · mouth\nlip sync from the voiceover"} size={46} />
    </Graded>
  );
};

/* Shot 3: current cast vs hero rig. */
const Compare: React.FC = () => (
  <Graded grade="golden">
    <Studio />
    <Character x={560} y={940} height={640} costume="architect" pose="point" expression="happy" talking />
    <HeroCharacter outfit="roman" x={1300} y={940} height={760} turn={0.3} gesture="point" talking expression="happy" seed={1} />
    <Label x={560} y={960} title="Current cast" sub="fast to animate · crowds, wide shots" size={36} />
    <Label x={1300} y={960} title="Hero rig" sub="close-ups · narrators · key moments" size={36} />
    <Letterbox />
    <Label x={960} y={86} title="Both work together in one scene" size={44} />
  </Graded>
);

/* Shot 4: the surgeon walks into the 1840s theatre. */
const Walk: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 150], [1700, 1100], { extrapolateRight: "clamp" });
  const walking = frame < 150;
  return (
    <Graded grade="gaslight">
      <TheatreBackdrop variant="london" react="lean" />
      <HeroCharacter
        outfit="surgeon"
        x={x}
        y={1000}
        height={760}
        turn={walking ? -0.7 : -0.25}
        gesture={walking ? "walk" : "hold"}
        expression={walking ? "determined" : "neutral"}
        talking={!walking}
        seed={3}
      />
      <Letterbox />
      <Label x={110} y={120} align="left" title="Walk cycle + grade" sub={"same rig, gaslight colour grade\nrim light changes with the scene"} size={44} />
    </Graded>
  );
};

export const CharacterShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={240}>
      <Lineup />
    </Sequence>
    <Sequence from={240} durationInFrames={240}>
      <CloseUp />
    </Sequence>
    <Sequence from={480} durationInFrames={210}>
      <Compare />
    </Sequence>
    <Sequence from={690} durationInFrames={210}>
      <Walk />
    </Sequence>
  </AbsoluteFill>
);
