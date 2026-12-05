import React from "react";
import { Easing, interpolate } from "remotion";
import { C, MARQUEE, MONO, S, E, W, CUT, ramp, win, pop, slam, back, lerp, clamp01, rnd, typed, shake } from "./lib";

/* ------------------------------------------------------------------ symbols */

const SYMBOLS = ["cherry", "sparkle", "hand", "8k", "epic"] as const;
type Sym = (typeof SYMBOLS)[number];
const RH = 300; // reel window height
const RW = 214;

/** A hand with one finger too many. `count` numbers the fingertips (0-6). */
const Hand: React.FC<{ count?: number; f?: number; countAt?: number }> = ({ count = 0, f = 0, countAt = 0 }) => {
  const tips: [number, number, number][] = [
    // x, y, angle of each finger (deg); thumb last is drawn separately
    [62, 70, -16],
    [88, 52, -7],
    [112, 46, 0],
    [136, 50, 7],
    [158, 62, 14],
    [176, 80, 22],
  ];
  return (
    <svg width={RW} height={RH} viewBox="0 0 214 300">
      <g transform="translate(0,30)">
        {tips.map(([x, y, a], i) => (
          <rect key={i} x={x - 11} y={y} width={22} height={110} rx={11} fill="#f4c3a0" stroke="#3a1a10" strokeWidth={4} transform={`rotate(${a} ${x} ${y + 100})`} />
        ))}
        <rect x={20} y={130} width={26} height={90} rx={13} fill="#f4c3a0" stroke="#3a1a10" strokeWidth={4} transform="rotate(-48 40 215)" />
        <path d="M50 150 Q48 250 110 262 Q178 262 186 160 Z" fill="#f4c3a0" stroke="#3a1a10" strokeWidth={4} />
        <path d="M90 200 q16 10 34 0" stroke="#c9876a" strokeWidth={4} fill="none" />
        {tips.slice(0, count).map((_, i) => {
          const s = pop(f, countAt + i * 2, 5);
          const cx = 20 + i * 34.5, cy = i % 2 ? 22 : -8; // spread out above the fingertips
          const six = i === 5;
          return (
            <g key={`n${i}`} transform={`translate(${cx} ${cy}) scale(${s})`}>
              <circle r={18} fill={six ? C.red : "#fff"} stroke="#1a0630" strokeWidth={3} />
              <text y={8} textAnchor="middle" fontFamily={MARQUEE} fontSize={22} fill={six ? "#fff" : "#1a0630"}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

const Sparkle: React.FC = () => (
  <svg width={RW} height={RH} viewBox="0 0 214 300">
    <defs>
      <linearGradient id="spk" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={C.neonY} />
        <stop offset="1" stopColor={C.slopG2} />
      </linearGradient>
    </defs>
    <path d="M107 50 Q118 140 190 150 Q118 160 107 250 Q96 160 24 150 Q96 140 107 50 Z" fill="url(#spk)" stroke="#5a1a6a" strokeWidth={4} />
    <path d="M170 60 Q174 88 196 92 Q174 96 170 124 Q166 96 144 92 Q166 88 170 60 Z" fill={C.neonY} />
    <path d="M44 200 Q47 220 64 224 Q47 228 44 248 Q41 228 24 224 Q41 220 44 200 Z" fill={C.slopG1} />
  </svg>
);

const Cherry: React.FC = () => (
  <svg width={RW} height={RH} viewBox="0 0 214 300">
    <path d="M80 190 Q95 90 140 70 M140 70 Q130 130 140 190" stroke="#2f7a1a" strokeWidth={8} fill="none" />
    <path d="M140 70 q30 -20 50 4 q-26 10 -50 -4z" fill="#4fbf2a" />
    <circle cx={76} cy={200} r={42} fill={C.cherry} stroke="#5a0014" strokeWidth={5} />
    <circle cx={146} cy={200} r={42} fill={C.cherry} stroke="#5a0014" strokeWidth={5} />
    <circle cx={62} cy={186} r={10} fill="#ff9aae" />
    <circle cx={132} cy={186} r={10} fill="#ff9aae" />
  </svg>
);

const TextSym: React.FC<{ s: string; melt?: boolean }> = ({ s, melt }) => (
  <svg width={RW} height={RH} viewBox="0 0 214 300">
    <defs>
      <linearGradient id={`g${s}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={melt ? "#ff9bf0" : C.neonY} />
        <stop offset="1" stopColor={melt ? C.slopG1 : C.gold} />
      </linearGradient>
    </defs>
    {melt &&
      [40, 70, 118, 150, 176].map((x, i) => (
        <rect key={i} x={x} y={150} width={14} height={30 + rnd(i + 3) * 70} rx={7} fill={i % 2 ? C.slopG1 : "#d56ef2"} />
      ))}
    <text x={107} y={melt ? 175 : 190} textAnchor="middle" fontFamily={MARQUEE} fontSize={melt ? 66 : 110} fill={`url(#g${s})`} stroke="#3a0b5e" strokeWidth={4}
      transform={melt ? "skewX(-8) translate(18 0)" : undefined}>
      {s}
    </text>
  </svg>
);

const Symbol: React.FC<{ s: Sym; count?: number; f?: number; countAt?: number }> = ({ s, count, f, countAt }) =>
  s === "hand" ? <Hand count={count} f={f} countAt={countAt} /> : s === "sparkle" ? <Sparkle /> : s === "cherry" ? <Cherry /> : s === "8k" ? <TextSym s="8K" /> : <TextSym s="EPIC" melt />;

/* ------------------------------------------------------------------ reels */

/** Reel strip order (each reel is rotated so they don't spin in sync). */
const strip = (i: number) => SYMBOLS.map((_, k) => SYMBOLS[(k + i * 2) % SYMBOLS.length]);
const targetFor = (i: number, want: Sym, min: number) => {
  const st = strip(i);
  for (let T = Math.ceil(min); ; T++) if (st[((T % st.length) + st.length) % st.length] === want) return T;
};

type Spin = { t0: number; land: number; T: number; v: number };
/** Spins: one already running at frame 0 (lands on "machine"), one from the lever pull (lands on the hands). */
const spins = (i: number): Spin[] => {
  const land1 = W(0, 0, 5) + 2 + i * 4;
  const T1 = targetFor(i, (["sparkle", "8k", "epic"] as Sym[])[i], 14);
  const pull = W(1, 1, 0) + 8;
  const land2 = [W(1, 2, 2) + 2, W(1, 2, 4) + 2, W(1, 2, 5) + 4][i];
  const T2 = targetFor(i, "hand", T1 + 20 + i * 3);
  return [
    { t0: -40, land: land1, T: T1, v: 0 },
    { t0: pull, land: land2, T: T2, v: 0 },
  ];
};
const reelPos = (f: number, i: number) => {
  const [a, b] = spins(i);
  const seg = f < b.t0 ? a : b;
  const from = seg === a ? 0 : a.T;
  const u = clamp01((f - seg.t0) / (seg.land - seg.t0));
  if (f >= seg.land) {
    const d = f - seg.land;
    return seg.T - 0.12 * Math.sin(d * 0.9) * Math.exp(-d / 3);
  }
  // ease-out from a constant-speed spin
  return lerp(from, seg.T, 1 - Math.pow(1 - u, 2.2));
};

const Reel: React.FC<{ f: number; i: number; countAt: number }> = ({ f, i, countAt }) => {
  const p = reelPos(f, i);
  const speed = Math.abs(reelPos(f + 1, i) - p);
  const st = strip(i);
  const k0 = Math.floor(p);
  const items = [k0 - 1, k0, k0 + 1, k0 + 2];
  return (
    <div style={{ position: "relative", width: RW, height: RH, overflow: "hidden", background: "linear-gradient(#fff8e8,#ffe9c2 50%,#f3cf92)", borderRadius: 18,
      boxShadow: "inset 0 18px 24px rgba(0,0,0,.35), inset 0 -18px 24px rgba(0,0,0,.35)" }}>
      {items.map((k) => {
        const s = st[((k % st.length) + st.length) % st.length];
        const y = (k - p) * RH;
        return (
          <div key={k} style={{ position: "absolute", left: 0, top: y, filter: speed > 0.05 ? `blur(${Math.min(7, speed * 14)}px)` : undefined,
            transform: `scaleY(${1 + Math.min(0.5, speed * 0.8)})` }}>
            <Symbol s={s} count={i === 1 && f >= countAt ? 6 : 0} f={f} countAt={countAt} />
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ casino */

const Bulbs: React.FC<{ f: number; w: number; h: number; n: number; r?: number; color?: string }> = ({ f, w, h, n, r = 9, color = C.neonY }) => {
  const per = 2 * (w + h);
  const pts = Array.from({ length: n }, (_, i) => {
    let d = (i / n) * per;
    if (d < w) return [d, 0];
    d -= w;
    if (d < h) return [w, d];
    d -= h;
    if (d < w) return [w - d, h];
    d -= w;
    return [0, h - d];
  });
  const phase = Math.floor(f / 4) % 2;
  return (
    <svg width={w + 40} height={h + 40} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
      {pts.map(([x, y], i) => {
        const lit = (i + phase) % 2 === 0;
        return <circle key={i} cx={x + 20} cy={y + 20} r={r} fill={lit ? color : "#5a3a12"} style={{ filter: lit ? `drop-shadow(0 0 8px ${color})` : undefined }} />;
      })}
    </svg>
  );
};

/** The POSTED stamp lands on "anyway". */
const POST = () => W(1, 3, 2) + 3;
const PROMPT = "viral video, cinematic, 8k, epic, trending";

export const Casino: React.FC<{ f: number }> = ({ f }) => {
  const cut = CUT();
  // camera: push into the reels while counting fingers
  const countAt = W(1, 2, 4) + 7;
  const zoom = 1 + 0.1 * win(f, countAt - 10, E(1, 3) - 2, 10, 8);
  const hits = [W(0, 0, 5) + 2, W(1, 1, 0) + 6, POST()];
  const sh = shake(f, hits, 14);
  const pull = interpolate(f, [W(1, 1, 0), W(1, 1, 0) + 6, W(1, 1, 0) + 16], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const landedAll = f >= W(1, 2, 5) + 6;
  const jackpot = landedAll && Math.floor(f / 3) % 2 === 0;
  const attempt = f >= POST() ? 39 : 38;
  // words of the hook / ladder
  const ladder: [string, number][] = [
    ["PROMPT", W(1, 0, 2)],
    ["PULL", W(1, 1, 0)],
    ["PRAY", W(1, 2, 0)],
    ["POST", W(1, 3, 0)],
  ];
  const hookOut = ramp(f, S(1, 0) - 6, 6);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `radial-gradient(circle at 50% 45%, ${C.plum} 0%, ${C.night} 70%)` }}>
      {/* rotating rays */}
      <div style={{ position: "absolute", left: -560, top: -100, width: 2200, height: 2200, opacity: 0.18, transform: `rotate(${f * 0.4}deg)`,
        background: `repeating-conic-gradient(from 0deg, ${C.magenta} 0deg 6deg, transparent 6deg 18deg)` }} />
      <div style={{ position: "absolute", left: 30, top: 30, width: 1020, height: 1860 }}>
        <Bulbs f={f} w={1020} h={1860} n={64} r={8} color={C.magenta} />
      </div>

      {/* hook line, then the ladder */}
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: MARQUEE, fontSize: 104, lineHeight: 1, color: C.neonY,
        textShadow: `0 0 18px ${C.magenta}, 0 6px 0 ${C.goldD}`, opacity: 1 - hookOut, transform: `scale(${f < W(0, 0, 5) ? 1 : slam(f, W(0, 0, 5), 8)})` }}>
        MOST AI VIDEO
      </div>
      <div style={{ position: "absolute", top: 222, left: 70, width: 940, display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 6, opacity: hookOut }}>
        {ladder.map(([w, t], i) => {
          const lit = f >= t;
          const s = lit ? back(f, t, 8) : 1;
          return (
            <div key={w} style={{ fontFamily: MARQUEE, fontSize: 78, textAlign: "center", color: lit ? (i === 3 ? C.red : C.neonY) : "rgba(255,225,74,.18)",
              textShadow: lit ? `0 0 16px ${i === 3 ? C.red : C.magenta}` : "none", transform: `scale(${s}) rotate(${lit ? (i % 2 ? 2 : -2) : 0}deg)` }}>
              {w}.
            </div>
          );
        })}
      </div>

      {/* the machine */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${sh.x}px, ${sh.y - 40}px) scale(${1.08 * zoom})`, transformOrigin: "540px 600px" }}>
        {/* lever */}
        <div style={{ position: "absolute", left: 930, top: 880, width: 40, height: 60, background: "linear-gradient(90deg,#999,#eee,#888)", borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 938, top: 640, width: 24, height: 270, transformOrigin: "12px 260px", transform: `rotate(${pull * 155}deg)`,
          background: "linear-gradient(90deg,#aaa,#fff,#999)", borderRadius: 12 }}>
          <div style={{ position: "absolute", left: -26, top: -50, width: 76, height: 76, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #ff7a8a, ${C.cherry} 55%, #6a0018)` }} />
        </div>
        {/* body */}
        <div style={{ position: "absolute", left: 120, top: 520, width: 820, height: 820, borderRadius: "70px 70px 40px 40px",
          background: `linear-gradient(180deg, ${C.cherry} 0%, #a00a2c 60%, #6a0620 100%)`, border: `10px solid ${C.gold}`, boxShadow: "0 30px 60px rgba(0,0,0,.6)" }} />
        {/* sign */}
        <div style={{ position: "absolute", left: 170, top: 545, width: 720, height: 130, borderRadius: 30, background: "#1b0430", border: `6px solid ${C.gold}` }}>
          <Bulbs f={f + 2} w={720} h={130} n={30} r={7} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MARQUEE, fontSize: jackpot ? 84 : 70,
            color: jackpot ? C.neonY : C.magenta, textShadow: `0 0 18px ${jackpot ? C.neonY : C.magenta}` }}>
            {landedAll ? "JACKPOT?" : "SLOP-O-MATIC"}
          </div>
        </div>
        {/* reels */}
        <div style={{ position: "absolute", left: 165, top: 700, width: 730, height: 330, borderRadius: 26, background: "#2a0410", border: `6px solid ${C.gold}`,
          display: "flex", gap: 14, alignItems: "center", justifyContent: "center" }}>
          {[0, 1, 2].map((i) => (
            <Reel key={i} f={f} i={i} countAt={countAt} />
          ))}
          <div style={{ position: "absolute", left: 12, right: 12, top: 160, height: 6, background: "rgba(255,40,80,.55)", boxShadow: "0 0 12px rgba(255,40,80,.8)" }} />
        </div>
        {/* the "6?!" call-out */}
        {f >= countAt + 13 && (
          <div style={{ position: "absolute", left: 600, top: 610, fontFamily: MARQUEE, fontSize: 92, color: "#fff", transform: `rotate(10deg) scale(${pop(f, countAt + 13, 7)})`,
            background: C.red, padding: "2px 22px", borderRadius: 14, boxShadow: "0 8px 0 #6a0014" }}>
            6?!
          </div>
        )}
        {/* prompt box */}
        <div style={{ position: "absolute", left: 165, top: 1060, width: 730, height: 110, borderRadius: 20, background: "#fff", border: `6px solid ${C.gold}`,
          display: "flex", alignItems: "center", padding: "0 26px", boxSizing: "border-box", fontFamily: MONO, fontSize: 30, color: "#2a1040" }}>
          <span style={{ color: "#a08ab8", marginRight: 12 }}>{">"}</span>
          {f < S(1, 0) ? <span style={{ color: "#b9a7cc" }}>type a prompt...</span> : typed(PROMPT, f, S(1, 0), 70)}
          {Math.floor(f / 8) % 2 === 0 && <span style={{ display: "inline-block", width: 14, height: 36, background: "#2a1040", marginLeft: 4 }} />}
        </div>
        {/* attempt counter */}
        <div style={{ position: "absolute", left: 340, top: 1200, width: 380, height: 90, borderRadius: 14, background: "#120006", border: `4px solid ${C.goldD}`,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#ff4060", textShadow: "0 0 10px #ff2040", letterSpacing: 2 }}>
          ATTEMPT #{attempt}
        </div>
      </div>

      {/* POSTED stamp */}
      {f >= POST() && (
        <div style={{ position: "absolute", left: 140, top: 760, width: 800, textAlign: "center", transform: `rotate(-12deg) scale(${slam(f, POST(), 7)})`, opacity: 0.94 }}>
          <div style={{ display: "inline-block", border: `12px solid ${C.red}`, borderRadius: 24, padding: "4px 40px 10px", fontFamily: MARQUEE, fontSize: 150, color: C.red,
            background: "rgba(255,255,255,.88)", boxShadow: "0 12px 40px rgba(0,0,0,.5)" }}>
            POSTED
            <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color: "#3a0b1a", marginTop: -8 }}>it's fine. probably.</div>
          </div>
        </div>
      )}
      {/* power cut flicker */}
      {f >= cut - 2 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.25 * (1 - ramp(f, cut - 2, 3)) }} />}
    </div>
  );
};

/** CRT power-off over `CUT() .. CUT()+10`: squash to a line, then to a dot. */
export const crt = (f: number) => {
  const a = CUT();
  const y = interpolate(f, [a, a + 5], [1, 0.006], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const x = interpolate(f, [a + 5, a + 9], [1, 0.002], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const bright = 1 + 2.5 * ramp(f, a, 5);
  return { y, x, bright };
};
