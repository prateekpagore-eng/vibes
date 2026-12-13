import { Composition } from "remotion";
import { CroissantVideo } from "./Video";
import { PlaneVideo } from "./plane/PlaneVideo";
import { P_DURATION } from "./plane/lib";
import { DURATION, FPS, H, W } from "./lib";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="CroissantShort" component={CroissantVideo} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
      <Composition id="PlaneShort" component={PlaneVideo} durationInFrames={P_DURATION} fps={FPS} width={W} height={H} />
    </>
  );
};
