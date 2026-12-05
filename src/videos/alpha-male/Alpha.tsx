import { AbsoluteFill, Img, staticFile, useCurrentFrame, Easing } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadMono } from "@remotion/google-fonts/SpaceMono";
import { TalkingHead, mouthOpen, blinkAmount } from "../../shared/TalkingHead";
import { C, DISPLAY, MONO, DIR, DURATION, ALPHA_RIG, SEGMENTS, FPS, S, E, W, beatStart, beatEnd, envFor, ramp, win, lerp, on, clamp01 } from "./lib";
import { BearBust, Crown } from "./art";
import { Hook, HookMog, StepCard, Header, Step1, Step2, Step3, Step4, NodText, Step5, Coronation, Twist, crownPos } from "./scenes";

loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] });

export type AlphaProps = { handle: string };
export const ALPHA_DURATION = DURATION;

const ENV_ALPHA = envFor(["narrator"]);
const ENV_BEAR = envFor(["bear"]);
const ENV_MEEK = envFor(["meek"]);

const FREEZE = 1112; // record scratch: the alpha freezes
const KNOCK = () => S(6, 0) + 2; // the bear arrives
const MOUNTAIN_SLAM = () => W(1, 4, 2) + 8;

const closeWindows = () => [
  [S(0, 1) - 4, S(0, 2) + 2],
  [S(4, 2) - 2, beatEnd(4) + 22],
  [S(5, 4) - 4, FREEZE],
];
const closeness = (f: number) => Math.max(0, ...closeWindows().map(([a, b]) => win(f, a, b, 8, 8)));

const stare = (f: number) => on(f, S(0, 1) - 4, S(0, 2) + 2) || on(f, S(5, 4), FREEZE + 10);
const blink = (f: number) => (stare(f) ? 0 : blinkAmount(f));

const shakes = () => [
  W(0, 0, 5), W(0, 1, 1), W(0, 2, 2), ...[1, 2, 3, 4, 5].map((b) => beatStart(b) + 1), MOUNTAIN_SLAM(), S(2, 1), W(2, 2, 2), W(2, 3, 1),
  W(3, 2, 1), W(4, 1, 7) + 8, ...[0, 1, 2, 3, 4].map((i) => W(5, 2, 2) - 4 + i * 4), W(5, 3, 3), W(5, 4, 4), S(6, 0), W(6, 1, 1), W(6, 1, 3),
];
const inverts = () => [W(0, 1, 1), MOUNTAIN_SLAM(), S(6, 0)];

/** Aura counter events: [frame, value]. */
const auraEvents = () => [
  [E(1, 4) + 12, 1000],
  [E(2, 3) + 6, 2500],
  [E(3, 3) + 6, 5000],
  [beatEnd(4) + 14, 9000],
  [E(5, 3) + 6, 50000],
] as [number, number][];

const Hud: React.FC<{ f: number }> = ({ f }) => {
  const o = ramp(f, S(1, 0) - 6, 10);
  if (o <= 0) return null;
  const ev = auraEvents();
  let v = 0;
  for (let i = 0; i < ev.length; i++) {
    const prev = i ? ev[i - 1][1] : 0;
    if (f >= ev[i][0]) v = lerp(prev, ev[i][1], ramp(f, ev[i][0], 12));
  }
  const inf = f >= W(5, 4, 4);
  const bear = f >= KNOCK();
  const done = [1, 2, 3, 4, 5].filter((b) => f >= beatStart(b) + 20).length;
  return (
    <g opacity={o}>
      <text x={60} y={150} fontFamily={MONO} fontWeight={700} fontSize={24} fill={C.grey} letterSpacing={5}>ALPHA PROTOCOL</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={60 + i * 66} y={166} width={56} height={12} fill={i < done ? (bear ? C.dim : C.red) : "#2a2a30"} />
      ))}
      <text x={1020} y={150} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={24} fill={bear ? C.red : C.grey} letterSpacing={5}>
        {bear ? "AURA (TAKEN BY BEAR)" : "AURA"}
      </text>
      <text x={1020} y={214} textAnchor="end" fontFamily={DISPLAY} fontSize={62} fill={bear ? C.red : inf ? C.gold : C.bone} letterSpacing={2}>
        {bear ? "0" : inf ? "∞" : Math.round(v).toLocaleString("en-US")}
      </text>
      {ev.map(([t, val], i) => {
        const d = f - t;
        if (d < 0 || d > 26) return null;
        const gain = val - (i ? ev[i - 1][1] : 0);
        return (
          <text key={i} x={1020} y={270 + d * 1.2} textAnchor="end" fontFamily={DISPLAY} fontSize={50} fill={C.red} opacity={win(f, t, t + 26, 3, 8)}>
            {`+${gain.toLocaleString("en-US")} AURA`}
          </text>
        );
      })}
    </g>
  );
};

const Captions: React.FC<{ f: number; c: number }> = ({ f, c }) => {
  const t = f / FPS;
  const cur = SEGMENTS.find((s) => t >= s.start - 0.06 && t <= s.end + 0.35);
  if (!cur || cur.beat === 0 || cur.beat === 6 || cur.seg === 0) return null;
  const words = cur.words;
  let active = -1;
  words.forEach((w, i) => { if (t >= w.t - 0.03) active = i; });
  const y = lerp(1060, 1290, c);
  const fade = 1 - ramp(f, Math.round((cur.end + 0.2) * FPS), 5);
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: y, textAlign: "center", fontFamily: DISPLAY, fontSize: 86, lineHeight: 1.04, opacity: fade,
      textTransform: "uppercase", letterSpacing: 1 }}>
      {words.map((w, i) => {
        const shown = i <= active;
        const isActive = i === active;
        const age = isActive ? f - Math.round(w.t * FPS) : 99;
        const sc = isActive ? lerp(1.12, 1, clamp01(age / 5)) : 1;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 18px", opacity: shown ? 1 : 0, transform: `scale(${sc})`,
            color: isActive ? C.red2 : C.bone, textShadow: "0 6px 0 #000, 0 0 3px #000, 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000" }}>
            {w.w.replace(/\.$/, "")}
          </span>
        );
      })}
    </div>
  );
};

export const Alpha: React.FC<AlphaProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const c = closeness(f);
  // camera on the alpha: normal (bottom) <-> close-up (face fills the frame)
  const coro = f >= S(5, 4) - 10; // the coronation close-up is looser so the crown fits
  const T = coro ? { s: 1.2, left: -108, top: 217 } : { s: 1.55, left: -297, top: -55 };
  const s = lerp(0.5, T.s, c);
  const left = lerp(270, T.left, c);
  const top = lerp(1197, T.top, c);
  // head motion
  let nod = 0;
  for (const b of [1, 2, 3, 4, 5]) {
    const d = f - beatStart(b);
    if (d >= 0 && d < 14) nod += Math.sin((d / 14) * Math.PI) * 10;
  }
  const nodA = W(4, 2, 3) - 4;
  if (on(f, nodA, nodA + 40)) nod += Math.max(0, Math.sin(((f - nodA) / 20) * Math.PI * 2)) * 26;
  const sway = Math.sin(f / 47) * 0.6;
  const breathe = 1 + Math.sin(f / 22) * 0.004;
  const zoom = on(f, S(0, 1) - 4, S(0, 2) + 2) ? 1 + (f - S(0, 1)) * 0.0012 : 1;
  const af = f >= FREEZE ? FREEZE - 1 : f;
  const knock = f >= KNOCK() ? ramp(f, KNOCK(), 16, Easing.in(Easing.quad)) : 0;
  const gold = win(f, S(5, 4), FREEZE, 10, 4);
  const frozen = f >= FREEZE;
  const alphaFilter = `grayscale(${frozen ? 1 : 1 - gold * 0.5}) sepia(${gold * 0.55}) contrast(1.28) brightness(${frozen ? 0.8 : 0.96}) drop-shadow(-7px 0 0 rgba(225,6,0,.9))`;
  // the bear
  const bearIn = f >= S(6, 0) - 2 ? ramp(f, S(6, 0) - 2, 7, Easing.out(Easing.back(1.1))) : 0;
  const bearOpen = mouthOpen(ENV_BEAR, f);
  // the meek alpha
  const meek = f >= S(6, 3) - 10 ? ramp(f, S(6, 3) - 10, 8, Easing.out(Easing.back(1.4))) : 0;
  // camera shake + impact frames
  let shake = 0;
  for (const t of shakes()) {
    const d = f - t;
    if (d >= 0 && d < 10) shake += Math.sin(d * 2.4) * (10 - d) * 1.6;
  }
  const invert = inverts().some((t) => f >= t && f < t + 2);
  // crown
  const ax = left + 540 * s, ay = top + 132 * s + nod;
  const cp = crownPos(f, { x: ax, y: ay, s: 1.12 * s });
  const twist = f >= FREEZE;
  return (
    <AbsoluteFill style={{ background: C.bg, filter: invert ? "invert(1)" : undefined }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
        {/* backdrop */}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="spot" cx="50%" cy="80%" r="60%">
              <stop offset="0" stopColor={twist ? "#6b1a0c" : "#5a0a06"} stopOpacity={0.9} />
              <stop offset="1" stopColor={C.bg} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.bone} stopOpacity={0.09} />
              <stop offset="1" stopColor={C.bone} stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill={C.bg} />
          <rect width={1080} height={1920} fill="url(#spot)" />
          <polygon points={`${430 + Math.sin(f / 60) * 40},0 ${650 + Math.sin(f / 60) * 40},0 ${900},1920 ${180},1920`} fill="url(#beam)" />
          {[1, 2, 3, 4, 5].map((b) => {
            const o = win(f, beatStart(b) + 20, beatEnd(b) + 10, 10, 8);
            return o > 0 ? (
              <text key={b} x={540} y={1060 + (f - beatStart(b)) * -0.25} textAnchor="middle" fontFamily={DISPLAY} fontSize={900} fill="none" stroke="#1f1f25" strokeWidth={6} opacity={o}>
                {`0${b}`}
              </text>
            ) : null;
          })}
        </svg>
        {/* scenes */}
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - c }}>
          <Hook f={f} />
          {[1, 2, 3, 4, 5].map((b) => <Header key={b} f={f} b={b} />)}
          <Step1 f={f} />
          <Step2 f={f} />
          <Step3 f={f} />
          <Step4 f={f} />
          <Step5 f={f} />
          <Twist f={f} handle={handle} />
        </svg>
        {/* the alpha */}
        {knock < 1 && (
          <div style={{ position: "absolute", left, top: top + nod - knock * 300, width: 1080, height: 1446, transformOrigin: "0 0",
            transform: `translate(${-knock * 1100}px, 0) scale(${s * breathe * zoom}) rotate(${sway - knock * 55}deg)` }}>
            <TalkingHead f={af} env={ENV_ALPHA} dir={DIR} rig={ALPHA_RIG} jawPx={20} filter={alphaFilter} blink={blink} />
            {on(f, W(0, 1, 1), S(0, 2) + 2) &&
              ALPHA_RIG.eyes.map((e, i) => {
                const g = win(f, W(0, 1, 1), S(0, 2) + 2, 3, 6);
                return (
                  <div key={i} style={{ position: "absolute", left: e.x - 300, top: e.y - 40, width: 600, height: 80, opacity: g, mixBlendMode: "screen",
                    background: "radial-gradient(ellipse 300px 7px at 50% 50%, rgba(255,60,40,.95), transparent 70%), radial-gradient(circle 26px at 50% 50%, #fff 0%, #ff2a10 35%, transparent 100%)" }} />
                );
              })}
          </div>
        )}
        {/* the bear */}
        {bearIn > 0 && (
          <svg width={600} height={700} viewBox="0 0 600 700" style={{ position: "absolute", left: 240 + (1 - bearIn) * 800, top: 1250 + Math.sin(f / 9) * 4 - bearOpen * 6,
            transform: `rotate(${(1 - bearIn) * 20}deg)`, filter: "drop-shadow(-8px 0 0 rgba(225,6,0,.9))" }}>
            <BearBust open={bearOpen} />
          </svg>
        )}
        {/* the meek alpha, after the bear */}
        {meek > 0 && (
          <div style={{ position: "absolute", left: 10, top: 1500 + (1 - meek) * 420, width: 1080, height: 1446, transformOrigin: "0 0", transform: `scale(0.3) rotate(-6deg)` }}>
            <TalkingHead f={f} env={ENV_MEEK} dir={DIR} rig={ALPHA_RIG} jawPx={14} filter="saturate(0.9) drop-shadow(0 0 0 #000)" blink={blinkAmount} />
            <svg width={200} height={200} style={{ position: "absolute", left: 720, top: 230 + ((f * 2) % 40) }}>
              <path d="M100 20 C 130 80, 150 110, 150 140 A 50 50 0 0 1 50 140 C 50 110, 70 80, 100 20 Z" fill="#7cc7ff" stroke="#0b2a40" strokeWidth={8} />
            </svg>
          </div>
        )}
        {/* overlays */}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <HookMog f={f} />
          <NodText f={f} />
          <Coronation f={f} />
          {cp && <Crown x={cp.x} y={cp.y} s={cp.s} rot={cp.rot} />}
          {[1, 2, 3, 4, 5].map((b) => <StepCard key={b} f={f} b={b} />)}
          <Hud f={f} />
          {meek > 0 && (
            <text x={24} y={1478} fontFamily={MONO} fontStyle="italic" fontWeight={700} fontSize={38} fill={C.grey} opacity={ramp(f, S(6, 3), 4)}>(yes sir.)</text>
          )}
        </svg>
        <Captions f={f} c={c} />
      </div>
      {/* film grain + vignette */}
      <Img src={staticFile(`${DIR}/grain${f % 6}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "overlay", opacity: 0.22 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};
