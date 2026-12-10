import { Composition } from "remotion";
import { EP01_DURATION, Episode01 } from "./episodes/ep01/Episode01";
import { EP02_DURATION, Episode02 } from "./episodes/ep02/Episode02";
import { EP03_DURATION, Episode03 } from "./episodes/ep03/Episode03";
import { EP04_DURATION, Episode04 } from "./episodes/ep04/Episode04";
import { CharacterShowcase, SHOWCASE_DURATION } from "./showcase/CharacterShowcase";
import { STYLE_SAMPLE_DURATION, StyleSample } from "./showcase/StyleSample";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01-PyramidStones"
        component={Episode01}
        durationInFrames={EP01_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ep02-RomanConcrete"
        component={Episode02}
        durationInFrames={EP02_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ep03-SurgeryBeforeAnesthesia"
        component={Episode03}
        durationInFrames={EP03_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ep04-RomanAqueducts"
        component={Episode04}
        durationInFrames={EP04_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CharacterShowcase"
        component={CharacterShowcase}
        durationInFrames={SHOWCASE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="StyleSample"
        component={StyleSample}
        durationInFrames={STYLE_SAMPLE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
