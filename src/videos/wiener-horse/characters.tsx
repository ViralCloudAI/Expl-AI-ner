/* Code-drawn characters: Frank the dachs-horse (foal to adult), a dachshund, a stork, a snail, a farmer's legs. */
import { C, lerp, clamp01, rnd } from "./lib";

const OUT = { stroke: C.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type HorseProps = {
  x: number;
  y: number; // ground line
  s?: number;
  flip?: boolean;
  age?: number; // 0 foal .. 1 adult
  len?: number; // extra body length (Frank grows sideways)
  legH?: number; // override leg length (a normal horse has long legs)
  phase?: number; // walk cycle (radians)
  amp?: number; // leg swing (deg)
  bounce?: number; // body bob (px)
  wobble?: number; // 0..1 legs out of sync, body rocks (first steps)
  splat?: number; // 0..1 belly flop: legs splay out sideways
  squash?: number; // -1..1 effort squash
  blink?: number;
  look?: number; // pupil offset x
  eyeBig?: number; // surprise
  tilt?: number; // head tilt deg
  wag?: number; // tail angle deg
  tongue?: boolean;
  blur?: boolean; // running: legs become motion swirls
  sweatband?: boolean;
  palette?: { body: string; light: string; dark: string; mane: string; maneL: string; blaze?: boolean; socks?: boolean };
  number?: string; // race saddle cloth
};

export const FRANK = { body: C.chest, light: C.chestL, dark: C.chestD, mane: C.mane, maneL: C.maneL, blaze: true, socks: true };

export const Horse: React.FC<HorseProps> = ({
  x, y, s = 1, flip = false, age = 1, len = 0, legH, phase = 0, amp = 0, bounce = 0, wobble = 0, splat = 0, squash = 0,
  blink = 0, look = 0, eyeBig = 0, tilt = 0, wag = 0, tongue = false, blur = false, sweatband = false, palette = FRANK, number,
}) => {
  const P = palette;
  const lh = legH ?? lerp(46, 60, age);
  const bw = lerp(230, 380, age) + len;
  const bh = lerp(118, 160, age) * (1 - squash * 0.12);
  const bob = Math.abs(Math.sin(phase)) * bounce;
  const rock = wobble * Math.sin(phase * 0.5) * 4;
  const bodyBottom = -lh + 14 + bob * -1 + splat * (lh - 14) * 0.9;
  const bodyTop = bodyBottom - bh;
  const hs = lerp(1.32, 1.0, age);
  const es = lerp(1.45, 1.0, age) * (1 + eyeBig * 0.35);
  const legs = [
    { x: -bw / 2 + 62, off: 0, far: false },
    { x: bw / 2 - 72, off: Math.PI, far: false },
    { x: -bw / 2 + 84, off: Math.PI, far: true },
    { x: bw / 2 - 50, off: 0, far: true },
  ];
  const leg = (l: (typeof legs)[number], i: number) => {
    const hipY = bodyBottom - 22;
    const jit = wobble * (rnd(i + Math.floor(phase * 2)) - 0.5) * 30;
    let a = amp * Math.sin(phase + l.off) + jit;
    if (splat > 0) a = lerp(a, (l.x < 0 ? -1 : 1) * 70 * (l.far ? 0.8 : 1), splat);
    const col = l.far ? P.dark : P.body;
    const lx = l.x + (l.far ? 14 : 0);
    const h = -hipY;
    if (blur) {
      const cx = lx, cy = hipY + h * 0.62, r = h * 0.55;
      return (
        <g key={i} opacity={l.far ? 0.6 : 0.9}>
          <circle cx={cx} cy={cy} r={r} fill={col} opacity={0.35} />
          <path d={`M ${cx + r * Math.cos(phase * 3 + i)} ${cy + r * Math.sin(phase * 3 + i)} A ${r} ${r} 0 1 1 ${cx + r * Math.cos(phase * 3 + i + 4)} ${cy + r * Math.sin(phase * 3 + i + 4)}`}
            fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 10" />
          <rect x={cx - 12 + r * 0.8 * Math.cos(phase * 3 + i)} y={cy - 6 + r * 0.8 * Math.sin(phase * 3 + i)} width={24} height={12} rx={5} fill="#4b3a36" />
        </g>
      );
    }
    return (
      <g key={i} transform={`rotate(${a} ${lx} ${hipY})`}>
        <rect x={lx - 18} y={hipY} width={36} height={h} rx={15} fill={col} {...OUT} />
        {P.socks && <rect x={lx - 18} y={-26} width={36} height={16} rx={6} fill={l.far ? "#e9e1d4" : C.cream} {...OUT} strokeWidth={3} />}
        <rect x={lx - 19} y={-12} width={38} height={12} rx={5} fill="#4b3a36" {...OUT} strokeWidth={3} />
      </g>
    );
  };
  // neck + head anchor
  const hx = bw / 2 - 40, hy = bodyTop - lerp(44, 70, age);
  const nb = bw / 2 - lerp(120, 150, age); // back of the neck on the body
  const tailX = -bw / 2 + 12, tailY = bodyTop + 26;
  const sway = Math.sin(phase * 0.5) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rock})`}>
      <ellipse cx={0} cy={4} rx={bw / 2 + 20} ry={16} fill="#000" opacity={0.13} />
      {legs.filter((l) => l.far).map((l, i) => leg(l, i + 2))}
      {/* tail */}
      <g transform={`rotate(${wag + sway * 2} ${tailX} ${tailY})`}>
        <path d={`M ${tailX} ${tailY} C ${tailX - 46} ${tailY + 6}, ${tailX - 72} ${tailY + 60}, ${tailX - 62} ${tailY + lerp(80, 150, age)} C ${tailX - 50} ${tailY + lerp(66, 128, age)}, ${tailX - 32} ${tailY + lerp(76, 140, age)}, ${tailX - 20} ${tailY + lerp(86, 158, age)} C ${tailX - 26} ${tailY + 100}, ${tailX - 8} ${tailY + 46}, ${tailX + 14} ${tailY + 22} Z`}
          fill={P.mane} {...OUT} />
        <path d={`M ${tailX - 30} ${tailY + 20} C ${tailX - 46} ${tailY + 50}, ${tailX - 44} ${tailY + 80}, ${tailX - 40} ${tailY + 100}`} stroke={P.maneL} strokeWidth={5} fill="none" />
      </g>
      {/* body */}
      <rect x={-bw / 2} y={bodyTop} width={bw} height={bh} rx={bh / 2} fill={P.body} {...OUT} />
      <ellipse cx={0} cy={bodyBottom - bh * 0.22} rx={bw / 2 - 50} ry={bh * 0.17} fill={P.light} opacity={0.55} />
      <path d={`M ${-bw / 2 + 50} ${bodyTop + 26} Q 0 ${bodyTop + 8} ${bw / 2 - 70} ${bodyTop + 26}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={10} fill="none" strokeLinecap="round" />
      {number && (
        <g>
          <rect x={-70} y={bodyTop + 18} width={140} height={bh * 0.62} rx={14} fill={C.cream} {...OUT} strokeWidth={4} />
          <text x={0} y={bodyTop + 18 + bh * 0.47} textAnchor="middle" fontFamily="Chewy, cursive" fontSize={bh * 0.42} fill={C.red}>{number}</text>
        </g>
      )}
      {legs.filter((l) => !l.far).map((l, i) => leg(l, i))}
      {/* neck */}
      <path d={`M ${nb} ${bodyTop + 34} C ${nb + 6} ${bodyTop - 10}, ${hx - 24} ${hy + 4}, ${hx} ${hy - 22 * hs} L ${hx + 48 * hs} ${hy + 36 * hs} C ${bw / 2 + 24} ${bodyTop + 26}, ${bw / 2 + 14} ${bodyTop + 56}, ${bw / 2 - 12} ${bodyTop + 84} Z`} fill={P.body} {...OUT} />
      <ellipse cx={bw / 2 - 70} cy={bodyTop + 40} rx={64} ry={30} fill={P.body} />
      {/* mane: soft scallops down the back of the neck */}
      <g transform={`rotate(${sway} ${hx} ${hy})`}>
        <path d={`M ${hx + 8} ${hy - 40 * hs} C ${hx - 50} ${hy - 40 * hs}, ${nb - 34} ${bodyTop - 34}, ${nb - 26} ${bodyTop + 48}
          Q ${nb - 8} ${bodyTop + 30} ${nb + 2} ${bodyTop + 46} Q ${nb + 8} ${bodyTop + 10} ${nb + 26} ${bodyTop + 18}
          Q ${(nb + hx) / 2 - 10} ${(bodyTop + hy) / 2 + 6} ${(nb + hx) / 2 + 14} ${(bodyTop + hy) / 2 + 2} Q ${hx - 26} ${hy - 4} ${hx - 6} ${hy - 6} Z`}
          fill={P.mane} {...OUT} />
        <path d={`M ${hx - 16} ${hy - 30 * hs} C ${hx - 50} ${hy - 20}, ${nb - 14} ${bodyTop - 14}, ${nb - 12} ${bodyTop + 30}`} stroke={P.maneL} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {/* head */}
      <g transform={`translate(${hx} ${hy}) rotate(${tilt}) scale(${hs})`}>
        <path d="M 18 -52 L 8 -104 C 10 -112, 20 -112, 24 -104 L 40 -60 Z" fill={P.dark} {...OUT} transform={`rotate(${Math.sin(phase * 0.7) * 6} 24 -56)`} />
        <path d="M -10 -30 C -5 -70, 50 -78, 80 -55 C 110 -35, 140 0, 140 25 C 140 50, 110 58, 85 52 C 55 46, 20 40, 0 25 C -15 12, -15 -10, -10 -30 Z" fill={P.body} {...OUT} />
        <path d="M 0 -50 L -10 -100 C -8 -108, 2 -108, 6 -100 L 22 -58 Z" fill={P.body} {...OUT} transform={`rotate(${-Math.sin(phase * 0.7) * 6} 8 -54)`} />
        <path d="M 2 -94 L 6 -66" stroke={C.pink} strokeWidth={6} opacity={0.6} />
        {P.blaze && <path d="M 44 -64 C 58 -58, 72 -40, 96 -10 C 108 4, 120 14, 128 12 C 118 -2, 96 -32, 76 -56 C 66 -68, 54 -70, 44 -64 Z" fill={C.cream} />}
        <ellipse cx={116} cy={30} rx={28} ry={24} fill="#d9a28a" {...OUT} strokeWidth={4} />
        <ellipse cx={128} cy={24} rx={6} ry={8} fill="#5a3a30" />
        <path d={`M 96 48 Q 106 ${tongue ? 60 : 54} 118 47`} fill="none" {...OUT} strokeWidth={4} />
        {tongue && <path d="M 104 52 Q 104 70 112 70 Q 118 68 116 52 Z" fill={C.pink} {...OUT} strokeWidth={3} />}
        <ellipse cx={70} cy={14} rx={16} ry={9} fill={C.pink} opacity={0.5} />
        {/* forelock */}
        <path d="M 4 -56 C 18 -74, 44 -70, 46 -50 C 36 -58, 30 -46, 22 -40 C 20 -50, 10 -48, 4 -56 Z" fill={P.mane} {...OUT} strokeWidth={4} />
        {sweatband && <path d="M -6 -40 C 20 -62, 60 -66, 84 -52 L 80 -40 C 58 -52, 22 -50, -2 -28 Z" fill={C.red} {...OUT} strokeWidth={4} />}
        {/* eye */}
        {blink > 0.5 ? (
          <path d={`M ${52 - 13 * es} -20 Q 52 ${-12} ${52 + 13 * es} -20`} fill="none" {...OUT} />
        ) : (
          <g>
            <ellipse cx={52} cy={-20} rx={13 * es} ry={15 * es * (1 - blink)} fill="#fff" {...OUT} strokeWidth={4} />
            <ellipse cx={55 + look * 4} cy={-18} rx={9 * es} ry={11 * es * (1 - blink)} fill="#2a1710" />
            <circle cx={58 + look * 4} cy={-23} r={3.6 * es} fill="#fff" />
            <circle cx={51 + look * 4} cy={-13} r={1.8 * es} fill="#fff" />
            <path d={`M ${52 + 6 * es} ${-20 - 14 * es} l 6 -7 M ${52 + 11 * es} ${-20 - 10 * es} l 8 -4`} {...OUT} strokeWidth={3} />
          </g>
        )}
      </g>
    </g>
  );
};

/** A red dachshund, facing left. (x, y) is the ground under its middle. */
export const Dachshund: React.FC<{ x: number; y: number; s?: number; phase?: number; amp?: number; wag?: number; blink?: number; flip?: boolean }> = ({
  x, y, s = 1, phase = 0, amp = 0, wag = 0, blink = 0, flip = false,
}) => {
  const body = "#b5562a", dark = "#8e3f1c";
  const lh = 34, bodyTop = -lh - 62;
  const legX = [-90, 80];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={12} fill="#000" opacity={0.13} />
      {legX.map((lx, i) => (
        <rect key={`f${i}`} x={lx + 10 - 11} y={-lh - 8} width={22} height={lh + 8} rx={9} fill={dark} {...OUT} strokeWidth={4}
          transform={`rotate(${amp * Math.sin(phase + i * Math.PI + 1)} ${lx + 10} ${-lh - 8})`} />
      ))}
      <path d={`M 120 ${bodyTop + 20} C 160 ${bodyTop - 10} 170 ${bodyTop - 30} 175 ${bodyTop - 50}`} fill="none" {...OUT} strokeWidth={14}
        transform={`rotate(${wag} 120 ${bodyTop + 20})`} />
      <path d={`M 120 ${bodyTop + 20} C 160 ${bodyTop - 10} 170 ${bodyTop - 30} 175 ${bodyTop - 50}`} fill="none" stroke={body} strokeWidth={7} strokeLinecap="round"
        transform={`rotate(${wag} 120 ${bodyTop + 20})`} />
      <rect x={-135} y={bodyTop} width={270} height={72} rx={36} fill={body} {...OUT} />
      {legX.map((lx, i) => (
        <rect key={`n${i}`} x={lx - 11} y={-lh - 8} width={22} height={lh + 8} rx={9} fill={body} {...OUT} strokeWidth={4}
          transform={`rotate(${amp * Math.sin(phase + i * Math.PI)} ${lx} ${-lh - 8})`} />
      ))}
      <g transform={`translate(-130 ${bodyTop + 10})`}>
        <path d="M 30 0 C 20 -40, -20 -50, -40 -30 C -60 -20, -90 -14, -100 0 C -104 12, -92 20, -70 18 C -40 18, -10 30, 20 26 C 40 20, 40 10, 30 0 Z" fill={body} {...OUT} />
        <circle cx={-100} cy={4} r={9} fill="#2a1710" />
        {blink > 0.5 ? <path d="M -40 -22 q 8 6 16 0" fill="none" {...OUT} strokeWidth={4} /> : <circle cx={-32} cy={-20} r={7} fill="#2a1710" />}
        <path d="M 0 -30 C 30 -36, 40 -10, 30 30 C 24 44, 6 40, 4 26 C 2 6, -6 -16, 0 -30 Z" fill={dark} {...OUT} />
      </g>
    </g>
  );
};

/** Stork carrying a (long, sagging) bundle. */
export const Stork: React.FC<{ x: number; y: number; s?: number; flap: number; bundle?: boolean; sag?: number }> = ({ x, y, s = 1, flap, bundle = true, sag = 1 }) => {
  const w = Math.sin(flap) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -60 10 L -150 40 M -60 14 L -150 50" stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
      <path d={`M -10 -10 C -40 ${-70 - w}, -140 ${-90 - w * 2}, -180 ${-60 - w * 2.4} C -120 ${-40 - w}, -60 -10, -10 10 Z`} fill="#fff" {...OUT} />
      <path d={`M -150 ${-70 - w * 2.2} L -180 ${-60 - w * 2.4} L -140 ${-50 - w * 1.8} Z`} fill="#222" />
      <ellipse cx={0} cy={0} rx={80} ry={36} fill="#fff" {...OUT} />
      <path d="M 60 -10 C 90 -30, 80 -80, 110 -90" fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
      <path d="M 60 -10 C 90 -30, 80 -80, 110 -90" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
      <circle cx={114} cy={-94} r={22} fill="#fff" {...OUT} />
      <circle cx={120} cy={-100} r={4} fill="#222" />
      <path d="M 130 -98 L 210 -84 L 132 -84 Z" fill={C.orange} {...OUT} strokeWidth={4} />
      <path d={`M ${-40 + w * 0.3} -20 C -60 ${-60 + w}, -110 ${-60 + w}, -120 ${-30 + w} C -90 -20, -60 -10, -40 -20 Z`} fill="#f3f3f3" {...OUT} strokeWidth={4} />
      {bundle && (
        <g transform="translate(0 44)">
          <path d="M 196 -128 L 196 -40" stroke={C.ink} strokeWidth={4} />
          <path d={`M 40 -40 Q 196 ${-40 + 0} 350 -40 Q 350 ${10 + 40 * sag} 196 ${20 + 60 * sag} Q 40 ${10 + 40 * sag} 40 -40 Z`} fill="#bfe3ff" {...OUT} />
          <path d="M 180 -50 L 196 -36 L 212 -50" fill="#bfe3ff" {...OUT} strokeWidth={4} />
          {[90, 150, 240, 300].map((dx, i) => <circle key={i} cx={dx} cy={-10 + 30 * sag * Math.sin(((dx - 40) / 310) * Math.PI)} r={6} fill="#fff" opacity={0.8} />)}
        </g>
      )}
    </g>
  );
};

export const Snail: React.FC<{ x: number; y: number; s?: number; t?: number; trophy?: boolean; helmet?: boolean }> = ({ x, y, s = 1, t = 0, trophy = false, helmet = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -60 0 L 40 0 C 60 0, 66 -20, 58 -34 L 70 -60 M 50 -34 L 54 -64`} fill="none" {...OUT} />
    <path d="M -60 0 C -60 -14, 30 -14, 40 -20 C 56 -30, 66 -14, 56 0 Z" fill="#c9e7a8" {...OUT} />
    <circle cx={70} cy={-62} r={6} fill="#2a1710" />
    <circle cx={54} cy={-66} r={6} fill="#2a1710" />
    <circle cx={-14} cy={-40} r={40} fill={C.yellow} {...OUT} />
    <path d="M -14 -40 m 0 -6 a 6 6 0 1 1 -6 6 a 12 12 0 1 1 12 12 a 20 20 0 1 1 -20 -20 a 28 28 0 1 1 28 28" fill="none" stroke={C.orange} strokeWidth={5} />
    {helmet && <path d="M 40 -40 C 44 -70, 80 -76, 86 -44 Z" fill={C.red} {...OUT} strokeWidth={4} />}
    {trophy && (
      <g transform="translate(10 -96)">
        <path d="M -20 -30 L 20 -30 L 14 0 L -14 0 Z" fill={C.yellow} {...OUT} strokeWidth={4} />
        <rect x={-6} y={0} width={12} height={10} fill={C.yellow} {...OUT} strokeWidth={3} />
        <rect x={-14} y={10} width={28} height={8} fill={C.woodD} />
      </g>
    )}
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.95}>
    <ellipse cx={0} cy={0} rx={110} ry={42} />
    <circle cx={-46} cy={-20} r={44} />
    <circle cx={20} cy={-40} r={58} />
    <circle cx={70} cy={-14} r={40} />
  </g>
);

export const Sparkle: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number }> = ({ x, y, s, color = C.yellow, rot = 0 }) =>
  s <= 0 ? null : (
    <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M 0 -30 C 4 -6, 6 -4, 30 0 C 6 4, 4 6, 0 30 C -4 6, -6 4, -30 0 C -6 -4, -4 -6, 0 -30 Z" fill={color} stroke={C.ink} strokeWidth={3} />
  );

export const Heart: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.pink }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C -60 -10, -70 -60, -35 -75 C -15 -83, -2 -70, 0 -55 C 2 -70, 15 -83, 35 -75 C 70 -60, 60 -10, 0 30 Z" fill={color} stroke={C.ink} strokeWidth={5} />
);

/** Farmer's legs from the top of the frame down (for "knee high"). */
export const FarmerLegs: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, 50].map((dx, i) => (
      <g key={i}>
        <rect x={dx - 34} y={-700} width={68} height={560} fill="#4f7fbf" {...OUT} />
        <path d={`M ${dx - 40} -150 L ${dx + 40} -150 L ${dx + 44} -20 C ${dx + 80} -20, ${dx + 90} 0, ${dx + 80} 0 L ${dx - 44} 0 Z`} fill="#3f6b3a" {...OUT} />
      </g>
    ))}
    <circle cx={-50} cy={-300} r={10} fill="#3c66a3" />
  </g>
);

export const blinkAt = (f: number, list: number[]) => {
  for (const t of list) {
    const d = f - t;
    if (d >= 0 && d < 6) return [0.5, 1, 1, 0.6, 0.2, 0][d];
  }
  return 0;
};
export { clamp01 };
