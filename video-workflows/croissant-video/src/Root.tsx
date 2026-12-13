import { Composition } from "remotion";
import { CroissantVideo } from "./Video";
import { DURATION, FPS, H, W } from "./lib";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition id="CroissantShort" component={CroissantVideo} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  );
};
