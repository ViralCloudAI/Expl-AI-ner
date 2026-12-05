import { Composition } from "remotion";
import { GolfBunker, GOLF_BUNKER_DURATION } from "./videos/golf-bunker/GolfBunker";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="GolfBunker"
      component={GolfBunker}
      durationInFrames={GOLF_BUNKER_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@bunkerclass", name: "Bunker Class" }}
    />
  </>
);
