import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { C, PANEL_H, TIER_AT, beatStart, seg, DURATION } from "./lib";
import { Presenter } from "./Presenter";
import { PenaltyCaption } from "./Caption";
import { Pyramid } from "./Pyramid";
import { Beat1, Beat2, Beat3, Beat4, Beat5, Beat6 } from "./scenes";

loadFont("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] });

export type GolfBunkerProps = { handle: string; name: string };

/** Pyramid lighting schedule: tier i lights at TIER_AT[i]; in the payoff all tiers re-light, then the star. */
const payoff = beatStart(5);
const finalLit = [0, 1, 2, 3, 4, 5].map((i) => payoff + 4 + i * 6 + (i === 5 ? 18 : 0));

export const GolfBunker: React.FC<GolfBunkerProps> = ({ handle, name }) => {
  const f = useCurrentFrame();
  // which pyramid appearance is active
  const shows = TIER_AT.map((t, i) => ({
    show: t - 10,
    hide: beatStart(i + 1) - 2,
    litAt: [0, 1, 2, 3, 4, 5].map((k) => (k < i ? t - 10 : k === i ? t + 2 : 1e9)),
  }));
  shows.push({ show: payoff - 4, hide: seg(5, 1).start - 4, litAt: finalLit });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ height: PANEL_H, overflow: "hidden" }}>
        <svg width={1080} height={PANEL_H} viewBox={`0 0 1080 ${PANEL_H}`}>
          <rect width={1080} height={PANEL_H} fill={C.bg} />
          <Beat1 f={f} />
          <Beat2 f={f} />
          <Beat3 f={f} />
          <Beat4 f={f} />
          <Beat5 f={f} />
          {shows.map((s, i) => (
            <Pyramid key={i} f={f} show={s.show} hide={s.hide} litAt={s.litAt} />
          ))}
          <Beat6 f={f} handle={handle} name={name} />
        </svg>
      </AbsoluteFill>
      <Presenter />
      <PenaltyCaption />
    </AbsoluteFill>
  );
};

export const GOLF_BUNKER_DURATION = DURATION;
