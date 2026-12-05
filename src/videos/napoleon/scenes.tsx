/* Set pieces and screen overlays for "Napoleon": the village under Ararat, the soil cut-away, labels, title, CTA. */
import { interpolate, Easing } from "remotion";
import { C, TITLE, FAT, TYPE, MARKER, S, E, W, ramp, win, pop, lerp, clamp01, on, rnd, torn, twos } from "./lib";

export const GY = 1280; // grass line
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SH = "drop-shadow(5px 7px 0 rgba(40,25,15,.28))";

export const World: React.FC<{ f: number; wind: number }> = ({ f, wind }) => {
  const sway = Math.sin(twos(f) / 6) * (2 + wind * 10);
  return (
    <g>
      <rect x={-1000} y={-600} width={3080} height={2200} fill={C.sky} />
      <circle cx={170} cy={300} r={80} fill="#f7d77a" stroke={C.ink} strokeWidth={5} />
      {/* clouds */}
      {[0, 1, 2].map((i) => {
        const x = ((i * 430 + twos(f) * (0.5 + wind * 6)) % 1700) - 300;
        return <path key={i} d={torn([[x, 210 + i * 70], [x + 90, 170 + i * 70], [x + 200, 185 + i * 70], [x + 260, 230 + i * 70], [x + 10, 250 + i * 70]], 4, 6, 20 + i)} fill="#fbfaf2" opacity={0.95} />;
      })}
      {/* Little Ararat and Mount Ararat (Masis) */}
      <g style={{ filter: SH }}>
        <path d={torn([[-120, 800], [230, 500], [520, 800]], 8, 7, 31)} fill={C.mount2} stroke={C.ink} strokeWidth={4} />
        <path d={torn([[150, 573], [230, 500], [310, 573], [270, 590], [230, 565], [190, 592]], 3, 4, 32)} fill={C.snow} stroke={C.ink} strokeWidth={3} />
        <path d={torn([[160, 820], [520, 420], [640, 330], [760, 400], [1180, 820]], 8, 8, 33)} fill={C.mount} stroke={C.ink} strokeWidth={4} />
        <path d={torn([[430, 520], [520, 420], [640, 330], [760, 400], [860, 520], [800, 545], [740, 500], [690, 560], [620, 505], [560, 560], [500, 520]], 2, 5, 34)} fill={C.snow} stroke={C.ink} strokeWidth={3} />
      </g>
      {/* hills */}
      <path d={torn([[-200, 900], [100, 790], [420, 840], [700, 780], [1000, 830], [1300, 790], [1300, 1200], [-200, 1200]], 6, 6, 40)} fill={C.hill} stroke={C.ink} strokeWidth={4} style={{ filter: SH }} />
      {/* village: stone houses + apricot trees */}
      {[[-40, 850, 1], [110, 870, 0.8], [830, 840, 0.9], [970, 860, 1.05]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: SH }}>
          <path d={torn([[0, 0], [120, 0], [120, 80], [0, 80]], 3, 3, 50 + i)} fill={C.stone} stroke={C.ink} strokeWidth={4} />
          <path d={torn([[-14, 4], [60, -50], [134, 4]], 3, 3, 60 + i)} fill={C.roof} stroke={C.ink} strokeWidth={4} />
          <rect x={46} y={34} width={28} height={46} fill="#6e4a2c" stroke={C.ink} strokeWidth={3} />
          <rect x={14} y={20} width={22} height={20} fill="#f3e2a0" stroke={C.ink} strokeWidth={3} />
        </g>
      ))}
      {[[300, 900], [700, 880], [1060, 960]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${sway * 0.4})`}>
          <rect x={-8} y={-10} width={16} height={70} fill="#6e4a2c" stroke={C.ink} strokeWidth={3} />
          <path d={torn([[-70, -20], [-40, -90], [30, -100], [75, -40], [50, 0], [-50, 4]], 3, 6, 70 + i)} fill="#6f9e43" stroke={C.ink} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={-40 + rnd(k + i * 5) * 90} cy={-70 + rnd(k + 9 + i) * 60} r={8} fill={C.apricot} stroke={C.ink} strokeWidth={2} />)}
        </g>
      ))}
      {/* back field + fence */}
      <rect x={-1000} y={1080} width={3080} height={400} fill={C.hill2} />
      <g style={{ filter: SH }}>
        {[1060, 1110].map((y) => <path key={y} d={torn([[-1000, y], [2080, y], [2080, y + 18], [-1000, y + 18]], 30, 2, y)} fill="#a27548" stroke={C.ink} strokeWidth={3} />)}
        {Array.from({ length: 16 }).map((_, i) => <path key={i} d={torn([[-300 + i * 120, 1035], [-278 + i * 120, 1035], [-276 + i * 120, 1160], [-302 + i * 120, 1160]], 3, 2, 80 + i)} fill="#7d5636" stroke={C.ink} strokeWidth={3} />)}
      </g>
    </g>
  );
};

/** Soil cut-away below the grass line, with Napoleon's ditch (and the others, revealed late). */
export const Soil: React.FC<{ f: number; more: number }> = ({ f, more }) => (
  <g>
    <path d={torn([[-1000, GY - 6], [2080, GY - 6], [2080, 2600], [-1000, 2600]], 40, 5, 90)} fill={C.soil} stroke={C.ink} strokeWidth={5} />
    {Array.from({ length: 26 }).map((_, i) => (
      <ellipse key={i} cx={-300 + rnd(i) * 1700} cy={GY + 60 + rnd(i + 40) * 700} rx={14 + rnd(i + 3) * 20} ry={9 + rnd(i + 5) * 10} fill={C.stone} opacity={0.8} stroke={C.ink} strokeWidth={2} />
    ))}
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${-200 + rnd(i + 70) * 1500} ${GY + 4} q 10 40 -6 80 q -10 30 6 60`} stroke="#c9a16e" strokeWidth={4} fill="none" />
    ))}
    {/* Napoleon's ditch */}
    <path d={torn([[412, GY - 4], [958, GY - 4], [944, GY + 215], [426, GY + 215]], 7, 6, 91)} fill={C.ditch} stroke={C.ink} strokeWidth={5} />
    {/* the other ditches: seven years of digging */}
    {more > 0 &&
      ([[-70, 190, 200, "ditch #2"], [150, 220, 170, "ditch #3"], [990, 170, 230, "spare"]] as [number, number, number, string][]).map(([x, w, d, label], i) => (
        <g key={i} opacity={clamp01(more * 3 - i)}>
          <path d={torn([[x, GY - 4], [x + w, GY - 4], [x + w - 10, GY + d], [x + 10, GY + d]], 5, 5, 92 + i)} fill={C.ditch} stroke={C.ink} strokeWidth={5} />
          <text x={x + w / 2} y={GY + d / 2 + 16} textAnchor="middle" fontFamily={MARKER} fontSize={44} fill="#e9d6b0" transform={`rotate(-4 ${x + w / 2} ${GY + d / 2})`}>{label}</text>
        </g>
      ))}
  </g>
);

/** The field in front: green paper with tall tufts. It hides Napoleon's hooves until the wind takes it. */
export const FieldCover: React.FC<{ f: number; wind: number; blow: number }> = ({ f, wind, blow }) => {
  if (blow >= 1) return null;
  const sway = Math.sin(twos(f) / 3) * (3 + wind * 16);
  const tufts = Array.from({ length: 46 }).map((_, i) => -300 + i * 38);
  return (
    <g transform={`translate(${blow * 1800} ${blow * 140}) rotate(${blow * 12} 540 ${GY})`} style={{ filter: SH }}>
      <path d={torn([[-1000, GY - 10], [2080, GY - 10], [2080, 2600], [-1000, 2600]], 40, 5, 95)} fill={C.grass} stroke={C.ink} strokeWidth={5} />
      {tufts.map((x, i) => (
        <path key={i} transform={`rotate(${sway + (rnd(i) - 0.5) * 8} ${x} ${GY})`}
          d={`M ${x - 22} ${GY + 4} L ${x - 15} ${GY - 30 - rnd(i) * 14} L ${x - 4} ${GY - 4} L ${x + 3} ${GY - 42 - rnd(i + 3) * 14} L ${x + 11} ${GY - 3} L ${x + 20} ${GY - 28 - rnd(i + 5) * 12} L ${x + 28} ${GY + 4} Z`}
          fill={i % 3 ? C.grass : C.grassD} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M ${-200 + rnd(i + 11) * 1500} ${GY + 80 + rnd(i + 13) * 600} l -8 -24 m 8 24 l 0 -30 m 0 30 l 8 -24`} stroke={C.grassD} strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};

/* ---------------- screen overlays ---------------- */
export const TapeLabel: React.FC<{ x: number; y: number; text: string; s: number; rot?: number; size?: number; bg?: string; color?: string }> = ({
  x, y, text, s, rot = -3, size = 54, bg = C.paper, color = C.ink,
}) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.62 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} style={{ filter: SH }}>
      <path d={torn([[-w / 2, -size * 0.85], [w / 2, -size * 0.85], [w / 2, size * 0.6], [-w / 2, size * 0.6]], 6, 3, text.length)} fill={bg} stroke={C.ink} strokeWidth={4} />
      <rect x={-w / 2 - 20} y={-size * 0.95} width={70} height={30} fill="#f3e3a8" opacity={0.85} transform={`rotate(-20 ${-w / 2} ${-size})`} />
      <text x={0} y={size * 0.12} textAnchor="middle" fontFamily={TYPE} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};

export const MarkerText: React.FC<{ x: number; y: number; text: string; s: number; size?: number; rot?: number; color?: string }> = ({ x, y, text, s, size = 90, rot = -4, color = C.marker }) =>
  s <= 0 ? null : (
    <text x={0} y={0} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} textAnchor="middle" fontFamily={MARKER} fontSize={size} fill={color}
      stroke="#fff" strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round">{text}</text>
  );

/** Ransom-note letters: each on its own scrap of paper, mixed fonts. */
export const Ransom: React.FC<{ f: number; at: number; x: number; y: number; text: string; size?: number; step?: number }> = ({ f, at, x, y, text, size = 110, step = 1 }) => {
  const fonts = [TITLE, FAT, TYPE, MARKER];
  const bgs = [C.paper, "#fff", C.kraft, "#f6d36b", "#1f1f1f", "#e8f0f8"];
  const chars = text.split("");
  const cw = size * 0.72;
  const x0 = x - (chars.length * cw) / 2 + cw / 2;
  return (
    <g>
      {chars.map((ch, i) => {
        const t = at + i * step;
        if (f < t || ch === " ") return null;
        const bg = bgs[(i * 7) % bgs.length];
        const dark = bg === "#1f1f1f";
        const rot = (rnd(i + 3) - 0.5) * 16;
        const sc = pop(f, t, 6);
        return (
          <g key={i} transform={`translate(${x0 + i * cw} ${y + (rnd(i) - 0.5) * 16}) rotate(${rot}) scale(${sc})`} style={{ filter: SH }}>
            <path d={torn([[-cw * 0.48, -size * 0.62], [cw * 0.48, -size * 0.62], [cw * 0.48, size * 0.42], [-cw * 0.48, size * 0.42]], 2, 3, i + 300)} fill={bg} stroke={C.ink} strokeWidth={2} />
            <text x={0} y={size * 0.25} textAnchor="middle" fontFamily={fonts[(i * 5) % fonts.length]} fontSize={size * 0.78} fill={dark ? "#fff" : i % 4 === 1 ? C.red : C.ink}>{ch}</text>
          </g>
        );
      })}
    </g>
  );
};

export const Ruler: React.FC<{ x: number; y0: number; y1: number; s: number }> = ({ x, y0, y1, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y1}) scale(1 ${s}) translate(${-x} ${-y1})`} style={{ filter: SH }}>
      <rect x={x - 26} y={y0} width={52} height={y1 - y0} fill="#f3d34a" stroke={C.ink} strokeWidth={4} />
      {Array.from({ length: Math.floor((y1 - y0) / 10) }).map((_, i) => <path key={i} d={`M ${x - 26} ${y1 - i * 10} l ${i % 5 ? 12 : 24} 0`} stroke={C.ink} strokeWidth={3} />)}
    </g>
  );

export const Rosette: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(twos(f) / 8) * 4})`} style={{ filter: SH }}>
      <path d="M -50 60 L -80 220 L -40 190 L -20 230 L 0 70 Z M 50 60 L 80 220 L 40 190 L 20 230 L 0 70 Z" fill={C.red} stroke={C.ink} strokeWidth={5} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} transform={`rotate(${i * 25.7})`} d="M 0 0 L -22 -120 L 22 -120 Z" fill={i % 2 ? C.gold : "#f4cf6a"} stroke={C.ink} strokeWidth={3} />)}
      <circle r={96} fill={C.paper} stroke={C.ink} strokeWidth={5} />
      <text y={-28} textAnchor="middle" fontFamily={TITLE} fontSize={30} fill={C.ink}>WORLD'S</text>
      <text y={14} textAnchor="middle" fontFamily={TITLE} fontSize={34} fill={C.red}>SHORTEST</text>
      <text y={54} textAnchor="middle" fontFamily={TITLE} fontSize={30} fill={C.ink}>HORSE</text>
    </g>
  );

/** Napoleon's bicorne hat, in horse-image pixels (drawn inside the horse layer). */
export const Bicorne: React.FC = () => (
  <g>
    <path d="M 1010 120 Q 1160 -40 1330 110 Q 1250 70 1170 72 Q 1090 74 1010 120 Z" fill="#1b1b22" stroke="#000" strokeWidth={8} />
    <path d="M 1010 120 Q 1170 40 1330 110" fill="none" stroke={C.gold} strokeWidth={10} />
    <circle cx={1170} cy={62} r={20} fill={C.red} stroke="#000" strokeWidth={5} />
    <circle cx={1170} cy={62} r={9} fill="#fff" />
  </g>
);

export { cl, interpolate, Easing, S, E, W, ramp, win, lerp, on };
