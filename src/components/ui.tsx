import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT } from "../theme";
import { ease, lin, pop } from "../lib/anim";
import type { Cue } from "../lib/timeline";
import { Sfx } from "./sfx";

/* ------------------------------------------------------------------ */
/* Background                                                          */
/* ------------------------------------------------------------------ */

export const Paper: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 40%, ${C.paper} 0%, ${C.paperDark} 100%)`,
    }}
  >
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.16 }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={3} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

export const ChannelBug: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 40,
      left: 56,
      fontFamily: FONT.serif,
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: 1,
      color: C.ink,
      opacity: 0.55,
    }}
  >
    HOW DID THEY<span style={{ color: C.accent }}>?</span>
  </div>
);

/* ------------------------------------------------------------------ */
/* Captions                                                            */
/* ------------------------------------------------------------------ */

export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const cue = cues.find((c) => ms >= c.startMs && ms <= c.endMs + 250);
  if (!cue) return null;
  const local = ((ms - cue.startMs) / 1000) * fps;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 56 }}>
      <div
        style={{
          maxWidth: 1500,
          padding: "14px 28px",
          borderRadius: 14,
          background: "rgba(42,33,26,0.82)",
          color: C.white,
          fontFamily: FONT.sans,
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.25,
          textAlign: "center",
          opacity: lin(local, 0, 4),
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Evidence                                                            */
/* ------------------------------------------------------------------ */

export type EvidenceKind = "documented" | "experimental" | "reconstruction" | "calc";

const EVIDENCE: Record<EvidenceKind, { label: string; color: string; icon: string }> = {
  documented: { label: "DOCUMENTED", color: C.documented, icon: "●" },
  experimental: { label: "EXPERIMENTAL", color: C.experimental, icon: "▲" },
  reconstruction: { label: "RECONSTRUCTION", color: C.reconstruction, icon: "◆" },
  calc: { label: "ROUGH MATHS", color: C.calc, icon: "≈" },
};

export const EvidencePill: React.FC<{ kind: EvidenceKind; scale?: number }> = ({
  kind,
  scale = 1,
}) => {
  const e = EVIDENCE[kind];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10 * scale,
        padding: `${8 * scale}px ${18 * scale}px`,
        borderRadius: 999,
        background: e.color,
        color: C.white,
        fontFamily: FONT.sans,
        fontWeight: 800,
        fontSize: 22 * scale,
        letterSpacing: 2 * scale,
        boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
      }}
    >
      <span>{e.icon}</span>
      {e.label}
    </div>
  );
};

/** Badge that pops into the top-right corner. */
export const EvidenceBadge: React.FC<{ kind: EvidenceKind; delay?: number }> = ({
  kind,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay);
  return (
    <>
      <div style={{ position: "absolute", top: 36, right: 56, scale: String(p), opacity: Math.min(1, p) }}>
        <EvidencePill kind={kind} />
      </div>
      <Sfx name="stamp" at={delay} volume={0.45} />
    </>
  );
};

/** Compact citation, bottom-right above captions. */
export const SourceTag: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        bottom: 150,
        fontFamily: FONT.sans,
        fontWeight: 500,
        fontSize: 20,
        color: C.inkSoft,
        background: "rgba(255,249,236,0.75)",
        padding: "6px 14px",
        borderRadius: 8,
        opacity: ease(frame, delay, 15),
      }}
    >
      Source: {text}
    </div>
  );
};

/** Full evidence card, like a document pinned to the screen. */
export const SourceCard: React.FC<{
  kind: EvidenceKind;
  eyebrow: string;
  title: string;
  lines: string[];
  cite: string;
  icon?: React.ReactNode;
}> = ({ kind, eyebrow, title, lines, cite, icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0, 18);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Sfx name="paper" volume={0.6} />
      <Sfx name="stamp" at={6} volume={0.35} />
      <div
        style={{
          width: 1180,
          background: C.white,
          borderRadius: 24,
          padding: "48px 60px",
          boxShadow: "0 30px 60px rgba(42,33,26,0.25)",
          translate: `0px ${(1 - p) * 60}px`,
          rotate: `${(1 - p) * -2}deg`,
          opacity: Math.min(1, p * 1.5),
          display: "flex",
          gap: 48,
          alignItems: "center",
          marginBottom: 80,
        }}
      >
        {icon ? <div style={{ flexShrink: 0 }}>{icon}</div> : null}
        <div style={{ flex: 1 }}>
          <EvidencePill kind={kind} scale={0.9} />
          <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.inkSoft, marginTop: 20, letterSpacing: 2 }}>
            {eyebrow.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 60, color: C.ink, lineHeight: 1.05, marginTop: 8 }}>
            {title}
          </div>
          {lines.map((l, i) => (
            <div
              key={l}
              style={{
                fontFamily: FONT.sans,
                fontWeight: 500,
                fontSize: 30,
                color: C.ink,
                marginTop: 14,
                opacity: ease(frame, 12 + i * 10, 15),
              }}
            >
              — {l}
            </div>
          ))}
          <div style={{ fontFamily: FONT.sans, fontSize: 20, color: C.inkSoft, marginTop: 24, fontStyle: "italic" }}>
            {cite}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Text cards                                                          */
/* ------------------------------------------------------------------ */

export const QuestionCard: React.FC<{ text: string; sub?: string; size?: number }> = ({
  text,
  sub,
  size = 96,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0, 16);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 160px 120px" }}>
      <Sfx name="whoosh" volume={0.35} />
      <div
        style={{
          fontFamily: FONT.serif,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.05,
          color: C.ink,
          textAlign: "center",
          scale: String(0.9 + 0.1 * p),
          opacity: Math.min(1, p),
        }}
      >
        {text}
      </div>
      {sub ? (
        <div
          style={{
            marginTop: 28,
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 36,
            color: C.accent,
            opacity: ease(frame, 15, 20),
            textAlign: "center",
          }}
        >
          {sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const BigNumber: React.FC<{
  to: number;
  dur?: number;
  label: string;
  decimals?: number;
  suffix?: string;
  color?: string;
}> = ({ to, dur = 45, label, decimals = 0, suffix = "", color = C.ink }) => {
  const frame = useCurrentFrame();
  const v = to * ease(frame, 0, dur);
  return (
    <div style={{ textAlign: "center" }}>
      <Sfx name="counter" volume={0.35} duration={dur} />
      <Sfx name="ding" at={Math.round(dur * 0.6)} volume={0.22} />
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 170, color, lineHeight: 1 }}>
        {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        {suffix}
      </div>
      <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 40, color: C.inkSoft, letterSpacing: 4, marginTop: 10 }}>
        {label.toUpperCase()}
      </div>
    </div>
  );
};

/** "PIECE 2 · THE MAN WITH THE JAR": big for ~1.5 s, then docks top-left. */
export const ChapterTitle: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0, 15);
  const dock = ease(frame, 50, 25);
  return (
    <AbsoluteFill>
      <Sfx name="whoosh-long" volume={0.4} />
      <Sfx name="thud" at={4} volume={0.55} />
      <Sfx name="whoosh" at={50} volume={0.18} />
      <div
        style={{
          position: "absolute",
          left: interpolate(dock, [0, 1], [960, 56]),
          top: interpolate(dock, [0, 1], [440, 96]),
          translate: `${interpolate(dock, [0, 1], [-50, 0])}% 0`,
          scale: String(interpolate(dock, [0, 1], [1, 0.42]) * (0.8 + 0.2 * p)),
          transformOrigin: "left top",
          display: "flex",
          alignItems: "center",
          gap: 28,
          opacity: Math.min(1, p),
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: 999,
            background: C.accent,
            color: C.white,
            fontFamily: FONT.serif,
            fontWeight: 800,
            fontSize: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {n}
        </div>
        <div>
          <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: C.accent }}>
            PIECE {n} OF 5
          </div>
          <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 84, color: C.ink, lineHeight: 1 }}>{title}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** A small card with an icon and a label, popping in after `delay`. */
export const IconCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  sub?: string;
  delay?: number;
  width?: number;
  crossed?: boolean;
  crossDelay?: number;
}> = ({ icon, label, sub, delay = 0, width = 420, crossed, crossDelay = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 14);
  const x = crossed ? ease(frame, delay + crossDelay, 12) : 0;
  return (
    <>
    <Sfx name="pop" at={delay} volume={0.4} />
    {crossed ? <Sfx name="strike" at={delay + crossDelay} volume={0.5} /> : null}
    <div
      style={{
        width,
        background: C.white,
        borderRadius: 22,
        padding: "34px 28px",
        boxShadow: "0 18px 40px rgba(42,33,26,0.18)",
        textAlign: "center",
        scale: String(0.85 + 0.15 * Math.min(1, p)),
        opacity: Math.min(1, p),
        position: "relative",
      }}
    >
      <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - x * 0.5 }}>
        {icon}
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 40, color: C.ink, marginTop: 14, lineHeight: 1.1 }}>
        {label}
      </div>
      {sub ? (
        <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 24, color: C.inkSoft, marginTop: 8 }}>{sub}</div>
      ) : null}
      {crossed ? (
        <svg width={width} height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <line x1="12" y1="12" x2={12 + 76 * x} y2={12 + 76 * x} stroke={C.accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="88" y1="12" x2={88 - 76 * x} y2={12 + 76 * x} stroke={C.accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : null}
    </div>
    </>
  );
};

export const Row: React.FC<{ children: React.ReactNode; gap?: number; y?: number }> = ({
  children,
  gap = 48,
  y = -60,
}) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ display: "flex", gap, alignItems: "stretch", translate: `0px ${y}px` }}>{children}</div>
  </AbsoluteFill>
);

export const Heading: React.FC<{ text: string; top?: number; size?: number; color?: string; delay?: number }> = ({
  text,
  top = 110,
  size = 64,
  color = C.ink,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top,
        width: "100%",
        textAlign: "center",
        fontFamily: FONT.serif,
        fontWeight: 800,
        fontSize: size,
        color,
        opacity: ease(frame, delay, 15),
        translate: `0px ${(1 - ease(frame, delay, 20)) * 20}px`,
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Comparison & gauges                                                 */
/* ------------------------------------------------------------------ */

export const SplitCompare: React.FC<{
  left: { label: string; node: React.ReactNode; color?: string };
  right: { label: string; node: React.ReactNode; color?: string };
  rightDelay?: number;
}> = ({ left, right, rightDelay = 0 }) => {
  const frame = useCurrentFrame();
  const wipe = ease(frame, 0, 25);
  const rp = ease(frame, rightDelay, 20);
  const Panel: React.FC<{ side: typeof left; o: number }> = ({ side, o }) => (
    <div style={{ flex: 1, position: "relative", opacity: o, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 4,
          color: side.color ?? C.ink,
          marginTop: 200,
        }}
      >
        {side.label.toUpperCase()}
      </div>
      <div style={{ flex: 1, width: "100%", position: "relative" }}>{side.node}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ flexDirection: "row", paddingBottom: 140 }}>
      <Sfx name="whoosh" volume={0.3} />
      {rightDelay > 0 ? <Sfx name="whoosh" at={rightDelay} volume={0.25} /> : null}
      <Panel side={left} o={wipe} />
      <div style={{ width: 4, background: C.ink, opacity: 0.25, marginTop: 200, scale: `1 ${wipe}`, transformOrigin: "top" }} />
      <Panel side={right} o={rp} />
    </AbsoluteFill>
  );
};

/** Horizontal force gauge, `value` 0..1 */
export const ForceGauge: React.FC<{ value: number; label: string; color?: string; width?: number }> = ({
  value,
  label,
  color = C.accent,
  width = 600,
}) => (
  <div style={{ width }}>
    <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: C.inkSoft, letterSpacing: 2, marginBottom: 10 }}>
      {label.toUpperCase()} · {Math.round(value * 100)}%
    </div>
    <div style={{ height: 34, borderRadius: 999, background: "rgba(42,33,26,0.12)", overflow: "hidden" }}>
      <div style={{ width: `${value * 100}%`, height: "100%", background: color, borderRadius: 999 }} />
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

export const TimelineBar: React.FC<{
  start: number; // e.g. -2700 for 2700 BC
  end: number;
  events: { year: number; label: string; sub?: string; delay: number; color?: string; above?: boolean }[];
  gap?: { from: number; to: number; label: string; delay: number };
}> = ({ start, end, events, gap }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x0 = 200;
  const x1 = 1720;
  const y = 520;
  const X = (yr: number) => x0 + ((yr - start) / (end - start)) * (x1 - x0);
  const draw = ease(frame, 0, 30);
  const fmt = (yr: number) => (yr < 0 ? `${-yr} BC` : `AD ${yr}`);
  return (
    <AbsoluteFill>
      <Sfx name="whoosh-long" volume={0.3} />
      {events.map((e) => (
        <Sfx key={`s${e.label}`} name="pop" at={e.delay} volume={0.4} />
      ))}
      {gap ? <Sfx name="riser" at={gap.delay - 20} volume={0.35} /> : null}
      <svg width={1920} height={1080}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * draw} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {gap ? (
          (() => {
            const g = ease(frame, gap.delay, 25);
            const a = X(gap.from);
            const b = X(gap.to);
            return (
              <g opacity={g}>
                <path d={`M ${a} ${y + 60} Q ${(a + b) / 2} ${y + 140} ${a + (b - a) * g} ${y + 60}`} fill="none" stroke={C.accent} strokeWidth={5} strokeDasharray="14 10" />
                <text x={(a + b) / 2} y={y + 175} textAnchor="middle" fontFamily={FONT.serif} fontWeight={800} fontSize={54} fill={C.accent}>
                  {gap.label}
                </text>
              </g>
            );
          })()
        ) : null}
      </svg>
      {events.map((e) => {
        const p = pop(frame, fps, e.delay);
        const above = e.above ?? true;
        return (
          <div
            key={e.label}
            style={{
              position: "absolute",
              left: X(e.year),
              top: above ? y - 230 : y + 40,
              translate: "-50% 0",
              textAlign: "center",
              opacity: Math.min(1, p),
              scale: String(0.8 + 0.2 * Math.min(1, p)),
              width: 520,
            }}
          >
            {above ? null : <Dot color={e.color} />}
            <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 50, color: e.color ?? C.ink }}>{fmt(e.year)}</div>
            <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.ink }}>{e.label}</div>
            {e.sub ? <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 24, color: C.inkSoft }}>{e.sub}</div> : null}
            {above ? <Dot color={e.color} /> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Dot: React.FC<{ color?: string }> = ({ color }) => (
  <div style={{ width: 34, height: 34, borderRadius: 99, background: color ?? C.ink, margin: "14px auto", border: `6px solid ${C.white}` }} />
);
