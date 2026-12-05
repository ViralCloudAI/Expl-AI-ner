import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { loadFont as loadChewy } from "@remotion/google-fonts/Chewy";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { C, ROUND, DIR, DURATION, SEGMENTS, FPS, S, E, W, beatStart, ramp, lerp, clamp01 } from "./lib";
import { Cloud } from "./characters";
import {
  GROUND, HookWorld, HookScreen, Chapter, ScienceWorld, ScienceScreen, MiracleWorld, MiracleScreen, StepsWorld, StepsScreen, GrowWorld, GrowScreen, RaceWorld, RaceScreen,
} from "./scenes";

loadChewy("normal", { weights: ["400"], subsets: ["latin"] });
loadFredoka("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });

export type WienerProps = { handle: string };
export const WIENER_DURATION = DURATION;

type Cam = { px: number; py: number; z: number; sy: number };
const BASE: Cam = { px: 540, py: 1100, z: 1, sy: 1100 };
/** Camera keyframes: world point (px, py) shown at screen y = sy, zoom z. */
const camKeys = (): [number, Cam][] => [
  [0, BASE],
  [S(2, 2) - 4, BASE],
  [S(2, 2) + 6, { px: 763, py: 990, z: 2.1, sy: 900 }],
  [E(2, 2) + 2, { px: 770, py: 990, z: 2.25, sy: 900 }],
  [S(2, 3) + 4, { px: 560, py: GROUND - 40, z: 2.0, sy: 1050 }],
  [E(2, 3) + 2, { px: 560, py: GROUND - 40, z: 2.1, sy: 1050 }],
  [S(2, 4) + 6, BASE],
  [W(4, 1, 2) - 4, BASE],
  [E(4, 1) + 2, { px: 540, py: GROUND - 200, z: 0.6, sy: 1150 }],
  [S(4, 2) + 2, { px: 200, py: GROUND - 200, z: 0.6, sy: 1150 }],
  [E(4, 2), { px: 1480, py: GROUND - 200, z: 0.6, sy: 1150 }],
  [beatStart(5) - 12, { px: 1480, py: GROUND - 200, z: 0.6, sy: 1150 }],
  [beatStart(5) + 2, BASE],
];
const camera = (f: number): Cam => {
  const k = camKeys();
  for (let i = 0; i < k.length - 1; i++) {
    const [a, A] = k[i], [b, B] = k[i + 1];
    if (f >= a && f < b) {
      const t = Easing.inOut(Easing.cubic)(clamp01((f - a) / Math.max(1, b - a)));
      return { px: lerp(A.px, B.px, t), py: lerp(A.py, B.py, t), z: lerp(A.z, B.z, t), sy: lerp(A.sy, B.sy, t) };
    }
  }
  return k[k.length - 1][1];
};

const Backdrop: React.FC<{ f: number; race: number }> = ({ f, race }) => (
  <g>
    {/* hills */}
    <path d="M -2600 1060 C -1800 860, -1200 1000, -600 900 C 0 800, 500 980, 1000 880 C 1600 760, 2200 960, 3600 900 L 3600 1400 L -2600 1400 Z" fill={C.hill1} />
    <path d="M -2600 1120 C -1600 1000, -800 1100, 0 1020 C 600 960, 1200 1080, 1800 1010 C 2400 950, 3000 1060, 3600 1000 L 3600 1400 L -2600 1400 Z" fill={C.hill2} />
    {/* trees */}
    {[-1500, -900, -150, 980, 1650, 2400].map((x, i) => (
      <g key={i} transform={`translate(${x} ${1040 + (i % 2) * 20})`}>
        <rect x={-14} y={-20} width={28} height={70} fill={C.woodD} />
        <circle cx={0} cy={-70} r={70} fill="#5fa64a" stroke={C.ink} strokeWidth={4} />
        <circle cx={-40} cy={-40} r={46} fill="#6fb757" stroke={C.ink} strokeWidth={4} />
        <circle cx={44} cy={-44} r={48} fill="#6fb757" stroke={C.ink} strokeWidth={4} />
      </g>
    ))}
    {/* field */}
    <rect x={-2600} y={1110} width={6200} height={2600} fill={C.grass} />
    {/* wooden fence */}
    <g opacity={1 - race}>
      <rect x={-2600} y={1080} width={6200} height={16} fill={C.wood} stroke={C.ink} strokeWidth={3} />
      <rect x={-2600} y={1124} width={6200} height={16} fill={C.wood} stroke={C.ink} strokeWidth={3} />
      {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-2600 + i * 160} y={1060} width={22} height={110} rx={4} fill={C.woodD} stroke={C.ink} strokeWidth={3} />)}
    </g>
    {/* race track */}
    {race > 0 && (
      <g opacity={race}>
        <rect x={-2600} y={GROUND - 330} width={6200} height={480} fill="#d9b98a" />
        {[0, 1, 2].map((i) => <rect key={i} x={-2600} y={GROUND - 210 + i * 100} width={6200} height={4} fill="#fff" opacity={0.6} />)}
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M ${-200 + i * 90} 860 l 45 70 l 45 -70`} fill={[C.red, C.yellow, C.blue, C.pink][i % 4]} stroke={C.ink} strokeWidth={3} />
        ))}
        <path d="M -200 860 Q 540 900 1300 860" fill="none" stroke={C.ink} strokeWidth={4} />
      </g>
    )}
    {/* grass tufts + flowers */}
    {Array.from({ length: 60 }).map((_, i) => {
      const x = -2400 + ((i * 977) % 5600), y = 1180 + ((i * 431) % 700);
      return i % 4 === 0 ? (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} r={8} fill={i % 8 ? "#fff" : C.pink} />)}
          <circle r={7} fill={C.yellow} />
        </g>
      ) : (
        <path key={i} d={`M ${x} ${y} l -10 -26 M ${x} ${y} l 0 -34 M ${x} ${y} l 10 -26`} stroke={C.grass2} strokeWidth={6} strokeLinecap="round" opacity={race > 0.5 && y < GROUND + 160 ? 0 : 1} />
      );
    })}
  </g>
);

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cur = SEGMENTS.find((s) => t >= s.start - 0.06 && t <= s.end + 0.3);
  if (!cur || (cur.beat === 5 && cur.seg === 3)) return null;
  let active = -1;
  cur.words.forEach((w, i) => { if (t >= w.t - 0.03) active = i; });
  const fade = 1 - ramp(f, Math.round((cur.end + 0.15) * FPS), 5);
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: 1490, textAlign: "center", fontFamily: ROUND, fontWeight: 700, fontSize: 70, lineHeight: 1.12, opacity: fade }}>
      {cur.words.map((w, i) => {
        const isA = i === active;
        const age = f - Math.round(w.t * FPS);
        const y = isA ? -Math.sin(clamp01(age / 6) * Math.PI) * 14 : 0;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 12px", opacity: i <= active ? 1 : 0, transform: `translateY(${y}px)`, color: isA ? C.orange : C.cream,
            textShadow: `0 5px 0 ${C.ink}, 3px 3px 0 ${C.ink}, -3px -3px 0 ${C.ink}, 3px -3px 0 ${C.ink}, -3px 3px 0 ${C.ink}, 0 0 4px ${C.ink}` }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const WienerHorse: React.FC<WienerProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const cam = camera(f);
  const race = ramp(f, beatStart(5) - 10, 10);
  const world = `translate(540 ${cam.sy}) scale(${cam.z}) translate(${-cam.px} ${-cam.py})`;
  return (
    <AbsoluteFill style={{ background: C.sky2 }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.sky1} />
            <stop offset="1" stopColor={C.sky2} />
          </linearGradient>
          <radialGradient id="sun"><stop offset="0" stopColor="#fff6c2" /><stop offset="0.5" stopColor="#ffe17a" /><stop offset="1" stopColor="#ffe17a" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        <circle cx={860} cy={260} r={190} fill="url(#sun)" />
        <circle cx={860} cy={260} r={80} fill="#ffe07a" stroke={C.ink} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={((i * 370 + f * (0.6 + i * 0.15)) % 1600) - 260} y={160 + i * 150} s={0.6 + (i % 2) * 0.3} />)}
        <g transform={world}>
          <Backdrop f={f} race={race} />
          <HookWorld f={f} />
          <ScienceWorld f={f} />
          <MiracleWorld f={f} />
          <StepsWorld f={f} />
          <GrowWorld f={f} />
          <RaceWorld f={f} />
        </g>
        <HookScreen f={f} />
        <ScienceScreen f={f} />
        <MiracleScreen f={f} />
        <StepsScreen f={f} />
        <GrowScreen f={f} zoom={cam.z} />
        <RaceScreen f={f} handle={handle} />
        {[1, 2, 3, 4, 5].map((b) => <Chapter key={b} f={f} b={b} />)}
      </svg>
      <Captions f={f} />
      <Img src={staticFile(`${DIR}/paper${Math.floor(f / 4) % 3}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: 0.35 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 65% at 50% 50%, transparent 60%, rgba(90,50,20,.22) 100%)" }} />
    </AbsoluteFill>
  );
};
