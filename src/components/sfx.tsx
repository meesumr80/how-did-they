import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";

/** Original SFX generated with ffmpeg (see scripts/make-sfx.sh). */
export type SfxName =
  | "whoosh"
  | "whoosh-long"
  | "pop"
  | "tick"
  | "thud"
  | "stamp"
  | "ding"
  | "paper"
  | "strike"
  | "water"
  | "sand-drag"
  | "wind"
  | "river"
  | "crack"
  | "riser"
  | "clock"
  | "counter"
  | "drone";

/** Master level for all effects, relative to the voiceover. */
export const SFX_GAIN = 0.8;

export const Sfx: React.FC<{
  name: SfxName;
  /** Frame (local to the parent sequence) where the sound starts. */
  at?: number;
  volume?: number;
  loop?: boolean;
  /** Cut the sound after this many frames. */
  duration?: number;
}> = ({ name, at = 0, volume = 0.4, loop, duration }) => (
  <Sequence name={`sfx · ${name}`} from={Math.max(0, Math.round(at))} durationInFrames={duration} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * SFX_GAIN} loop={loop} />
  </Sequence>
);
