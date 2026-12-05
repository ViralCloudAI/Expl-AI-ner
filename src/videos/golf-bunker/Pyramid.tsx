import { interpolate } from "remotion";
import { C, FONT, ramp, pop } from "./lib";

export const TIERS = [
  { label: "30 HCP", color: C.red },
  { label: "20 HCP", color: C.orange },
  { label: "10 HCP", color: C.yellow },
  { label: "SCRATCH", color: C.green },
  { label: "TOUR PRO", color: C.blue },
  { label: "", color: C.purple },
];
const APEX = 120, BASE = 760, HALF = 330, CX = 540, GAP = 7;
const TH = (BASE - APEX) / TIERS.length;
const half = (y: number) => (HALF * (y - APEX)) / (BASE - APEX);

/** Lit-up times per tier: frame at which tier i turns on (1e9 = off). */
export const Pyramid: React.FC<{ f: number; show: number; hide: number; litAt: number[] }> = ({ f, show, hide, litAt }) => {
  const vis = Math.min(ramp(f, show, 10), 1 - ramp(f, hide, 10));
  if (vis <= 0) return null;
  const rise = interpolate(vis, [0, 1], [40, 0]);
  return (
    <g opacity={vis} transform={`translate(0 ${rise})`}>
      <rect x={0} y={0} width={1080} height={960} fill="#000" opacity={0.62} />
      {TIERS.map((t, i) => {
        const yb = BASE - i * TH, yt = yb - TH + GAP;
        const isTop = i === TIERS.length - 1;
        const pts = isTop
          ? `${CX - half(yb)},${yb} ${CX + half(yb)},${yb} ${CX},${APEX}`
          : `${CX - half(yb)},${yb} ${CX + half(yb)},${yb} ${CX + half(yt)},${yt} ${CX - half(yt)},${yt}`;
        const on = ramp(f, litAt[i], 9);
        const s = pop(f, litAt[i] + 4, 12);
        const glowPulse = interpolate(f - litAt[i], [0, 6, 30], [0, 1.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const w = 2 * half(yb);
        return (
          <g key={i}>
            <polygon points={pts} fill="#24242a" stroke="#3a3a42" strokeWidth={2} />
            {on > 0 && (
              <g style={{ filter: `drop-shadow(0 0 ${14 * glowPulse}px ${t.color}) drop-shadow(0 0 ${30 * glowPulse}px ${t.color}88)` }}>
                <clipPath id={`sweep${i}`}>
                  <rect x={CX - w / 2} y={yt - 60} width={w * on} height={TH + 60} />
                </clipPath>
                <polygon points={pts} fill={t.color} clipPath={`url(#sweep${i})`} />
              </g>
            )}
            {isTop ? (
              <Star cx={CX} cy={yb - TH * 0.42} r={26 * (on > 0 ? 0.6 + 0.4 * s : 0.6)} color={on > 0 ? "#fff" : "#4a4a52"} />
            ) : (
              on > 0 && (
                <text
                  x={CX}
                  y={(yb + yt) / 2 + 13}
                  textAnchor="middle"
                  fontFamily={FONT}
                  fontWeight={900}
                  fontSize={38}
                  fill="#fff"
                  style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${s})` }}
                >
                  {t.label}
                </text>
              )
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Star: React.FC<{ cx: number; cy: number; r: number; color: string }> = ({ cx, cy, r, color }) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    p.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return <polygon points={p.join(" ")} fill={color} />;
};
