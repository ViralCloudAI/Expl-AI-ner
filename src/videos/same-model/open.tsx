import React from "react";
import { Img, staticFile } from "remotion";
import { C, DIR, DISPLAY, UI, MONO, S, E, W, SCENE, ramp, back, slam, lerp, clamp01, rnd, typed, on } from "./lib";
import { Cursor, Stamp, Chip, Lock } from "./canvas";

/* ------------------------------------------------------------------ beat 0: the same model for everyone */

/** The generic "AI output" every template produces: purple-orange gradient, glowing bust, lens flare, 8K badge.
 * Plain CSS (no SVG defs): many identical SVG gradients flickered under parallel rendering. */
const SlopArt: React.FC<{ f: number; w: number; h: number; i: number }> = ({ f, w, h }) => {
  const k = h / 140;
  const glow = "radial-gradient(ellipse at 50% 35%, #ffe3f5 0%, rgba(255,154,213,.55) 70%, rgba(255,154,213,.15) 100%)";
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: `linear-gradient(135deg, ${C.slopA}, ${C.slopB})` }}>
      <div style={{ position: "absolute", left: w * 0.75 - 14 * k, top: 16 * k, width: (28 + 6 * Math.sin(f * 0.2)) * k, height: (28 + 6 * Math.sin(f * 0.2)) * k, borderRadius: "50%", background: "rgba(255,255,255,.5)" }} />
      <div style={{ position: "absolute", left: w / 2 - 24 * k, top: 33 * k, width: 48 * k, height: 58 * k, borderRadius: "50%", background: glow }} />
      <div style={{ position: "absolute", left: w / 2 - 48 * k, top: 94 * k, width: 96 * k, height: 60 * k, borderRadius: "50% 50% 0 0", background: glow }} />
      <div style={{ position: "absolute", left: 8 * k, top: 8 * k, padding: `${1 * k}px ${6 * k}px`, borderRadius: 4, background: "rgba(0,0,0,.45)", color: "#fff", fontFamily: UI, fontWeight: 800, fontSize: 11 * k }}>8K</div>
    </div>
  );
};

const GRID = { cols: 4, rows: 5, w: 230, h: 166, gx: 16, gy: 14, x0: 56, y0: 236 };
const FEW = [6, 13];

export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const split = W(0, 0, 1);
  const wts = W(0, 1, 1), btn = W(0, 1, 3), pbox = W(0, 1, 5);
  const few = W(0, 2, 3), rest = W(0, 2, 11), stamp = E(0, 2) + 5;
  const words: [number, string][] = [[wts - 2, "SAME WEIGHTS"], [btn - 2, "SAME BUTTON"], [pbox - 2, "SAME PROMPT BOX"]];
  const cur = [...words].reverse().find(([t]) => f >= t);
  const prompt = "cinematic portrait, 8k, epic";
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: GRID.cols * GRID.rows }).map((_, i) => {
        const c = i % GRID.cols, r = Math.floor(i / GRID.cols);
        const gx = GRID.x0 + c * (GRID.w + GRID.gx), gy = GRID.y0 + r * (GRID.h + GRID.gy);
        const hero = i === 9;
        const d = Math.hypot(c - 1.5, r - 2) * 2;
        const t = split + d;
        let x = gx, y = gy, s = 1, op = 1;
        if (hero) {
          const k = ramp(f, split - 2, 12);
          x = lerp(540 - GRID.w / 2, gx, k); y = lerp(620 - GRID.h / 2, gy, k); s = lerp(3.2, 1, k) * (f < 6 ? back(f, 0, 6) : 1);
        } else {
          s = f < t ? 0 : back(f, t, 10);
          op = f < t ? 0 : 1;
        }
        const isFew = FEW.includes(i);
        const flip = isFew ? ramp(f, few + (i === 13 ? 4 : 0), 10) : 0;
        const dim = !isFew ? ramp(f, rest, 14) : 0;
        const press = on(f, btn, btn + 6) ? 0.9 : 1;
        const flash = on(f, btn, btn + 8) ? 1 - (f - btn) / 8 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: GRID.w, height: GRID.h, transform: `scale(${s}) perspective(800px) rotateY(${flip * 180}deg)`,
            opacity: op, transformStyle: "preserve-3d" }}>
            {/* front: the generic output */}
            <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", border: `2px solid ${C.edge}`, background: C.node, backfaceVisibility: "hidden",
              filter: `grayscale(${dim}) brightness(${1 - dim * 0.5})` }}>
              <SlopArt f={f} w={GRID.w} h={GRID.h - 40} i={i} />
              <div style={{ position: "absolute", left: 8, right: 8, bottom: 6, height: 28, display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ flex: 1, height: 24, borderRadius: 6, background: "#15171b", fontFamily: MONO, fontSize: 11, color: C.dim, padding: "0 6px", lineHeight: "24px", overflow: "hidden", whiteSpace: "nowrap" }}>
                  {f >= pbox ? typed(prompt, f, pbox, 40) : f >= wts ? "weights: base v1.0" : ""}
                </div>
                <div style={{ height: 24, padding: "0 8px", borderRadius: 12, background: `linear-gradient(90deg, ${C.slopA}, ${C.slopB})`, color: "#fff", fontFamily: UI, fontWeight: 800,
                  fontSize: 11, lineHeight: "24px", transform: `scale(${press})`, boxShadow: flash ? `0 0 ${20 * flash}px #fff` : "none" }}>
                  GENERATE
                </div>
              </div>
            </div>
            {/* back: a crafted look */}
            {isFew && (
              <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", border: `3px solid ${C.cond}`, backfaceVisibility: "hidden", transform: "rotateY(180deg)",
                background: i === 6 ? "#2a1530" : "#0a1c3d", boxShadow: `0 0 30px ${C.cond}88` }}>
                <Img src={staticFile(`${DIR}/style-${i === 6 ? "03" : "05"}.png`)} style={{ position: "absolute", width: 1440 * 0.3, left: -(690 * 0.3 - GRID.w / 2), top: -40 * 0.3 + 4 }} />
              </div>
            )}
          </div>
        );
      })}
      {/* hero label before the split */}
      {f < split + 4 && (
        <div style={{ position: "absolute", top: 860, width: "100%", textAlign: "center", opacity: 1 - ramp(f, split - 2, 6) }}>
          <Chip color={C.model}>base_model.safetensors</Chip>
        </div>
      )}
      {/* kinetic SAME ... */}
      {cur && f < few - 2 && (
        <div key={cur[1]} style={{ position: "absolute", top: 600, width: "100%", textAlign: "center", transform: `scale(${slam(f, cur[0], 8)})` }}>
          <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: cur[1].length > 12 ? 74 : 92, color: "#fff", padding: "10px 30px", background: "rgba(14,15,18,.86)", borderRadius: 16,
            border: `3px solid ${C.model}` }}>
            {cur[1]}
          </span>
        </div>
      )}
      <Stamp f={f} at={stamp} text="SLOP" x={540} y={680} rot={-9} size={150} />
    </div>
  );
};

/* ------------------------------------------------------------------ beat 1: the one-click template (generic mock) */

const PRESETS = [
  ["Cinematic", "linear-gradient(135deg,#2b1a5a,#ff7a59)"],
  ["Anime", "linear-gradient(135deg,#ff9cf9,#64b5f6)"],
  ["Viral", "linear-gradient(135deg,#ffd500,#ff4d5e)"],
  ["Luxury", "linear-gradient(135deg,#1b1b1b,#c9a54a)"],
];
const APP = { x: 60, y: 236, w: 960, h: 880 };

const Gen: React.FC<{ src: string; label: string; f: number; at: number; x: number; marks?: { x: number; y: number; r: number; t: number; label: string }[] }> = ({ src, label, f, at, x, marks = [] }) => {
  if (f < at) return null;
  const k = ramp(f, at, 10);
  const s = 420 / 720;
  return (
    <div style={{ position: "absolute", left: x, top: 380, width: 420, height: 470, borderRadius: 14, overflow: "hidden", background: "#191b20", border: `2px solid ${C.edge}`, opacity: k,
      transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${(1 - k) * 14}px)` }}>
        <Img src={staticFile(`${DIR}/${src}`)} style={{ position: "absolute", width: 1440 * s, left: -330 * s, top: -40 * s }} />
      </div>
      <div style={{ position: "absolute", left: 12, top: 12 }}>
        <Chip color="#fff" style={{ fontSize: 17, padding: "4px 10px" }}>{label}</Chip>
      </div>
      {marks.map((m) =>
        f >= m.t ? (
          <div key={m.label}>
            <svg style={{ position: "absolute", left: m.x - m.r - 6, top: m.y - m.r - 6, overflow: "visible" }} width={m.r * 2 + 12} height={m.r * 2 + 12}>
              <ellipse cx={m.r + 6} cy={m.r + 6} rx={m.r} ry={m.r * 0.85} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray={`${Math.PI * 2 * m.r * ramp(f, m.t, 8)} 2000`}
                transform={`rotate(-90 ${m.r + 6} ${m.r + 6})`} />
            </svg>
            <div style={{ position: "absolute", left: m.x + m.r * 0.6, top: m.y - m.r - 10, transform: `scale(${back(f, m.t + 3, 8)})` }}>
              <Chip color={C.red} style={{ fontSize: 18, padding: "3px 10px", background: "rgba(40,6,10,.9)" }}>{m.label}</Chip>
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
};

export const Template: React.FC<{ f: number }> = ({ f }) => {
  const a = SCENE(1);
  const tPreset = W(1, 1, 1) + 2, tGen1 = W(1, 1, 3) + 3, tGen2 = W(1, 2, 5) + 2;
  const done1 = tGen1 + 26, done2 = tGen2 + 26;
  const drawer = W(1, 4, 1) - 2;
  const s = 420 / 720;
  // cursor path
  const pts: [number, number, number][] = [
    [a, 900, 1150],
    [tPreset - 6, APP.x + 40 + 100, APP.y + 210],
    [tGen1 - 6, APP.x + 640, APP.y + 330],
    [done1 + 4, APP.x + 760, APP.y + 380],
    [tGen2 - 6, APP.x + 640, APP.y + 330],
    [done2 + 6, APP.x + 900, APP.y + 900],
  ];
  let cx = pts[0][1], cy = pts[0][2];
  for (let i = 1; i < pts.length; i++) {
    const k = ramp(f, pts[i - 1][0] + (i === 1 ? 0 : 0), Math.max(6, pts[i][0] - pts[i - 1][0]));
    if (f >= pts[i - 1][0]) {
      cx = lerp(pts[i - 1][1], pts[i][1], k);
      cy = lerp(pts[i - 1][2], pts[i][2], k);
    }
  }
  const prog = (t: number) => clamp01((f - t) / 24);
  const p = f >= tGen2 ? prog(tGen2) : prog(tGen1);
  const busy = (on(f, tGen1, done1) || on(f, tGen2, done2));
  const marks = [
    { x: (690 - 330) * s, y: (300 - 40) * s, r: 74, t: W(1, 3, 1), label: "NEW FACE" },
    { x: (690 - 330) * s, y: (575 - 40) * s, r: 70, t: W(1, 3, 3), label: "NEW JAW" },
    { x: (470 - 330) * s, y: (900 - 40) * s, r: 56, t: W(1, 3, 5), label: "NEW SHIRT" },
  ];
  const rows: [string, string][] = [["Model", "hidden"], ["Seed", "random"], ["Face reference", "not available"], ["Style", "presets only"]];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: APP.x, top: APP.y, width: APP.w, height: APP.h, borderRadius: 28, background: "#f4f2f7", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.6)",
        transform: `scale(${back(f, a, 14, 1.2)})` }}>
        {/* header */}
        <div style={{ height: 84, display: "flex", alignItems: "center", padding: "0 30px", gap: 14, background: "#fff", borderBottom: "2px solid #e4e0ea" }}>
          <svg width={40} height={40} viewBox="0 0 40 40">
            <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="url(#appg)" />
            <defs>
              <linearGradient id="appg" x1="0" x2="1">
                <stop offset="0" stopColor={C.slopA} />
                <stop offset="1" stopColor={C.slopB} />
              </linearGradient>
            </defs>
          </svg>
          <span style={{ fontFamily: UI, fontWeight: 800, fontSize: 32, color: "#1d1530" }}>ONE-CLICK AI</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 18, color: "#8a7f99", border: "2px dashed #c9c1d4", borderRadius: 8, padding: "4px 10px" }}>generic template app · mock</span>
        </div>
        {/* presets */}
        <div style={{ display: "flex", gap: 16, padding: "22px 30px 0" }}>
          {PRESETS.map(([n, g], i) => {
            const sel = i === 0 && f >= tPreset;
            return (
              <div key={n} style={{ width: 210, height: 120, borderRadius: 16, background: g, position: "relative", outline: sel ? `5px solid ${C.slopA}` : "none", outlineOffset: 3,
                transform: `scale(${sel ? 1 + 0.06 * (1 - ramp(f, tPreset, 8)) : 1})` }}>
                <span style={{ position: "absolute", left: 14, bottom: 10, fontFamily: UI, fontWeight: 800, fontSize: 24, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,.4)" }}>{n}</span>
              </div>
            );
          })}
        </div>
        {/* generate */}
        <div style={{ margin: "22px 30px 0", height: 76, borderRadius: 38, background: `linear-gradient(90deg, ${C.slopA}, ${C.slopB})`, position: "relative", overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UI, fontWeight: 900, fontSize: 32, color: "#fff", letterSpacing: 2,
          transform: `scale(${on(f, tGen1, tGen1 + 5) || on(f, tGen2, tGen2 + 5) ? 0.96 : 1})` }}>
          {busy && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: "rgba(255,255,255,.3)" }} />}
          <span style={{ position: "relative" }}>{busy ? `GENERATING ${Math.round(p * 100)}%` : "✦ GENERATE"}</span>
        </div>
        {/* results */}
        <div style={{ position: "absolute", left: 0, top: 0, width: APP.w, height: APP.h }}>
          <Gen src="drift-1.png" label="EPISODE 1" f={f} at={done1} x={40} />
          <Gen src="drift-2.png" label="EPISODE 2" f={f} at={done2} x={500} marks={marks} />
          {f >= W(1, 2, 0) && f < tGen2 + 4 && (
            <div style={{ position: "absolute", left: 340, top: 760, fontSize: 70, transform: `scale(${back(f, W(1, 2, 0), 10)}) rotate(-12deg)` }}>👍</div>
          )}
        </div>
        {/* settings drawer */}
        {f >= drawer && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 470, background: "#fff", borderRadius: "28px 28px 0 0", boxShadow: "0 -20px 40px rgba(0,0,0,.25)",
            transform: `translateY(${(1 - ramp(f, drawer, 12)) * 480}px)`, padding: "26px 34px" }}>
            <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 28, color: "#1d1530", marginBottom: 14 }}>Advanced settings</div>
            {rows.map(([k, v], i) => {
              const t = drawer + 10 + i * 5;
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", height: 84, borderBottom: "2px solid #eee", fontFamily: UI, fontSize: 28, color: "#1d1530" }}>
                  <span style={{ fontWeight: 700 }}>{k}</span>
                  <span style={{ marginLeft: "auto", color: "#9a91a6", marginRight: 18 }}>{v}</span>
                  <Lock size={36} color="#9a91a6" t={ramp(f, t, 6)} />
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Cursor x={cx} y={cy} f={f} clicks={[tPreset, tGen1, tGen2]} show={1 - ramp(f, drawer, 6)} />
      <Stamp f={f} at={E(1, 4) + 4} text="RENTED" x={540} y={760} rot={-10} size={120} />
    </div>
  );
};
