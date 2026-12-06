import { Composition } from "remotion";
import { GolfBunker, GOLF_BUNKER_DURATION } from "./videos/golf-bunker/GolfBunker";
import { Breakup, BREAKUP_DURATION } from "./videos/breakup-boys/Breakup";
import { Alpha, ALPHA_DURATION } from "./videos/alpha-male/Alpha";
import { WienerHorse, WIENER_DURATION } from "./videos/wiener-horse/WienerHorse";
import { Napoleon, NAPOLEON_DURATION } from "./videos/napoleon/Napoleon";
import { PromptAndPray, PROMPT_AND_PRAY_DURATION } from "./videos/prompt-and-pray/PromptAndPray";
import { SameModel, SAME_MODEL_DURATION } from "./videos/same-model/SameModel";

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
    <Composition
      id="BreakupBoys"
      component={Breakup}
      durationInFrames={BREAKUP_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
    <Composition
      id="AlphaMale"
      component={Alpha}
      durationInFrames={ALPHA_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
    <Composition
      id="WienerHorse"
      component={WienerHorse}
      durationInFrames={WIENER_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
    <Composition
      id="Napoleon"
      component={Napoleon}
      durationInFrames={NAPOLEON_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
    <Composition
      id="PromptAndPray"
      component={PromptAndPray}
      durationInFrames={PROMPT_AND_PRAY_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
    <Composition
      id="SameModel"
      component={SameModel}
      durationInFrames={SAME_MODEL_DURATION}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ handle: "@Make._Believe._Media" }}
    />
  </>
);
