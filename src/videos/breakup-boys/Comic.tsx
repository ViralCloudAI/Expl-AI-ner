import { interpolate } from "remotion";
import { C, TITLE, pop, twos } from "./lib";

/** SVG defs: line boil (reseeded on twos), halftone dots, hard comic shadow. */
export const ComicDefs: React.FC<{ f: number }> = ({ f }) => {
  const seed = Math.floor(twos(f) / 2) % 6;
  return (
    <defs>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} />
        <feDisplacementMap in="SourceGraphic" scale={5} />
      </filter>
      <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx={10} dy={10} stdDeviation={0} floodColor={C.ink} floodOpacity={1} />
      </filter>
      <pattern id="dots" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx={11} cy={11} r={4.2} fill="#000" opacity={0.13} />
      </pattern>
      <pattern id="dotsBig" width={30} height={30} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx={15} cy={15} r={7} fill="#fff" opacity={0.25} />
      </pattern>
    </defs>
  );
};

/** Background: colour per step, rotating sunburst, halftone. */
export const Backdrop: React.FC<{ f: number; color: string; color2: string }> = ({ f, color, color2 }) => {
  const rot = twos(f) * 0.12;
  const rays = 18;
  return (
    <g>
      <rect width={1080} height={1920} fill={color} />
      <g transform={`rotate(${rot} 540 700)`}>
        {Array.from({ length: rays }).map((_, i) => {
          const a0 = (i / rays) * Math.PI * 2, a1 = ((i + 0.5) / rays) * Math.PI * 2, R = 2000;
          return <polygon key={i} points={`540,700 ${540 + R * Math.cos(a0)},${700 + R * Math.sin(a0)} ${540 + R * Math.cos(a1)},${700 + R * Math.sin(a1)}`} fill={color2} />;
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#dots)" />
    </g>
  );
};

export const burstPoints = (cx: number, cy: number, r: number, n = 14, inner = 0.72, jitter = 0) => {
  const p: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r * (1 + ((i * 37) % 7) * 0.02 * jitter) : r * inner;
    p.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return p.join(" ");
};

/** Big comic text with ink outline and a hard shadow. */
export const Ink: React.FC<{ x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: "start" | "middle" | "end"; rotate?: number; scale?: number; stroke?: number; font?: string }> = ({ x, y, size, fill = "#fff", children, anchor = "middle", rotate = 0, scale = 1, stroke, font = TITLE }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <text x={8} y={8} textAnchor={anchor} fontFamily={font} fontSize={size} fill={C.ink} stroke={C.ink} strokeWidth={stroke ?? size * 0.16} strokeLinejoin="round" letterSpacing={2}>{children}</text>
    <text textAnchor={anchor} fontFamily={font} fontSize={size} fill={fill} stroke={C.ink} strokeWidth={stroke ?? size * 0.16} strokeLinejoin="round" paintOrder="stroke" letterSpacing={2}>{children}</text>
  </g>
);

/** Rubber stamp that slams in. */
export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; size?: number; rotate?: number }> = ({ f, at, x, y, text, color = C.red, size = 80, rotate = -12 }) => {
  if (f < at) return null;
  const s = interpolate(f - at, [0, 4, 7], [2.4, 0.92, 1], { extrapolateRight: "clamp" });
  const o = interpolate(f - at, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const w = text.length * size * 0.52 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.25} rx={14} fill="none" stroke={color} strokeWidth={10} />
      <text y={size * 0.3} textAnchor="middle" fontFamily={TITLE} fontSize={size} fill={color} letterSpacing={3}>{text}</text>
    </g>
  );
};

/** STEP n starburst. */
export const StepBurst: React.FC<{ f: number; at: number; n: number; color: string }> = ({ f, at, n, color }) => {
  const d = f - at;
  if (d < 0 || d > 24) return null;
  const s = interpolate(d, [0, 4, 7, 18, 24], [0.2, 1.25, 1, 1, 0], { extrapolateRight: "clamp" });
  const r = interpolate(d, [0, 9], [-30, -8], { extrapolateRight: "clamp" });
  return (
    <g transform={`translate(540 700) rotate(${r}) scale(${s})`}>
      <polygon points={burstPoints(0, 0, 330, 16, 0.74)} fill={color} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" filter="url(#shadow)" />
      <Ink x={0} y={-10} size={110} fill="#fff">STEP</Ink>
      <Ink x={0} y={130} size={190} fill={C.yellow}>{n}</Ink>
    </g>
  );
};

/** Pop-in helper for any group. */
export const Pop: React.FC<{ f: number; at: number; x: number; y: number; d?: number; children: React.ReactNode; rotate?: number }> = ({ f, at, x, y, d = 10, children, rotate = 0 }) => {
  const s = pop(f, at, d);
  if (s <= 0) return null;
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>{children}</g>;
};

/** Ink-outlined rounded panel with hard shadow. */
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; r?: number }> = ({ x, y, w, h, fill = C.paper, r = 24 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
);
