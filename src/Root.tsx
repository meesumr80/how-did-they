import { Composition } from "remotion";
import { EP01_DURATION, Episode01 } from "./episodes/ep01/Episode01";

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
    </>
  );
};
