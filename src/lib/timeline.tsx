import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";

export type Cue = { startMs: number; endMs: number; text: string };

/** Visuals land slightly before the words, which feels more natural. */
const LEAD_FRAMES = 4;

/** Absolute frame where SRT cue number `n` (1-based) starts. */
export const makeCueFrame =
  (cues: Cue[], fps: number) =>
  (n: number): number =>
    Math.max(0, Math.round((cues[n - 1].startMs / 1000) * fps) - LEAD_FRAMES);

const SceneStart = createContext(0);

/** A scene between two absolute frames. Fades in, and children get local time. */
export const Scene: React.FC<{
  name: string;
  from: number;
  to: number;
  children: React.ReactNode;
}> = ({ name, from, to, children }) => {
  return (
    <Sequence name={name} from={from} durationInFrames={to - from}>
      <SceneStart.Provider value={from}>
        <FadeWrap duration={to - from} fadeIn={10} fadeOut={8}>
          {children}
        </FadeWrap>
      </SceneStart.Provider>
    </Sequence>
  );
};

/** A beat inside a scene, starting at an absolute frame (e.g. a cue). */
export const Beat: React.FC<{
  name?: string;
  at: number;
  until?: number;
  children: React.ReactNode;
}> = ({ name, at, until, children }) => {
  const sceneFrom = useContext(SceneStart);
  const from = Math.max(0, at - sceneFrom);
  const duration = until !== undefined ? Math.max(1, until - at) : undefined;
  return (
    <Sequence name={name} from={from} durationInFrames={duration}>
      <FadeWrap duration={duration} fadeIn={8} fadeOut={duration ? 8 : 0}>
        {children}
      </FadeWrap>
    </Sequence>
  );
};

const FadeWrap: React.FC<{
  duration?: number;
  fadeIn: number;
  fadeOut: number;
  children: React.ReactNode;
}> = ({ duration, fadeIn, fadeOut, children }) => {
  const frame = useCurrentFrame();
  const inO = interpolate(frame, [0, fadeIn], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outO =
    duration && fadeOut
      ? interpolate(frame, [duration - fadeOut, duration], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  return <AbsoluteFill style={{ opacity: inO * outO }}>{children}</AbsoluteFill>;
};
