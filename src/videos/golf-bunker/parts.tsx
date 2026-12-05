import { interpolate } from "remotion";
import { C, FONT, lerp, clamp01, pop } from "./lib";

/** Side-view cross-section of a greenside bunker. color: 0 = grey wireframe, 1 = full colour. */
export const GROUND = "M0 540 L180 540 C 250 540, 285 660, 400 690 L 640 690 C 720 690, 765 640, 790 560 L 805 470 L 1080 470";
export const BALL_REST = { x: 520, y: 677, r: 13 };
export const FLAG = { x: 975, y: 470 };

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(",")})`;
};

export const Bunker: React.FC<{ color: number; opacity?: number }> = ({ color, opacity = 1 }) => {
  const sand = mix("#1c1c21", C.sand, color);
  const soil = mix("#141417", "#2a2219", color);
  const grass = mix(C.wire, C.grass, color);
  return (
    <g opacity={opacity}>
      <path d={`${GROUND} L1080 860 L0 860 Z`} fill={soil} />
      <path d="M180 540 C 250 540, 285 660, 400 690 L 640 690 C 720 690, 765 640, 790 560 L 805 470 L 812 520 C 790 640, 740 735, 640 742 L 400 742 C 270 720, 230 600, 180 540 Z" fill={sand} />
      {/* sand grain dots */}
      {color > 0.05 &&
        Array.from({ length: 60 }).map((_, i) => {
          const x = 260 + ((i * 97) % 520);
          const y = 700 + ((i * 53) % 34);
          return <circle key={i} cx={x} cy={y} r={2} fill={C.sandDark} opacity={0.6 * color} />;
        })}
      <path d={GROUND} fill="none" stroke={color < 0.5 ? C.wire : grass} strokeWidth={4} />
      <path d="M0 540 L180 540" stroke={grass} strokeWidth={10} strokeLinecap="round" />
      <path d="M805 470 L1080 470" stroke={grass} strokeWidth={10} strokeLinecap="round" />
      {/* flag */}
      <line x1={FLAG.x} y1={FLAG.y} x2={FLAG.x} y2={FLAG.y - 190} stroke={mix(C.wire, "#e8e8e8", color)} strokeWidth={5} />
      <polygon points={`${FLAG.x},${FLAG.y - 190} ${FLAG.x - 70},${FLAG.y - 165} ${FLAG.x},${FLAG.y - 140}`} fill={mix(C.wire, C.red, color)} />
      <ellipse cx={FLAG.x} cy={FLAG.y + 2} rx={22} ry={5} fill="#000" opacity={0.6} />
    </g>
  );
};

export const Ball: React.FC<{ x: number; y: number; r?: number; opacity?: number }> = ({ x, y, r = 13, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r} fill="#fafafa" style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.5))" }} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#fff" />
  </g>
);

/** A wedge seen from the side: shaft from the hands (pivot) to a head at angle theta (0 = straight down, + = toward target). */
export const SideClub: React.FC<{ px: number; py: number; len: number; theta: number; color?: string; opacity?: number }> = ({ px, py, len, theta, color = "#e8e8e8", opacity = 1 }) => {
  const hx = px + len * Math.sin(theta);
  const hy = py + len * Math.cos(theta);
  const deg = (-theta * 180) / Math.PI;
  return (
    <g opacity={opacity}>
      <line x1={px} y1={py} x2={hx} y2={hy} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <rect x={px - 9} y={py - 6} width={18} height={70} rx={8} fill="#222" transform={`rotate(${deg} ${px} ${py})`} />
      <g transform={`translate(${hx} ${hy}) rotate(${deg})`}>
        <path d="M-6 -16 L 10 -16 L 34 6 Q 30 16 18 16 L -12 16 Q -18 4 -6 -16 Z" fill="#c9ccd2" stroke="#fff" strokeWidth={2} />
      </g>
    </g>
  );
};

/** Head position for SideClub (for trails and contact). */
export const headAt = (px: number, py: number, len: number, theta: number) => ({ x: px + len * Math.sin(theta), y: py + len * Math.cos(theta) });

/** Deterministic sand splash: particles thrown up and toward the target from x0. */
export const Splash: React.FC<{ t: number; x0: number; y0: number; n?: number }> = ({ t, x0, y0, n = 70 }) => {
  if (t <= 0 || t > 1.6) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = ((i * 9301 + 49297) % 233280) / 233280;
        const r2 = ((i * 4271 + 1213) % 1000) / 1000;
        const vx = 120 + r1 * 520;
        const vy = -(260 + r2 * 520);
        const x = x0 + (i % 7) * 10 + vx * t;
        const y = y0 + vy * t + 620 * t * t;
        if (y > y0 + 40) return null;
        return <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill={C.sand} opacity={clamp01(1.4 - t)} />;
      })}
    </g>
  );
};

export const Label: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({ f, at, x, y, text, color = C.text, size = 44, anchor = "middle" }) => {
  const s = pop(f, at, 10);
  if (s <= 0) return null;
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={FONT}
      fontWeight={900}
      fontSize={size}
      fill={color}
      style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${s})`, letterSpacing: 1 }}
    >
      {text}
    </text>
  );
};

export const fade = (f: number, a: number, b: number, d = 8) =>
  Math.min(interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate(f, [b - d, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
