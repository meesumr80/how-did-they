import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../theme";
import { ease, lin, pop } from "../lib/anim";
import type { Cue } from "../lib/timeline";
import { Sfx } from "../components/sfx";
import { EvidencePill, type EvidenceKind } from "../components/ui";
import { BAR } from "./look";

const GOLD = "#F2C26B";
const GLASS = "rgba(18,14,22,0.78)";

/** Renders text with **highlighted** words in gold + underline. */
const Hl: React.FC<{ text: string; color?: string }> = ({ text, color = GOLD }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
      part.startsWith("**") ? (
        <span key={i} style={{ color, textDecoration: "underline", textDecorationThickness: 4, textUnderlineOffset: 8 }}>
          {part.slice(2, -2)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

/** Dark glass panel with an accent bar (top-left by default). */
export const TitlePanel: React.FC<{ text: string; sub?: string; x?: number; y?: number; size?: number; delay?: number; sfx?: boolean }> = ({
  text,
  sub,
  x = 80,
  y = BAR + 40,
  size = 40,
  delay = 0,
  sfx = true,
}) => {
  const frame = useCurrentFrame();
  const o = ease(frame, delay, 14);
  return (
    <>
      {sfx ? <Sfx name="whoosh" at={delay} volume={0.25} /> : null}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          padding: "20px 30px 20px 30px",
          borderLeft: `6px solid ${GOLD}`,
          borderRadius: 12,
          background: GLASS,
          boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
          maxWidth: 900,
          opacity: o,
          translate: `${(1 - o) * -40}px 0`,
        }}
      >
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: "#FFF", letterSpacing: 0.5, textTransform: "uppercase" }}>
          <Hl text={text} />
        </div>
        {sub ? <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: size * 0.6, color: "#D8CDBA", marginTop: 8 }}>{sub}</div> : null}
      </div>
    </>
  );
};

/** Darkened, blurred backdrop + big centred statement. Put a scene behind it. */
export const CineQuestion: React.FC<{ text: string; sub?: string; size?: number; dim?: number }> = ({ text, sub, size = 92, dim = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, 0, 18));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 180px 60px" }}>
      <Sfx name="whoosh-long" volume={0.3} />
      <Sfx name="thud" at={3} volume={0.3} />
      <AbsoluteFill style={{ background: `rgba(10,8,14,${dim * ease(frame, 0, 10)})` }} />
      <div
        style={{
          fontFamily: FONT.serif,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.06,
          color: "#FFF7E8",
          textAlign: "center",
          textShadow: "0 6px 30px rgba(0,0,0,0.5)",
          scale: String(0.94 + 0.06 * p),
          opacity: p,
          filter: `blur(${(1 - p) * 8}px)`,
        }}
      >
        <Hl text={text} />
      </div>
      {sub ? (
        <div style={{ marginTop: 26, fontFamily: FONT.sans, fontWeight: 600, fontSize: 36, color: GOLD, opacity: ease(frame, 14, 18), textAlign: "center", textShadow: "0 3px 16px rgba(0,0,0,0.5)" }}>
          {sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** "PIECE n OF 5" chapter card: big, then shrinks into a small tag top-left. */
export const CineChapter: React.FC<{ n: number; of?: number; title: string; label?: string }> = ({ n, of = 5, title, label = "PIECE" }) => {
  const frame = useCurrentFrame();
  const inn = ease(frame, 0, 16);
  const dock = ease(frame, 60, 24);
  const big = 1 - dock;
  return (
    <AbsoluteFill>
      <Sfx name="whoosh-long" volume={0.35} />
      <Sfx name="thud" at={6} volume={0.5} />
      <AbsoluteFill style={{ background: `rgba(8,6,12,${0.5 * inn * big})` }} />
      <div
        style={{
          position: "absolute",
          left: interpolate(dock, [0, 1], [960, 80]),
          top: interpolate(dock, [0, 1], [470, BAR + 40]),
          translate: `${interpolate(dock, [0, 1], [-50, 0])}% ${interpolate(dock, [0, 1], [-50, 0])}%`,
          textAlign: dock > 0.5 ? "left" : "center",
          opacity: inn,
          background: dock > 0.02 ? `rgba(18,14,22,${0.78 * dock})` : "transparent",
          borderLeft: dock > 0.02 ? `6px solid ${GOLD}` : "none",
          borderRadius: 12,
          padding: `${interpolate(dock, [0, 1], [0, 14])}px ${interpolate(dock, [0, 1], [0, 24])}px`,
        }}
      >
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, letterSpacing: 6, fontSize: interpolate(dock, [0, 1], [34, 18]), color: GOLD }}>
          {label} {n} OF {of}
        </div>
        <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: interpolate(dock, [0, 1], [130, 36]), color: "#FFF7E8", lineHeight: 1.05, textShadow: big > 0.5 ? "0 8px 40px rgba(0,0,0,0.5)" : undefined }}>
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Label with a leader line pointing at (tx, ty). */
export const Callout: React.FC<{ tx: number; ty: number; x: number; y: number; text: string; sub?: string; delay?: number; color?: string }> = ({
  tx,
  ty,
  x,
  y,
  text,
  sub,
  delay = 0,
  color = GOLD,
}) => {
  const frame = useCurrentFrame();
  const line = ease(frame, delay, 14);
  const o = ease(frame, delay + 8, 12);
  return (
    <>
      <Sfx name="pop" at={delay} volume={0.35} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={tx} cy={ty} r={9 * line} fill={color} stroke="#000" strokeWidth={2} />
        {frame >= delay ? <circle cx={tx} cy={ty} r={9 + (20 * ((frame - delay) % 40)) / 40} fill="none" stroke={color} strokeWidth={3} opacity={line * (1 - ((frame - delay) % 40) / 40)} /> : null}
        <line x1={tx} y1={ty} x2={tx + (x - tx) * line} y2={ty + (y - ty) * line} stroke={color} strokeWidth={4} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          translate: `${x < tx ? "-100%" : "0"} -50%`,
          background: GLASS,
          borderRadius: 10,
          padding: "10px 18px",
          opacity: o,
          borderTop: `4px solid ${color}`,
        }}
      >
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 32, color: "#FFF", whiteSpace: "nowrap" }}>{text}</div>
        {sub ? <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: "#D8CDBA", whiteSpace: "nowrap" }}>{sub}</div> : null}
      </div>
    </>
  );
};

/** Evidence badge, top-right. */
export const CineBadge: React.FC<{ kind: EvidenceKind; delay?: number }> = ({ kind, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 12);
  return (
    <>
      <Sfx name="stamp" at={delay} volume={0.45} />
      <div style={{ position: "absolute", top: BAR + 36, right: 70, scale: String(p), opacity: Math.min(1, p), filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.4))" }}>
        <EvidencePill kind={kind} />
      </div>
    </>
  );
};

/** Small source line, bottom-right above captions. */
export const CineSource: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top: BAR + 100,
        maxWidth: 820,
        textAlign: "right",
        fontFamily: FONT.sans,
        fontWeight: 600,
        fontSize: 22,
        color: "#EDE3D0",
        background: "rgba(10,8,14,0.6)",
        padding: "8px 14px",
        borderRadius: 8,
        opacity: ease(frame, delay, 15),
      }}
    >
      Source: {text}
    </div>
  );
};

/** Document-style card for an ancient or modern source. */
export const DocCard: React.FC<{ kind: EvidenceKind; eyebrow: string; title: string; lines: string[]; cite: string; x?: number; y?: number; w?: number; delay?: number }> = ({
  kind,
  eyebrow,
  title,
  lines,
  cite,
  x = 960,
  y = 470,
  w = 980,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, delay, 18));
  return (
    <>
      <Sfx name="paper" at={delay} volume={0.55} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          translate: "-50% -50%",
          rotate: `${(1 - p) * -4}deg`,
          scale: String(0.9 + 0.1 * p),
          opacity: p,
          background: "linear-gradient(160deg, #F6EBD2, #E6D3AC)",
          borderRadius: 18,
          padding: "38px 48px",
          boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
          border: "2px solid rgba(90,60,30,0.3)",
        }}
      >
        <EvidencePill kind={kind} scale={0.85} />
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: "#8A6A44", marginTop: 18 }}>{eyebrow.toUpperCase()}</div>
        <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 64, color: C.ink, lineHeight: 1.05, marginTop: 6 }}>{title}</div>
        {lines.map((l, i) => (
          <div key={l} style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 32, color: C.inkSoft, marginTop: 14, opacity: ease(frame, delay + 12 + i * 10, 12) }}>
            — {l}
          </div>
        ))}
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: "#8A6A44", marginTop: 22, fontStyle: "italic" }}>{cite}</div>
      </div>
    </>
  );
};

/** Big number with a count-up. */
export const BigStat: React.FC<{ to: number; prefix?: string; suffix?: string; label?: string; x?: number; y?: number; dur?: number; delay?: number; color?: string; size?: number; decimals?: number }> = ({
  to,
  prefix = "",
  suffix = "",
  label,
  x = 960,
  y = 460,
  dur = 40,
  delay = 0,
  color = "#FFF7E8",
  size = 200,
  decimals = 0,
}) => {
  const frame = useCurrentFrame();
  const v = to * ease(frame, delay, dur);
  return (
    <>
      <Sfx name="counter" at={delay} volume={0.3} duration={dur} />
      <Sfx name="ding" at={delay + Math.round(dur * 0.7)} volume={0.2} />
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", textAlign: "center", opacity: ease(frame, delay, 8) }}>
        <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: size, color, lineHeight: 1, textShadow: "0 8px 40px rgba(0,0,0,0.45)" }}>
          {prefix}
          {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
          {suffix}
        </div>
        {label ? <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: GOLD, letterSpacing: 3, marginTop: 6, textShadow: "0 3px 14px rgba(0,0,0,0.5)" }}>{label}</div> : null}
      </div>
    </>
  );
};

/** Myth card with a stamped verdict. */
export const MythCard: React.FC<{ text: string; verdict: string; x: number; y: number; delay?: number; stampAt: number; icon?: React.ReactNode }> = ({ text, verdict, x, y, delay = 0, stampAt, icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, delay, 16));
  const s = pop(frame, fps, stampAt, 10);
  return (
    <>
      <Sfx name="pop" at={delay} volume={0.4} />
      <Sfx name="stamp" at={stampAt} volume={0.6} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          translate: "-50% -50%",
          width: 640,
          padding: "36px 40px",
          borderRadius: 22,
          background: GLASS,
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          opacity: p,
          scale: String(0.9 + 0.1 * p),
          textAlign: "center",
        }}
      >
        {icon}
        <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 56, color: "#FFF7E8", lineHeight: 1.1, opacity: 1 - 0.45 * Math.min(1, s) }}>{text}</div>
        <div
          style={{
            position: "absolute",
            right: -30,
            top: -30,
            rotate: "-12deg",
            scale: String(s > 0 ? 1.6 - 0.6 * Math.min(1, s) : 0),
            opacity: Math.min(1, s),
            fontFamily: FONT.sans,
            fontWeight: 800,
            fontSize: 40,
            letterSpacing: 3,
            color: "#FF6B5A",
            border: "6px solid #FF6B5A",
            borderRadius: 12,
            padding: "6px 18px",
            background: "rgba(20,10,10,0.7)",
          }}
        >
          {verdict}
        </div>
      </div>
    </>
  );
};

/** Cinematic captions: white bold text with a soft dark plate, above the letterbox. */
export const CineCaptions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const cue = cues.find((c) => ms >= c.startMs && ms <= c.endMs + 250);
  if (!cue) return null;
  const local = ((ms - cue.startMs) / 1000) * fps;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: BAR + 26 }}>
      <div
        style={{
          maxWidth: 1500,
          padding: "10px 26px",
          borderRadius: 12,
          background: "rgba(8,6,10,0.55)",
          color: "#FFFFFF",
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 40,
          lineHeight: 1.22,
          textAlign: "center",
          textShadow: "0 2px 8px rgba(0,0,0,0.6)",
          opacity: lin(local, 0, 4),
          translate: `0 ${(1 - lin(local, 0, 5)) * 8}px`,
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

export const CineBug: React.FC = () => (
  <div style={{ position: "absolute", top: 18, left: 80, fontFamily: FONT.serif, fontWeight: 800, fontSize: 24, letterSpacing: 1, color: "#FFF7E8", opacity: 0.7 }}>
    HOW DID THEY<span style={{ color: GOLD }}>?</span>
  </div>
);

/** Three-column recap on glass. */
export const CineRecap: React.FC<{ items: { kind: "documented" | "experimental" | "reconstruction"; text: string; delay: number }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const all: ("documented" | "experimental" | "reconstruction")[] = ["documented", "experimental", "reconstruction"];
  // Only show columns that have something in them.
  const cols = all.filter((k) => items.some((it) => it.kind === k));
  return (
    <AbsoluteFill style={{ flexDirection: "row", gap: 36, padding: `${BAR + 110}px 90px ${BAR + 150}px` }}>
      <Sfx name="whoosh-long" volume={0.3} />
      {items.map((it) => (
        <Sfx key={`s${it.text}`} name="pop" at={it.delay} volume={0.4} />
      ))}
      {cols.map((k, ci) => (
        <div key={k} style={{ flex: 1, background: GLASS, borderRadius: 22, padding: 30, border: "2px solid rgba(255,255,255,0.1)", boxShadow: "0 24px 50px rgba(0,0,0,0.35)", opacity: ease(frame, ci * 6, 15) }}>
          <EvidencePill kind={k} scale={0.9} />
          {items
            .filter((it) => it.kind === k)
            .map((it) => {
              const p = Math.min(1, pop(frame, fps, it.delay));
              return (
                <div key={it.text} style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 34, lineHeight: 1.22, color: "#FFF7E8", marginTop: 26, opacity: p, translate: `${(1 - p) * 30}px 0` }}>
                  {k === "reconstruction" ? "? " : "✓ "}
                  {it.text}
                </div>
              );
            })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Next-episode card. */
export const NextCard: React.FC<{ title: string; delay?: number }> = ({ title, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, pop(frame, fps, delay, 16));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 60 }}>
      <Sfx name="riser" at={Math.max(0, delay - 48)} volume={0.35} />
      <Sfx name="thud" at={delay} volume={0.55} />
      <div style={{ background: GLASS, borderRadius: 26, padding: "46px 70px", textAlign: "center", borderTop: `6px solid ${GOLD}`, opacity: p, scale: String(0.88 + 0.12 * p), boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: GOLD }}>NEXT INVESTIGATION</div>
        <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 76, color: "#FFF7E8", marginTop: 12, lineHeight: 1.05, whiteSpace: "pre-line" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

export { GOLD, GLASS };
