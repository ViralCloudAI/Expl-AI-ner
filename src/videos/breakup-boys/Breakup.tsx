import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { TalkingHead } from "../../shared/TalkingHead";
import { C, TITLE, DIR, DURATION, ENVELOPE, SEGMENTS, FPS, seg, beatStart, ramp, pop, lerp } from "./lib";
import { ComicDefs, Backdrop, StepBurst } from "./Comic";
import { Hook, Step1, Step2, Step3, Step4, Step5, Outro } from "./scenes";

loadBangers("normal", { weights: ["400"], subsets: ["latin"] });
loadMarker("normal", { weights: ["400"], subsets: ["latin"] });
loadMontserrat("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] });

export type BreakupProps = { handle: string };
export const BREAKUP_DURATION = DURATION;

const BG: [string, string][] = [
  [C.yellow, "#ffe57a"],
  [C.cyan, "#63d5f5"],
  [C.pink, "#ff6fa9"],
  [C.lime, "#b8ef8a"],
  [C.orange, "#ffaa70"],
  ["#7d8a99", "#8d99a8"],
  [C.yellow, "#ffe57a"],
];
const STEP_COLORS = [C.pink, C.yellow, C.cyan, C.purple, C.lime];

const shakeAt = () => [1, 2, 3, 4, 5].map((b) => beatStart(b) + 4).concat([seg(0, 2).start + 2, seg(1, 3).start + 2, seg(6, 1).start + 2, seg(4, 3).end - 14]);

const HealingMeter: React.FC<{ f: number }> = ({ f }) => {
  const steps = [1, 2, 3, 4, 5].filter((b) => f >= beatStart(b) + 8).length;
  const target = steps * 20;
  const prev = Math.max(0, target - 20);
  const lastAt = steps > 0 ? beatStart(steps) + 8 : 0;
  let v = steps > 0 ? lerp(prev, target, ramp(f, lastAt, 14)) : 0;
  const crash = f >= seg(6, 1).start;
  if (crash) v = lerp(100, 0, ramp(f, seg(6, 1).start, 8));
  const col = crash ? C.red : v >= 100 ? C.lime : C.pink;
  return (
    <g>
      <rect x={50} y={40} width={980} height={110} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
      <text x={85} y={118} fontFamily={TITLE} fontSize={64} fill={C.ink}>HEALING</text>
      <rect x={330} y={68} width={520} height={54} rx={27} fill="#e9e3d6" stroke={C.ink} strokeWidth={6} />
      <rect x={333} y={71} width={514 * (v / 100)} height={48} rx={24} fill={col} />
      <text x={950} y={118} textAnchor="middle" fontFamily={TITLE} fontSize={64} fill={crash ? C.red : C.ink}>{crash && v < 1 ? "ERROR" : `${Math.round(v)}%`}</text>
    </g>
  );
};

const Caption: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cur = [...SEGMENTS].reverse().find((s) => s.start <= t + 0.05);
  if (!cur || t > cur.end + 0.6) return null;
  const at = Math.round(cur.start * FPS);
  const s = pop(f, at, 6);
  return (
    <div style={{ position: "absolute", left: 40, top: 1340, width: 440, transform: `scale(${s}) rotate(-2deg)`, transformOrigin: "left top",
      background: C.paper, border: `7px solid ${C.ink}`, boxShadow: `10px 10px 0 ${C.ink}`, borderRadius: 18, padding: "18px 22px",
      fontFamily: TITLE, fontSize: 58, lineHeight: 1.04, color: C.ink, letterSpacing: 1 }}>
      {cur.text.replace("Dee-em", "DM").toUpperCase()}
    </div>
  );
};

export const Breakup: React.FC<BreakupProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const beat = [6, 5, 4, 3, 2, 1].find((b) => f >= beatStart(b) - 2) ?? 0;
  let shake = 0;
  for (const t of shakeAt()) {
    const d = f - t;
    if (d >= 0 && d < 12) shake += Math.sin(d * 2.3) * (12 - d) * 1.3;
  }
  const scratch = f >= seg(6, 1).start && f < seg(6, 2).start;
  // presenter motion
  let nod = 0;
  for (const b of [1, 2, 3, 4, 5]) {
    const d = f - beatStart(b);
    if (d >= 0 && d < 16) nod += Math.sin((d / 16) * Math.PI) * 14;
  }
  const no = f >= seg(6, 1).start && f < seg(6, 1).start + 24 ? Math.sin((f - seg(6, 1).start) * 0.9) * 4 : 0;
  const sway = Math.sin(f / 41) * 1.2 + no;
  const S = 0.56;
  return (
    <AbsoluteFill style={{ background: C.yellow }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <ComicDefs f={f} />
        <Backdrop f={f} color={BG[beat][0]} color2={BG[beat][1]} />
        <g transform={`translate(${shake} ${shake * 0.4})`}>
          <Hook f={f} />
          <Step1 f={f} />
          <Step2 f={f} />
          <Step3 f={f} />
          <Step4 f={f} />
          <Step5 f={f} />
          <Outro f={f} handle={handle} />
          {[1, 2, 3, 4, 5].map((b) => <StepBurst key={b} f={f} at={beatStart(b)} n={b} color={STEP_COLORS[b - 1]} />)}
        </g>
        <HealingMeter f={f} />
      </svg>
      <Caption f={f} />
      <div style={{ position: "absolute", left: 430, top: 1290 + nod, width: 1440, height: 1152, transformOrigin: "0 0",
        transform: `scale(${S}) rotate(${sway}deg)`, filter: scratch ? "grayscale(1)" : undefined }}>
        <TalkingHead f={f} env={ENVELOPE} dir={DIR}
          filter="drop-shadow(9px 0 0 #fff) drop-shadow(-9px 0 0 #fff) drop-shadow(0 9px 0 #fff) drop-shadow(0 -9px 0 #fff) drop-shadow(5px 0 0 #141414) drop-shadow(-5px 0 0 #141414) drop-shadow(0 -5px 0 #141414) drop-shadow(16px 16px 0 #141414)" />
      </div>
    </AbsoluteFill>
  );
};
