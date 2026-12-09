import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../theme";
import { ease, pop } from "../lib/anim";
import { Sfx } from "./sfx";

export type MapMarker = {
  x: number;
  y: number;
  label: string;
  sub?: string;
  delay: number;
  side?: "left" | "right";
  color?: string;
};

export type MapRoute = { d: string; delay: number; dur?: number; color?: string; dashed?: boolean };

/**
 * Schematic Egypt map: Nile, Mediterranean, Red Sea. Not to scale.
 * Coordinates are in the 1920x1080 frame.
 */
export const NILE_PATH =
  "M 820 1080 C 840 980, 800 900, 840 820 S 900 700, 880 600 S 860 460, 900 380 S 940 300, 930 230";

export const MapReveal: React.FC<{
  markers: MapMarker[];
  routes?: MapRoute[];
  zoom?: number;
  focus?: [number, number];
  showRedSea?: boolean;
}> = ({ markers, routes = [], zoom = 1, focus = [960, 540], showRedSea = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = ease(frame, 0, 40);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sfx name="whoosh-long" volume={0.3} />
      {markers.map((m) => (
        <Sfx key={`s${m.label}`} name="pop" at={m.delay} volume={0.4} />
      ))}
      {routes.map((r) => (
        <Sfx key={`r${r.d}`} name="whoosh-long" at={r.delay} volume={0.3} />
      ))}
      <AbsoluteFill
        style={{
          scale: String(zoom),
          transformOrigin: `${focus[0]}px ${focus[1]}px`,
        }}
      >
        <svg width={1920} height={1080}>
          {/* Mediterranean */}
          <path d="M 0 0 L 1920 0 L 1920 120 Q 1400 170 1000 150 Q 600 120 0 170 Z" fill={C.nileLight} opacity={0.8} />
          {/* Delta */}
          <path d="M 930 230 Q 820 170 760 150 M 930 230 Q 960 180 1020 155 M 930 230 L 920 150" stroke={C.nile} strokeWidth={6} fill="none" opacity={draw} />
          {showRedSea ? (
            <path d="M 1380 240 L 1480 230 L 1720 760 L 1920 1000 L 1920 1080 L 1700 1080 L 1560 800 Z" fill={C.nileLight} opacity={0.8} />
          ) : null}
          {/* Nile */}
          <path d={NILE_PATH} stroke={C.nile} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - draw)} />
          {routes.map((r) => {
            const p = ease(frame, r.delay, r.dur ?? 40);
            return (
              <path
                key={r.d}
                d={r.d}
                stroke={r.color ?? C.accent}
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={r.dashed ? undefined : "1"}
                strokeDashoffset={r.dashed ? undefined : 1 - p}
                opacity={r.dashed ? p : 1}
                style={r.dashed ? { strokeDasharray: "0.02 0.015" } : undefined}
              />
            );
          })}
        </svg>
        {markers.map((m) => {
          const p = pop(frame, fps, m.delay);
          const right = (m.side ?? "right") === "right";
          return (
            <div key={m.label} style={{ position: "absolute", left: m.x, top: m.y, opacity: Math.min(1, p) }}>
              <div
                style={{
                  position: "absolute",
                  width: 30,
                  height: 30,
                  left: -15,
                  top: -15,
                  borderRadius: 99,
                  background: m.color ?? C.accent,
                  border: `5px solid ${C.white}`,
                  scale: String(p),
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -30,
                  [right ? "left" : "right"]: 30,
                  whiteSpace: "nowrap",
                  textAlign: right ? "left" : "right",
                } as React.CSSProperties}
              >
                <div style={{ fontFamily: FONT.serif, fontWeight: 800, fontSize: 46, color: C.ink, lineHeight: 1 }}>{m.label}</div>
                {m.sub ? <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: C.inkSoft, marginTop: 4 }}>{m.sub}</div> : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 56, bottom: 150, fontFamily: FONT.sans, fontSize: 18, color: C.inkSoft, opacity: 0.8 }}>
        Schematic map · not to scale
      </div>
    </AbsoluteFill>
  );
};
