/* Code-drawn art for the alpha video: pictogram people and bears, the talking bear, props. */
import { C, DISPLAY, MONO, clamp01 } from "./lib";

const rad = (d: number) => (d * Math.PI) / 180;
export type Pose = { t: number; la: [number, number]; ra: [number, number]; ll: [number, number]; rl: [number, number] };
export const POSES: Record<string, Pose> = {
  stand: { t: 0, la: [-14, -8], ra: [14, 8], ll: [-7, -4], rl: [7, 4] },
  flex: { t: 0, la: [-95, 175], ra: [95, -175], ll: [-14, -6], rl: [14, 6] },
  fight: { t: 12, la: [55, 150], ra: [35, 160], ll: [-22, -8], rl: [28, 6] },
  walk: { t: 4, la: [-25, -15], ra: [25, 35], ll: [-25, -10], rl: [22, 10] },
};
/** Run cycle at phase p (radians). */
export const runPose = (p: number): Pose => {
  const s = Math.sin(p);
  return { t: 18, la: [55 * s, 55 * s + 85], ra: [-55 * s, -55 * s + 85], ll: [40 * s + 5, 40 * s - 30 + 25 * Math.max(0, -s)], rl: [-40 * s + 5, -40 * s - 30 + 25 * Math.max(0, s)] };
};

/** Pictogram person (thick round strokes). (x, y) is the hip; ~260 px tall at s = 1. */
export const Figure: React.FC<{ x: number; y: number; s?: number; pose?: Pose; color?: string; rot?: number; flip?: boolean; opacity?: number }> = ({
  x, y, s = 1, pose = POSES.stand, color = C.bone, rot = 0, flip = false, opacity = 1,
}) => {
  const P = pose;
  const sh = { x: 78 * Math.sin(rad(P.t)), y: -78 * Math.cos(rad(P.t)) };
  const hd = { x: sh.x + 40 * Math.sin(rad(P.t)), y: sh.y - 40 * Math.cos(rad(P.t)) };
  const limb = (o: { x: number; y: number }, a: [number, number], l1: number, l2: number) => {
    const m = { x: o.x + l1 * Math.sin(rad(a[0])), y: o.y + l1 * Math.cos(rad(a[0])) };
    const e = { x: m.x + l2 * Math.sin(rad(a[1])), y: m.y + l2 * Math.cos(rad(a[1])) };
    return `M${o.x} ${o.y} L${m.x} ${m.y} L${e.x} ${e.y}`;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} opacity={opacity}>
      <g fill="none" stroke={color} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M0 0 L${sh.x} ${sh.y}`} strokeWidth={30} />
        <path d={limb(sh, P.la, 50, 46)} />
        <path d={limb(sh, P.ra, 50, 46)} />
        <path d={limb({ x: 0, y: 0 }, P.ll, 56, 54)} />
        <path d={limb({ x: 0, y: 0 }, P.rl, 56, 54)} />
      </g>
      <circle cx={hd.x} cy={hd.y} r={25} fill={color} />
    </g>
  );
};

/** Pictogram bear standing on four legs, facing right. (x, y) is between the feet; ~330 px long at s = 1. */
export const BearSide: React.FC<{ x: number; y: number; s?: number; color?: string; flip?: boolean; rot?: number; eye?: string }> = ({
  x, y, s = 1, color = C.red, flip = false, rot = 0, eye = C.bg,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} fill={color}>
    {[-95, -55, 45, 85].map((lx) => <rect key={lx} x={lx - 18} y={-80} width={36} height={80} rx={14} />)}
    <ellipse cx={-5} cy={-105} rx={128} ry={72} />
    <circle cx={-35} cy={-150} r={48} />
    <circle cx={118} cy={-128} r={48} />
    <ellipse cx={162} cy={-112} rx={34} ry={22} />
    <circle cx={102} cy={-170} r={17} />
    <circle cx={132} cy={-140} r={6} fill={eye} />
    <circle cx={192} cy={-116} r={8} fill={eye} />
  </g>
);

/** The talking bear: bust portrait in a 600 x 700 box, mouth opens with `open` (0..1). */
export const BearBust: React.FC<{ open: number; glasses?: boolean; blink?: number }> = ({ open, glasses = true }) => {
  const o = clamp01(open);
  const ink = "#140b05";
  return (
    <g stroke={ink} strokeWidth={7} strokeLinejoin="round">
      <path d="M20 700 C 40 520, 160 470, 300 470 C 440 470, 560 520, 580 700 Z" fill={C.bearD} />
      <path d="M150 560 Q 300 660 450 560" fill="none" stroke={C.gold} strokeWidth={16} strokeDasharray="2 22" strokeLinecap="round" />
      <path d="M150 560 Q 300 660 450 560" fill="none" stroke="#b8860b" strokeWidth={5} />
      <circle cx={300} cy={628} r={30} fill={C.gold} />
      <text x={300} y={640} textAnchor="middle" fontFamily={DISPLAY} fontSize={34} fill={ink} stroke="none">B</text>
      <circle cx={140} cy={175} r={62} fill={C.bear} />
      <circle cx={460} cy={175} r={62} fill={C.bear} />
      <circle cx={140} cy={180} r={32} fill={C.bearL} stroke="none" />
      <circle cx={460} cy={180} r={32} fill={C.bearL} stroke="none" />
      <ellipse cx={300} cy={330} rx={205} ry={190} fill={C.bear} />
      {/* fur ticks */}
      <g stroke={C.bearD} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M120 300 l-14 10 M115 360 l-16 6 M485 300 l14 10 M488 360 l16 6 M280 160 l-4 -14 M320 162 l4 -14" />
      </g>
      {/* mouth: interior behind, lower jaw drops */}
      <ellipse cx={300} cy={452 + 18 * o} rx={52} ry={6 + 34 * o} fill="#3a0d0a" />
      <ellipse cx={300} cy={470 + 30 * o} rx={30} ry={4 + 14 * o} fill="#d9545a" stroke="none" opacity={o > 0.1 ? 1 : 0} />
      <path d={`M205 440 Q 300 ${520 + 34 * o} 395 440 Q 300 ${468 + 34 * o} 205 440 Z`} fill={C.bearL} />
      <path d="M195 420 Q 200 345 300 345 Q 400 345 405 420 Q 360 455 300 452 Q 240 455 195 420 Z" fill={C.bearL} />
      <ellipse cx={300} cy={378} rx={42} ry={28} fill={ink} />
      <ellipse cx={288} cy={368} rx={12} ry={6} fill="#fff" opacity={0.5} stroke="none" />
      <path d="M300 406 L300 440" fill="none" />
      {glasses ? (
        <g>
          <path d="M150 262 H 290 L 282 312 Q 220 335 160 312 Z" fill="#0a0a0a" />
          <path d="M310 262 H 450 L 440 312 Q 380 335 318 312 Z" fill="#0a0a0a" />
          <path d="M288 270 Q 300 260 312 270" fill="none" strokeWidth={10} />
          <path d="M170 275 L 210 275 L 190 300 Z" fill="#fff" opacity={0.35} stroke="none" />
          <path d="M330 275 L 370 275 L 350 300 Z" fill="#fff" opacity={0.35} stroke="none" />
        </g>
      ) : (
        <g>
          <circle cx={225} cy={290} r={16} fill={ink} />
          <circle cx={375} cy={290} r={16} fill={ink} />
        </g>
      )}
      <path d="M150 240 L 280 252" fill="none" strokeWidth={14} strokeLinecap="round" />
      <path d="M450 240 L 320 252" fill="none" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

export const Crown: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#7a5200" strokeWidth={5} strokeLinejoin="round">
    <path d="M-100 0 L-110 -95 L-55 -45 L0 -115 L55 -45 L110 -95 L100 0 Z" fill={C.gold} />
    <rect x={-102} y={-12} width={204} height={26} rx={6} fill="#e0a800" />
    {[-60, 0, 60].map((cx) => <circle key={cx} cx={cx} cy={1} r={8} fill={C.red} />)}
    {[-110, 0, 110].map((cx, i) => <circle key={cx} cx={cx} cy={[-95, -115, -95][i]} r={10} fill={C.bone} />)}
  </g>
);

export const Heart: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.red }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C -60 -10, -70 -60, -35 -75 C -15 -83, -2 -70, 0 -55 C 2 -70, 15 -83, 35 -75 C 70 -60, 60 -10, 0 30 Z" fill={color} />
);

export const Stamp: React.FC<{ x: number; y: number; text: string; s: number; rot?: number; color?: string; size?: number }> = ({
  x, y, text, s, rot = -10, color = C.red, size = 86,
}) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.5 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={0.95}>
      <rect x={-w / 2} y={-size * 0.72} width={w} height={size * 1.25} rx={12} fill="none" stroke={color} strokeWidth={10} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={DISPLAY} fontSize={size} fill={color} letterSpacing={3}>{text}</text>
    </g>
  );
};

/** Two-tone alarm clock. */
export const Clock: React.FC<{ x: number; y: number; s?: number; shake?: number }> = ({ x, y, s = 1, shake = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${shake}) scale(${s})`}>
    <circle cx={-62} cy={-78} r={34} fill={C.red} />
    <circle cx={62} cy={-78} r={34} fill={C.red} />
    <path d="M-60 80 L-80 110 M60 80 L80 110" stroke={C.bone} strokeWidth={14} strokeLinecap="round" />
    <circle r={100} fill={C.bone} />
    <circle r={84} fill={C.bg} />
    <path d="M0 0 L0 -60 M0 0 L -44 0" stroke={C.bone} strokeWidth={12} strokeLinecap="round" />
    <circle r={10} fill={C.red} />
  </g>
);

export const Egg: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -42 C 26 -42, 34 0, 32 14 C 30 34, 14 42, 0 42 C -14 42, -30 34, -32 14 C -34 0, -26 -42, 0 -42 Z" fill={C.bone} />
    <path d="M-14 -24 C -10 -32, -2 -34, 4 -33" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

export const Mono: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode; opacity?: number; ls?: number }> = ({
  x, y, size = 36, color = C.bone, anchor = "middle", children, opacity = 1, ls = 2,
}) => (
  <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} letterSpacing={ls}>
    {children}
  </text>
);

export const Big: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode; s?: number; rot?: number; opacity?: number; stroke?: boolean }> = ({
  x, y, size = 160, color = C.bone, anchor = "middle", children, s = 1, rot = 0, opacity = 1, stroke = true,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <text x={0} y={0} fontFamily={DISPLAY} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={2}
      stroke={stroke ? "#000" : "none"} strokeWidth={stroke ? size * 0.07 : 0} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  </g>
);
