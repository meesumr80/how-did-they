import { Composition } from "remotion";
import { EP01_DURATION, Episode01 } from "./episodes/ep01/Episode01";
import { EP02_DURATION, Episode02 } from "./episodes/ep02/Episode02";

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
    </>
  );
};
