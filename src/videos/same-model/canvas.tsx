import React from "react";
import { C, UI, MONO, DISPLAY, ramp, lerp, back, rnd } from "./lib";

/** Infinite canvas background: dot grid that pans with the camera, soft vignette, optional tint. */
export const Canvas: React.FC<{ f: number; pan?: { x: number; y: number; s: number }; tint?: string }> = ({ f, pan = { x: 0, y: 0, s: 1 }, tint = C.bg2 }) => {
  const g = 36 * pan.s;
  const ox = (((-pan.x * pan.s) % g) + g) % g;
  const oy = (((-pan.y * pan.s + f * 0.3) % g) + g) % g;
  return (
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${tint} 0%, ${C.bg} 80%)` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${C.dot} ${Math.max(1, 1.6 * pan.s)}px, transparent ${Math.max(1.2, 1.9 * pan.s)}px)`,
          backgroundSize: `${g}px ${g}px`,
          backgroundPosition: `${ox}px ${oy}px`,
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </div>
  );
};

export type Sock = { name: string; type: keyof typeof SOCK };
export const SOCK = {
  MODEL: C.model,
  CLIP: C.clip,
  VAE: C.vae,
  CONDITIONING: C.cond,
  LATENT: C.latent,
  IMAGE: C.image,
  CONTROL_NET: C.control,
};

/** A node in the editor: title bar, typed input/output sockets, widgets, optional body. Positions in world px. */
export const Node: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  ins?: Sock[];
  outs?: Sock[];
  widgets?: [string, React.ReactNode][];
  body?: React.ReactNode;
  bodyH?: number;
  active?: number; // 0..1 highlight
  show?: number; // 0..1 appear
  accent?: string;
  badge?: React.ReactNode;
}> = ({ x, y, w, title, ins = [], outs = [], widgets = [], body, bodyH = 0, active = 0, show = 1, accent = C.cond, badge }) => {
  if (show <= 0) return null;
  const rows = Math.max(ins.length, outs.length);
  const h = 44 + rows * 30 + 8 + widgets.length * 38 + (body ? bodyH + 12 : 0) + 10;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 12,
        background: active > 0 ? `linear-gradient(${C.nodeHi}, ${C.node})` : C.node,
        border: `2px solid ${active > 0.01 ? accent : C.edge}`,
        boxShadow: `0 10px 30px rgba(0,0,0,.45)${active > 0.01 ? `, 0 0 ${28 * active}px ${accent}88` : ""}`,
        opacity: lerp(0.25, 1, show),
        transform: `scale(${lerp(0.9, 1, show)})`,
        transformOrigin: "left top",
        fontFamily: UI,
      }}
    >
      <div style={{ height: 40, borderRadius: "10px 10px 0 0", background: C.head, display: "flex", alignItems: "center", padding: "0 14px", gap: 10 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: active > 0.01 ? accent : C.faint }} />
        <span style={{ fontSize: 22, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>{title}</span>
        {badge && <span style={{ marginLeft: "auto" }}>{badge}</span>}
      </div>
      <div style={{ position: "relative", height: rows * 30 + 8 }}>
        {ins.map((s, i) => (
          <div key={s.name} style={{ position: "absolute", left: 0, top: 8 + i * 30, display: "flex", alignItems: "center", gap: 10, fontSize: 19, color: C.dim }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: SOCK[s.type], marginLeft: -8, boxShadow: `0 0 0 3px ${C.node}` }} />
            {s.name}
          </div>
        ))}
        {outs.map((s, i) => (
          <div key={s.name} style={{ position: "absolute", right: 0, top: 8 + i * 30, display: "flex", alignItems: "center", gap: 10, fontSize: 19, color: C.dim }}>
            {s.type}
            <span style={{ width: 14, height: 14, borderRadius: 7, background: SOCK[s.type], marginRight: -8, boxShadow: `0 0 0 3px ${C.node}` }} />
          </div>
        ))}
      </div>
      {widgets.map(([k, v], i) => (
        <div
          key={i}
          style={{
            margin: "0 12px 8px",
            height: 30,
            borderRadius: 15,
            background: "#191b20",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            fontSize: 18,
            color: C.dim,
            fontFamily: UI,
          }}
        >
          <span>{k}</span>
          <span style={{ color: C.text, fontFamily: MONO }}>{v}</span>
        </div>
      ))}
      {body && <div style={{ margin: "4px 12px 0", height: bodyH, borderRadius: 8, overflow: "hidden", position: "relative", background: "#111317" }}>{body}</div>}
    </div>
  );
};

/** Socket positions for wiring: output i of a node at (x,y,w), input i. */
export const outP = (x: number, y: number, w: number, i: number) => ({ x: x + w, y: y + 40 + 8 + i * 30 + 13 });
export const inP = (x: number, y: number, i: number) => ({ x, y: y + 40 + 8 + i * 30 + 13 });

/** A bezier wire with a draw-on (t) and travelling data pulses (when live). World coords; render inside the world layer. */
export const Wire: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; color: string; t?: number; live?: number; f: number; width?: number }> = ({
  a,
  b,
  color,
  t = 1,
  live = 0,
  f,
  width = 4,
}) => {
  if (t <= 0) return null;
  const dx = Math.max(80, Math.abs(b.x - a.x) * 0.5);
  const d = `M${a.x} ${a.y} C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`;
  const len = Math.hypot(b.x - a.x, b.y - a.y) * 1.3 + 100;
  const pts = [0, 0.33, 0.66].map((o) => (f / 40 + o) % 1);
  const bez = (u: number) => {
    const p0 = a, p1 = { x: a.x + dx, y: a.y }, p2 = { x: b.x - dx, y: b.y }, p3 = b;
    const m = 1 - u;
    return {
      x: m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * p3.x,
      y: m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * p3.y,
    };
  };
  return (
    <g>
      <path d={d} stroke="#000" strokeOpacity={0.5} strokeWidth={width + 4} fill="none" strokeDasharray={`${len * t} ${len}`} />
      <path d={d} stroke={color} strokeWidth={width} fill="none" strokeDasharray={`${len * t} ${len}`} strokeOpacity={0.55 + 0.45 * live} strokeLinecap="round" />
      {live > 0 &&
        t >= 1 &&
        pts.map((u, i) => {
          const p = bez(u);
          return <circle key={i} cx={p.x} cy={p.y} r={width * 1.4} fill="#fff" opacity={live * 0.9} />;
        })}
    </g>
  );
};

/** Mouse cursor (arrow) with click ripple at frames in `clicks`. */
export const Cursor: React.FC<{ x: number; y: number; f: number; clicks?: number[]; show?: number }> = ({ x, y, f, clicks = [], show = 1 }) => {
  const c = clicks.find((k) => f >= k && f < k + 12);
  const press = c !== undefined && f - c < 4 ? 0.85 : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: show, pointerEvents: "none" }}>
      {c !== undefined && (
        <div style={{ position: "absolute", left: -30 * ramp(f, c, 12), top: -30 * ramp(f, c, 12), width: 60 * ramp(f, c, 12), height: 60 * ramp(f, c, 12), borderRadius: "50%",
          border: "3px solid #fff", opacity: 1 - ramp(f, c, 12) }} />
      )}
      <svg width={44} height={54} viewBox="0 0 22 27" style={{ transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 3px 4px rgba(0,0,0,.6))" }}>
        <path d="M1 1 L1 21 L6 16 L9.5 24 L13 22.5 L9.5 15 L16 15 Z" fill="#fff" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Rubber stamp text that slams in. */
export const Stamp: React.FC<{ f: number; at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ f, at, text, color = C.red, x, y, rot = -12, size = 120 }) => {
  if (f < at) return null;
  const k = back(f, at, 8, 2.4);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.2, 1, k)})`, opacity: Math.min(1, (f - at) / 3),
      border: `8px solid ${color}`, borderRadius: 14, padding: "6px 26px", fontFamily: DISPLAY, fontWeight: 800, fontSize: size, color, letterSpacing: 4,
      background: "rgba(0,0,0,.25)", whiteSpace: "nowrap", mixBlendMode: "screen" }}>
      {text}
    </div>
  );
};

/** Small mono label chip. */
export const Chip: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.cond, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, border: `2px solid ${color}`, color, fontFamily: MONO, fontSize: 20,
    fontWeight: 600, background: "rgba(14,15,18,.8)", letterSpacing: 1, ...style }}>
    {children}
  </div>
);

export const Lock: React.FC<{ size?: number; color?: string; t?: number }> = ({ size = 28, color = C.cond, t = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M12 18 V12 a8 8 0 0 1 16 0 V18" stroke={color} strokeWidth={4} fill="none" transform={`translate(0 ${-7 * (1 - t)})`} />
    <rect x={7} y={18} width={26} height={19} rx={4} fill={color} />
  </svg>
);

/** Deterministic flicker / noise helper for slop gloss. */
export const sparkle = (f: number, i: number) => 0.5 + 0.5 * Math.sin(f * 0.25 + rnd(i) * 6.28);
