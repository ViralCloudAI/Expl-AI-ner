import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, Easing, interpolate } from "remotion";
import golfEnv from "./golf-talk-env.json";
import { C, DISPLAY, HEAVY, MONO, DIR, FPS, S, E, W, BLUE, SEGMENTS, env, ramp, win, pop, slam, back, lerp, clamp01, rnd, typed, shake } from "./lib";

/* ------------------------------------------------------------------ shared pieces */

export const Grid: React.FC<{ f: number }> = ({ f }) => {
  const a = BLUE();
  const g = ramp(f, a, 14);
  const drift = (f * 0.4) % 40;
  return (
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, ${C.ink2} 0%, ${C.ink} 75%)` }}>
      <div style={{ position: "absolute", inset: -40, opacity: g, transform: `translateY(${drift}px) scale(${lerp(0.6, 1, g)})`,
        backgroundImage: `linear-gradient(rgba(79,216,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(79,216,255,.07) 1px, transparent 1px),
          linear-gradient(rgba(79,216,255,.16) 2px, transparent 2px), linear-gradient(90deg, rgba(79,216,255,.16) 2px, transparent 2px)`,
        backgroundSize: "40px 40px, 40px 40px, 200px 200px, 200px 200px" }} />
      {/* registration marks */}
      {[[60, 200], [1020, 200], [60, 1560], [1020, 1560]].map(([x, y], i) => (
        <svg key={i} width={60} height={60} style={{ position: "absolute", left: x - 30, top: y - 30, opacity: g * 0.7 }}>
          <circle cx={30} cy={30} r={14} stroke={C.cyan} strokeWidth={2} fill="none" />
          <path d="M30 4 V56 M4 30 H56" stroke={C.cyan} strokeWidth={2} />
        </svg>
      ))}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,.6) 100%)" }} />
    </div>
  );
};

/** Editor-style timecode, top right. */
export const Timecode: React.FC<{ f: number }> = ({ f }) => {
  const s = Math.floor(f / FPS), fr = f % FPS;
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 168, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 24, color: C.grey, opacity: ramp(f, BLUE() + 6, 10) }}>
      <span>
        <span style={{ color: C.orange }}>●</span> PIPELINE / prompt-and-pray
      </span>
      <span>TC 00:00:{p(s)}:{p(fr)}</span>
    </div>
  );
};

const STAGES = ["SCRIPT", "VOICE", "JAW", "MIX", "QA"];
/** The five checkpoints, lighting up beat by beat (beats 3-7). */
export const Rail: React.FC<{ f: number }> = ({ f }) => {
  const show = ramp(f, S(3) - 14, 10) * (1 - ramp(f, S(8) - 8, 8));
  if (show <= 0) return null;
  const x0 = 130, dx = 205, y = 270;
  const doneAt = (i: number) => (i < 4 ? S(4 + i) - 6 : W(7, 0, 10) + 4);
  const grow = STAGES.reduce((acc, _, i) => (i < 4 ? acc + ramp(f, doneAt(i), 10) : acc), 0);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, opacity: show }}>
      <div style={{ position: "absolute", left: x0, top: y - 2, width: dx * 4, height: 4, background: C.line }} />
      <div style={{ position: "absolute", left: x0, top: y - 2, width: dx * Math.min(4, grow), height: 4, background: C.orange, boxShadow: `0 0 10px ${C.orange}` }} />
      {STAGES.map((s, i) => {
        const active = f >= S(3 + i) - 8 && f < doneAt(i);
        const done = f >= doneAt(i);
        const pulse = active ? 1 + 0.12 * Math.sin(f * 0.5) : 1;
        const k = done ? back(f, doneAt(i), 10) : 1;
        return (
          <div key={s} style={{ position: "absolute", left: x0 + i * dx - 30, top: y - 30, width: 60, height: 60 }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, boxSizing: "border-box", border: `4px solid ${done || active ? C.orange : C.line}`,
              background: done ? C.orange : C.ink, transform: `scale(${pulse * k})`, display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: active ? `0 0 22px ${C.orange}` : "none", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: done ? C.ink : active ? C.orange : C.grey }}>
              {done ? <Lock size={26} color={C.ink} closed /> : `0${i + 1}`}
            </div>
            <div style={{ position: "absolute", top: 70, left: -60, width: 180, textAlign: "center", fontFamily: MONO, fontSize: 22, letterSpacing: 2,
              color: done || active ? C.paper : C.grey, fontWeight: active ? 700 : 400 }}>
              {s}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Lock: React.FC<{ size?: number; color?: string; closed?: boolean; t?: number }> = ({ size = 40, color = C.orange, closed = true, t = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d={`M12 ${18 - (closed ? 0 : 6) * (1 - t)} V12 a8 8 0 0 1 16 0 V18`} stroke={color} strokeWidth={4} fill="none"
      transform={closed ? `translate(0 ${-6 * (1 - t)})` : "translate(0 -6)"} />
    <rect x={7} y={18} width={26} height={19} rx={4} fill={color} />
  </svg>
);

/** Section header: big outlined number and a title revealed from a mask. */
const Header: React.FC<{ f: number; a: number; n: string; title: string; tag: string }> = ({ f, a, n, title, tag }) => {
  const r = ramp(f, a, 10);
  return (
    <div style={{ position: "absolute", left: 80, top: 380, width: 920, height: 130, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 26, transform: `translateY(${(1 - r) * 130}px)` }}>
        <div style={{ fontFamily: HEAVY, fontSize: 118, lineHeight: 1, color: "transparent", WebkitTextStroke: `3px ${C.orange}` }}>{n}</div>
        <div style={{ paddingBottom: 12 }}>
          <div style={{ fontFamily: MONO, fontSize: 24, color: C.cyan, letterSpacing: 3 }}>{tag}</div>
          <div style={{ fontFamily: HEAVY, fontSize: 64, lineHeight: 1.05, color: C.paper }}>{title}</div>
        </div>
      </div>
    </div>
  );
};

/** A shot that slides in from the right and out to the left. */
export const Shot: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => {
  if (f < a || f >= b) return null;
  const i = ramp(f, a, 9, Easing.out(Easing.exp));
  const o = ramp(f, b - 7, 7, Easing.in(Easing.cubic));
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(i * 1.5, 1 - o), transform: `translateX(${(1 - i) * 220 - o * 220}px)` }}>{children}</div>;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; title?: string; children?: React.ReactNode; border?: string; style?: React.CSSProperties }> = ({ x, y, w, h, title, children, border = C.line, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "rgba(13,19,26,.92)", border: `2px solid ${border}`, borderRadius: 14, overflow: "hidden", ...style }}>
    {title !== undefined && (
      <div style={{ height: 48, borderBottom: `2px solid ${C.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: MONO, fontSize: 22, color: C.grey }}>
        {["#ff5f56", "#ffbd2e", "#27c93f"].map((c) => (
          <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, display: "inline-block" }} />
        ))}
        <span style={{ marginLeft: 10 }}>{title}</span>
      </div>
    )}
    {children}
  </div>
);

/** Corner brackets around a box (spec-sheet callout). */
const Brackets: React.FC<{ x: number; y: number; w: number; h: number; color?: string; s?: number }> = ({ x, y, w, h, color = C.cyan, s = 26 }) => (
  <svg style={{ position: "absolute", left: x - 4, top: y - 4, overflow: "visible" }} width={w + 8} height={h + 8}>
    {[
      `M4 ${4 + s} V4 H${4 + s}`,
      `M${w + 4 - s} 4 H${w + 4} V${4 + s}`,
      `M${w + 4} ${h + 4 - s} V${h + 4} H${w + 4 - s}`,
      `M${4 + s} ${h + 4} H4 V${h + 4 - s}`,
    ].map((d, i) => (
      <path key={i} d={d} stroke={color} strokeWidth={5} fill="none" />
    ))}
  </svg>
);

/* ------------------------------------------------------------------ beat 2: hybrid + lock-in */

const AI_ROWS: [string, string, number][] = [
  ["VOICE", "Kokoro TTS", W(2, 1, 3)],
  ["CUT-OUT", "rembg", W(2, 1, 6)],
];
const CODE_ROWS = ["script + hooks", "word timing", "captions", "camera moves", "jaw rig", "music", "sound effects", "the mix", "render", "QA"];
const FILES = ["brief.md", "hooks.md", "script.md", "script-segments.json", "timing.json", "cues.json"];

export const Hybrid: React.FC<{ f: number }> = ({ f }) => {
  const a = BLUE() + 6;
  const lockA = W(2, 2, 3); // "locked"
  const renderAt = W(2, 2, 9);
  const panelsOut = ramp(f, S(2, 2) - 4, 8);
  const title = f < S(2, 1) ? 1 : lerp(1, 0.62, ramp(f, S(2, 1) - 4, 10));
  const codeA = W(2, 1, 7);
  return (
    <>
      {/* HYBRID title */}
      <div style={{ position: "absolute", top: lerp(560, 360, ramp(f, S(2, 1) - 4, 10)), width: "100%", textAlign: "center", transform: `scale(${title})`,
        opacity: 1 - ramp(f, S(2, 2) - 4, 8) }}>
        <div style={{ fontFamily: MONO, fontSize: 30, color: C.cyan, letterSpacing: 6, opacity: ramp(f, a, 8) }}>OUR METHOD</div>
        <div style={{ display: "flex", justifyContent: "center", fontFamily: HEAVY, fontSize: 190, lineHeight: 1, color: C.paper }}>
          {"HYBRID".split("").map((ch, i) => {
            const t = W(2, 0, 3) - 6 + i * 2;
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - ramp(f, t, 7)) * -120}px) scale(${f < t ? 0 : slam(f, t, 7)})`,
                color: i < 2 ? C.slopG1 : C.paper, opacity: f < t ? 0 : 1 }}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{ margin: "8px auto 0", width: 760 * ramp(f, W(2, 0, 3) + 8, 12), height: 8, background: `linear-gradient(90deg, ${C.slopG1} 0 22%, ${C.orange} 22%)` }} />
      </div>
      {/* AI | CODE panels */}
      {f >= S(2, 1) - 6 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - panelsOut, transform: `translateY(${-panelsOut * 80}px)` }}>
          <Panel x={70} y={620} w={330} h={600} border={C.slopG1} style={{ transform: `translateX(${(1 - ramp(f, S(2, 1) - 4, 10)) * -420}px)` }}>
            <div style={{ padding: 24 }}>
              <div style={{ fontFamily: HEAVY, fontSize: 76, color: C.slopG1 }}>AI</div>
              <div style={{ fontFamily: MONO, fontSize: 22, color: C.grey, marginBottom: 20 }}>only where it's better</div>
              {AI_ROWS.map(([k, v, t]) => (
                <div key={k} style={{ marginBottom: 22, transform: `scale(${back(f, t, 10)})`, transformOrigin: "left center", opacity: f < t ? 0 : 1 }}>
                  <div style={{ fontFamily: HEAVY, fontSize: 40, color: C.paper }}>{k}</div>
                  <div style={{ fontFamily: MONO, fontSize: 24, color: C.slopG2 }}>{v}</div>
                </div>
              ))}
            </div>
          </Panel>
          <Panel x={420} y={620} w={590} h={600} border={C.orange} style={{ transform: `translateX(${(1 - ramp(f, S(2, 1), 10)) * 640}px)` }}>
            <div style={{ padding: 24 }}>
              <div style={{ fontFamily: HEAVY, fontSize: 76, color: C.orange }}>CODE</div>
              <div style={{ fontFamily: MONO, fontSize: 22, color: C.grey, marginBottom: 16 }}>everything else, in files</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 12, rowGap: 10 }}>
                {CODE_ROWS.map((r, i) => {
                  const t = codeA + i * 2;
                  return (
                    <div key={r} style={{ fontFamily: MONO, fontSize: 25, color: C.paper, opacity: f < t ? 0 : 1, transform: `translateX(${(1 - ramp(f, t, 5)) * 30}px)` }}>
                      <span style={{ color: C.orange }}>✓ </span>
                      {r}
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>
        </div>
      )}
      {/* lock-in: every instruction is a file, locked before render */}
      {f >= S(2, 2) - 4 && (
        <div style={{ position: "absolute", inset: 0, opacity: ramp(f, S(2, 2) - 4, 8) }}>
          <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 30, color: C.cyan, letterSpacing: 4 }}>
            INSTRUCTIONS, BEFORE FRAME 1
          </div>
          {FILES.map((name, i) => {
            const t = S(2, 2) + i * 3;
            const lt = lockA - 4 + i * 3;
            const locked = f >= lt;
            const y = 450 + i * 108;
            return (
              <div key={name} style={{ position: "absolute", left: 150, top: y, width: 780, height: 90, borderRadius: 12, boxSizing: "border-box",
                border: `2px solid ${locked ? C.orange : C.line}`, background: locked ? "rgba(255,90,31,.09)" : C.panel, display: "flex", alignItems: "center", padding: "0 26px",
                transform: `translateX(${(1 - ramp(f, t, 8, Easing.out(Easing.exp))) * 900}px)` }}>
                <span style={{ fontFamily: MONO, fontSize: 22, color: C.grey, width: 70 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontFamily: MONO, fontSize: 34, color: C.paper, flex: 1 }}>{name}</span>
                <span style={{ transform: `scale(${locked ? back(f, lt, 8) : 0.9})` }}>
                  <Lock size={46} color={locked ? C.orange : C.grey} closed={locked} t={ramp(f, lt, 4)} />
                </span>
              </div>
            );
          })}
          {/* render button */}
          <div style={{ position: "absolute", left: 300, top: 1118, width: 480, height: 110, borderRadius: 55, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: HEAVY, fontSize: 52, letterSpacing: 2, background: f >= renderAt ? C.orange : C.panel, color: f >= renderAt ? C.ink : C.grey,
            border: `3px solid ${f >= renderAt ? C.orange : C.line}`, transform: `scale(${f >= renderAt ? back(f, renderAt, 8) : 1})`,
            boxShadow: f >= renderAt ? `0 0 40px ${C.orange}` : "none" }}>
            RENDER ▶
          </div>
        </div>
      )}
      {/* slam */}
      {f >= renderAt + 6 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `rgba(10,14,19,${0.82 * ramp(f, renderAt + 6, 4)})` }}>
          <div style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", fontFamily: HEAVY, lineHeight: 1.02 }}>
            <div style={{ fontSize: 120, color: C.paper, transform: `scale(${slam(f, renderAt + 6, 7)})` }}>CONDITION</div>
            <div style={{ fontSize: 120, color: C.paper, transform: `scale(${slam(f, renderAt + 6, 7)})` }}>FIRST.</div>
            <div style={{ fontSize: 120, color: C.orange, transform: `scale(${f < renderAt + 12 ? 0 : slam(f, renderAt + 12, 7)})` }}>RENDER LAST.</div>
          </div>
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ beat 3: slop filter */

export const SlopFilter: React.FC<{ f: number }> = ({ f }) => {
  const a = S(3) - 8;
  const err = W(3, 1, 1);
  const fail = W(3, 1, 5);
  const fix = E(3, 1) + 9;
  const sh = shake(f, [fail], 22);
  const red = win(f, fail, fix + 4, 2, 10);
  const L = (t: number, s: string, color: string, cps = 60) => (f >= t ? <div style={{ color, minHeight: 44 }}>{typed(s, f, t, cps)}</div> : null);
  const strike = ramp(f, fix, 6);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <Header f={f} a={a} n="01" title="SLOP FILTER" tag="SCRIPT LINT" />
      <Panel x={50} y={560} w={980} h={660} title="studio — zsh" border={f >= err && f < fix ? C.red : C.line}>
        <div style={{ padding: "22px 28px", fontFamily: MONO, fontSize: 31, lineHeight: 1.45 }}>
          {L(a + 4, "# beat 4, line 1", C.grey)}
          <div style={{ position: "relative", minHeight: 44, color: "#ffd27a" }}>
            {f >= a + 8 && typed('"This app is a total game-changer"', f, a + 8, 90)}
            {f >= err && (
              <div style={{ position: "absolute", left: 18 * 19.2 - 6, top: -4, width: 12 * 19.2 + 10, height: 52, border: `4px solid ${C.red}`, borderRadius: 8,
                transform: `scale(${pop(f, err, 7)})`, boxShadow: `0 0 18px ${C.red}` }} />
            )}
            {f >= fix && <div style={{ position: "absolute", left: 0, top: 22, width: 34 * 19.2 * strike, height: 5, background: C.red }} />}
          </div>
          {f >= fix + 4 && <div style={{ color: C.green, minHeight: 44 }}>{typed('"Show it working."', f, fix + 4, 80)}</div>}
          <div style={{ height: 14 }} />
          {L(W(3, 0, 2), "$ python3 slop-check.py script.json", C.paper, 80)}
          {f >= err && (
            <div style={{ color: C.red, minHeight: 44, transform: `translateX(${(1 - ramp(f, err, 5)) * 40}px)` }}>
              ERROR <span style={{ background: C.red, color: C.ink, padding: "0 8px" }}>"game-changer"</span> [hype-words]
            </div>
          )}
          {L(err + 5, "Sales words with no fact in them.", C.grey, 90)}
          {f >= fix + 8 ? L(fix + 8, "slop-check: 0 error(s) ✓", C.green, 80) : L(err + 9, "slop-check: 1 error(s)", C.red, 90)}
        </div>
      </Panel>
      {/* BUILD FAILED stamp */}
      {f >= fail && f < fix + 6 && (
        <div style={{ position: "absolute", top: 1000, width: "100%", textAlign: "center", transform: `rotate(-7deg) scale(${slam(f, fail, 7)})`, opacity: 1 - ramp(f, fix, 6) }}>
          <span style={{ display: "inline-block", fontFamily: HEAVY, fontSize: 112, color: C.red, border: `10px solid ${C.red}`, padding: "0 30px", borderRadius: 14,
            background: "rgba(10,14,19,.9)", letterSpacing: 2 }}>
            BUILD FAILED
          </span>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 160px rgba(255,51,68,${0.75 * red})`, pointerEvents: "none" }} />
    </div>
  );
};

/* ------------------------------------------------------------------ beat 4: word timing */

export const WordTiming: React.FC<{ f: number }> = ({ f }) => {
  const a = S(4) - 6;
  const seg = SEGMENTS.find((s) => s.beat === 4)!;
  const f0 = Math.round(seg.start * FPS) - 4, f1 = Math.round(seg.end * FPS) + 4;
  const X0 = 80, X1 = 1000;
  const xOf = (fr: number) => X0 + ((fr - f0) / (f1 - f0)) * (X1 - X0);
  const bars = Array.from({ length: f1 - f0 }, (_, i) => f0 + i);
  const head = xOf(Math.min(f1, Math.max(f0, f)));
  const words = seg.words;
  return (
    <>
      <Header f={f} a={a} n="02" title="WORD TIMING" tag="CAPTIONS ON THE BEAT OF SPEECH" />
      <Panel x={50} y={560} w={980} h={330} title="narration.wav · beat 5">
        <svg width={980} height={280} style={{ position: "absolute", left: -50, top: 48 }}>
          {bars.map((fr, i) => {
            const h = 8 + env(fr) * 110;
            const past = fr <= f;
            return <rect key={i} x={xOf(fr) - 3} y={140 - h} width={6} height={h * 2} rx={3} fill={past ? C.cyan : C.line} />;
          })}
          {words.map((w, i) => {
            const x = xOf(w.t * FPS);
            return <line key={i} x1={x} x2={x} y1={10} y2={270} stroke={f >= w.t * FPS ? C.orange : "rgba(255,90,31,.25)"} strokeWidth={2} strokeDasharray="6 6" />;
          })}
          <line x1={head} x2={head} y1={0} y2={280} stroke="#fff" strokeWidth={3} />
        </svg>
      </Panel>
      {/* word chips with timestamps */}
      {words.map((w, i) => {
        const t = Math.round(w.t * FPS);
        if (f < t) return null;
        const row = i % 3;
        const x = xOf(w.t * FPS);
        const y = 940 + row * 112;
        const key = /syllable/i.test(w.w);
        const k = back(f, t, 9);
        return (
          <React.Fragment key={i}>
            <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1300}>
              <line x1={x} x2={x} y1={890} y2={y} stroke={C.orange} strokeWidth={2} opacity={0.6 * ramp(f, t, 5)} />
            </svg>
            <div style={{ position: "absolute", left: Math.min(1030 - (w.w.length * 22 + 40), Math.max(40, x - 12)), top: y, transform: `scale(${k})`, transformOrigin: "left top" }}>
              <div style={{ fontFamily: MONO, fontSize: 19, color: C.cyan, marginBottom: 2 }}>{w.t.toFixed(2)}s</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: key ? 44 : 36, padding: "4px 14px", borderRadius: 10, whiteSpace: "nowrap",
                background: key ? C.orange : C.paper, color: C.ink, boxShadow: key ? `0 0 26px ${C.orange}` : "0 6px 0 rgba(0,0,0,.35)" }}>
                {w.w.replace(/[.,]/g, "")}
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 80, top: 1290, fontFamily: MONO, fontSize: 24, color: C.grey, opacity: ramp(f, a + 20, 10) }}>
        SenseVoice token timestamps → <span style={{ color: C.paper }}>timing.json</span>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ beat 5: jaw rig */

const GOLF = golfEnv as number[];
export const JawRig: React.FC<{ f: number }> = ({ f }) => {
  const a = S(5) - 6;
  const i = Math.max(0, f - a);
  const e = GOLF[Math.min(GOLF.length - 1, i)] ?? 0;
  const sc = 1.125, mx = 180, my = 500;
  const mouth = { x: mx + 320 * sc, y: my + 436 * sc };
  const boxH = 70 + e * 70;
  const every = W(5, 0, 10);
  const frameNo = String(f).padStart(4, "0");
  return (
    <>
      <Header f={f} a={a} n="03" title="JAW RIG" tag="LIP SYNC FROM LOUDNESS" />
      <div style={{ position: "absolute", left: mx, top: my, width: 640 * sc, height: 720 * sc, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.line}` }}>
        <Sequence from={a} layout="none">
          <OffthreadVideo src={staticFile(`${DIR}/golf-talk.mp4`)} muted style={{ width: 640 * sc, height: 720 * sc, filter: "saturate(.85) contrast(1.05)" }} />
        </Sequence>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(79,216,255,.05) 0 2px, transparent 2px 6px)" }} />
        <div style={{ position: "absolute", left: 16, top: 14, fontFamily: MONO, fontSize: 22, color: C.cyan, background: "rgba(10,14,19,.75)", padding: "4px 10px", borderRadius: 6 }}>
          INPUT · golf-bunker reel
        </div>
      </div>
      {/* mouth tracker */}
      <Brackets x={mouth.x - 120} y={mouth.y - 40} w={240} h={boxH} color={C.orange} s={22} />
      <svg width={1080} height={1400} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={mouth.x + 124} y1={mouth.y} x2={940} y2={mouth.y - 150} stroke={C.orange} strokeWidth={3} />
        <circle cx={mouth.x + 124} cy={mouth.y} r={7} fill={C.orange} />
      </svg>
      <div style={{ position: "absolute", left: 720, top: mouth.y - 250, width: 320, transform: `scale(${pop(f, a + 12, 9)})`, transformOrigin: "left bottom",
        background: C.orange, color: C.ink, borderRadius: 10, padding: "10px 16px", fontFamily: MONO, fontWeight: 700, fontSize: 25, lineHeight: 1.3 }}>
        jaw open = voice loudness
        <div style={{ fontFamily: HEAVY, fontSize: 52 }}>{Math.round(clamp01(e) * 100)}%</div>
      </div>
      {/* loudness meter */}
      <div style={{ position: "absolute", left: 108, top: 560, width: 40, height: 700, background: C.panel, border: `2px solid ${C.line}`, borderRadius: 8, overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${clamp01(e / 1.1) * 100}%`, background: `linear-gradient(0deg, ${C.cyan}, ${C.orange})` }} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1270, width: 140, textAlign: "center", fontFamily: MONO, fontSize: 18, color: C.grey }}>RMS</div>
      {/* envelope sparkline + frame counter */}
      <svg width={720} height={90} style={{ position: "absolute", left: 180, top: 1320 - 30 }}>
        <polyline fill="none" stroke={C.cyan} strokeWidth={3}
          points={Array.from({ length: 60 }, (_, k) => `${k * 12},${80 - (GOLF[Math.max(0, i - 59 + k)] ?? 0) * 60}`).join(" ")} />
      </svg>
      <div style={{ position: "absolute", right: 70, top: 500 - 56, fontFamily: MONO, fontSize: f >= every ? 44 : 30, fontWeight: 700, color: f >= every ? C.orange : C.paper,
        transform: `scale(${f >= every ? back(f, every, 8) : 1})`, transformOrigin: "right center" }}>
        FRAME {frameNo} <span style={{ color: C.grey, fontSize: 22 }}>@30fps</span>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ beat 6: auto-duck */

const venvS = (f: number) => {
  let s = 0;
  for (let k = -2; k <= 2; k++) s += env(f + k);
  return clamp01(s / 5);
};
export const AutoDuck: React.FC<{ f: number }> = ({ f }) => {
  const a = S(6) - 6;
  const X = 80, Wd = 920, span = 90;
  const xs = Array.from({ length: span }, (_, k) => k);
  const music = (fr: number) => (0.55 + 0.35 * Math.abs(Math.sin(fr * 0.42)) * (0.6 + 0.4 * rnd(fr))) * (1 - 0.6 * venvS(fr));
  const duck = Math.round(60 * venvS(f));
  const code1 = "music *= 1 - 0.6 * voice";
  const code2 = "music -= band(0.7-4kHz) * 0.6 * voice";
  return (
    <>
      <Header f={f} a={a} n="04" title="AUTO-DUCK" tag="THE MIX MAKES ROOM FOR WORDS" />
      {[
        ["VOICE", C.cyan, (fr: number) => env(fr), 560],
        ["MUSIC", C.orange, music, 800],
      ].map(([label, color, fn, y]) => (
        <Panel key={label as string} x={50} y={y as number} w={980} h={210}>
          <div style={{ position: "absolute", left: 18, top: 12, fontFamily: MONO, fontSize: 22, color: color as string, letterSpacing: 3 }}>{label as string}</div>
          <svg width={980} height={210} style={{ position: "absolute", left: -50 + 0, top: 0 }}>
            {xs.map((k) => {
              const fr = f - span / 2 + k;
              const v = (fn as (n: number) => number)(fr);
              const h = 4 + clamp01(v) * 80;
              return <rect key={k} x={X + (k / span) * Wd} y={110 - h} width={7} height={h * 2} rx={3} fill={color as string} opacity={k <= span / 2 ? 1 : 0.35} />;
            })}
            <line x1={X + Wd / 2} x2={X + Wd / 2} y1={0} y2={210} stroke="#fff" strokeWidth={2} />
          </svg>
        </Panel>
      ))}
      {/* live duck readout */}
      <div style={{ position: "absolute", left: 640, top: 1020, width: 390, height: 90, borderRadius: 12, background: duck > 10 ? C.orange : C.panel, border: `2px solid ${C.orange}`,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontSize: 48, color: duck > 10 ? C.ink : C.orange, opacity: ramp(f, a + 8, 8) }}>
        MUSIC −{duck}%
      </div>
      <Panel x={50} y={1130} w={980} h={150} title="make-audio.py">
        <div style={{ padding: "10px 24px", fontFamily: MONO, fontSize: 30, lineHeight: 1.4 }}>
          <div style={{ color: C.paper }}>{typed(code1, f, W(6, 0, 3), 40)}</div>
          <div style={{ color: C.paper }}>{f >= W(6, 0, 7) && typed(code2, f, W(6, 0, 7), 50)}</div>
        </div>
      </Panel>
    </>
  );
};

/* ------------------------------------------------------------------ beat 7: glitch check */

export const GlitchCheck: React.FC<{ f: number }> = ({ f }) => {
  const a = S(7) - 6;
  const b = S(8) - 6;
  const pass = W(7, 0, 10);
  const scanned = Math.round(1350 * clamp01((f - a) / (pass - a)));
  const rows = [0, 1, 2];
  const tw = 162, th = 288, gap = 14;
  const scanX = 540;
  return (
    <>
      <Header f={f} a={a} n="05" title="GLITCH CHECK" tag="EVERY FRAME, BEFORE A HUMAN" />
      <div style={{ position: "absolute", left: 0, top: 560, width: 1080, height: 660, overflow: "hidden" }}>
        {rows.map((r) => {
          const speed = [11, 15, 9][r];
          const dir = r % 2 ? 1 : -1;
          const off = ((f - a) * speed * dir) % ((tw + gap) * 40);
          return (
            <div key={r} style={{ position: "absolute", top: r * 220 - 40, left: 0, height: 210, width: 1080, transform: "scale(.72)", transformOrigin: "left top" }}>
              <div style={{ position: "absolute", top: 0, left: dir < 0 ? off : off - (tw + gap) * 20, display: "flex", gap, padding: "16px 0", background: "#05070a",
                borderTop: "10px dashed #2a3440", borderBottom: "10px dashed #2a3440" }}>
                {Array.from({ length: 40 }, (_, k) => {
                  const idx = (k * 7 + r * 13) % 40;
                  return (
                    <div key={k} style={{ position: "relative", width: tw, height: th, flex: "none" }}>
                      <Img src={staticFile(`${DIR}/strip/${String(idx).padStart(2, "0")}.jpg`)} style={{ width: tw, height: th, objectFit: "cover" }} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {/* scanner */}
        <div style={{ position: "absolute", left: scanX - 3, top: 0, width: 6, height: 660, background: f >= pass ? C.green : C.cyan, boxShadow: `0 0 30px 8px ${f >= pass ? C.green : C.cyan}` }} />
        <div style={{ position: "absolute", left: scanX - 160, top: 0, width: 160, height: 660, background: `linear-gradient(90deg, transparent, rgba(79,216,255,.18))` }} />
      </div>
      <div style={{ position: "absolute", left: 50, top: 1240, width: 980, display: "flex", gap: 20, fontFamily: MONO }}>
        <div style={{ flex: 1, background: C.panel, border: `2px solid ${C.line}`, borderRadius: 12, padding: "10px 20px" }}>
          <div style={{ fontSize: 20, color: C.grey }}>FRAMES SCANNED</div>
          <div style={{ fontSize: 46, fontWeight: 700, color: C.paper }}>{scanned.toLocaleString("en-US")}</div>
        </div>
        <div style={{ flex: 1, background: C.panel, border: `2px solid ${f >= pass ? C.green : C.line}`, borderRadius: 12, padding: "10px 20px" }}>
          <div style={{ fontSize: 20, color: C.grey }}>GLITCH FRAMES</div>
          <div style={{ fontSize: 46, fontWeight: 700, color: C.green }}>0</div>
        </div>
      </div>
      {f >= pass && (
        <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", transform: `rotate(-6deg) scale(${slam(f, pass, 7)})`, opacity: 1 - ramp(f, b - 6, 6) }}>
          <span style={{ display: "inline-block", fontFamily: HEAVY, fontSize: 170, color: C.green, border: `12px solid ${C.green}`, padding: "0 40px", borderRadius: 18,
            background: "rgba(10,14,19,.88)" }}>
            PASS
          </span>
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ beat 8: five reels */

const REELS: [string, string, string][] = [
  ["reel-golf.mp4", "LEVEL-UP", "#ff7a2f"],
  ["reel-breakup.mp4", "COMIC POP", "#ffd23f"],
  ["reel-alpha.mp4", "NOIR", "#ff3344"],
  ["reel-dachs.mp4", "STORYBOOK", "#8fe36a"],
  ["reel-napoleon.mp4", "COLLAGE", "#e9d8b4"],
];
export const FiveReels: React.FC<{ f: number }> = ({ f }) => {
  const a = S(8) - 6;
  const one = W(8, 0, 5);
  const pw = 196, ph = 348;
  const conv = ramp(f, one - 2, 10);
  return (
    <>
      <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: HEAVY, fontSize: 92, lineHeight: 1.02, color: C.paper }}>
        <div style={{ transform: `scale(${f < W(8, 0, 0) ? 0 : slam(f, W(8, 0, 0), 7)})` }}>5 REELS.</div>
        <div style={{ color: C.cyan, transform: `scale(${f < W(8, 0, 2) ? 0 : slam(f, W(8, 0, 2), 7)})` }}>5 LOOKS.</div>
      </div>
      {REELS.map(([src, label, col], i) => {
        const t = W(8, 0, 0) + i * 3;
        const cx = 540 + (i - 2) * 205;
        const cy = 820 + Math.abs(i - 2) * 30;
        const k = back(f, t, 10);
        return (
          <div key={src} style={{ position: "absolute", left: cx - pw / 2, top: cy, width: pw, height: ph, transform: `rotate(${(i - 2) * 4}deg) scale(${k})`,
            borderRadius: 22, border: "6px solid #000", outline: `3px solid ${f >= one ? C.orange : C.line}`, overflow: "hidden", background: "#000", boxShadow: "0 20px 40px rgba(0,0,0,.6)" }}>
            <Sequence from={a} layout="none">
              <OffthreadVideo src={staticFile(`${DIR}/${src}`)} muted style={{ width: pw, height: ph, objectFit: "cover" }} />
            </Sequence>
            <div style={{ position: "absolute", bottom: 10, left: 0, right: 0, textAlign: "center", opacity: f >= W(8, 0, 2) + i * 2 ? 1 : 0 }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, background: col, color: C.ink, padding: "3px 8px", borderRadius: 6,
                display: "inline-block", transform: `scale(${pop(f, W(8, 0, 2) + i * 2, 7)})` }}>
                {label}
              </span>
            </div>
          </div>
        );
      })}
      {/* converge into one pipeline */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {REELS.map((_, i) => {
          const sx = 540 + (i - 2) * 205, sy = 820 + Math.abs(i - 2) * 30 + ph;
          const ex = 540, ey = 1290;
          const d = `M${sx} ${sy} C ${sx} ${sy + 60}, ${ex} ${ey - 80}, ${ex} ${ey}`;
          return <path key={i} d={d} stroke={C.orange} strokeWidth={5} fill="none" strokeDasharray={400} strokeDashoffset={400 * (1 - conv)} />;
        })}
      </svg>
      {f >= one && (
        <div style={{ position: "absolute", left: 290, top: 1262, width: 500, height: 96, borderRadius: 48, background: C.orange, display: "flex", alignItems: "center",
          justifyContent: "center", fontFamily: HEAVY, fontSize: 52, color: C.ink, transform: `scale(${back(f, one + 4, 9)})`, boxShadow: `0 0 40px ${C.orange}` }}>
          1 PIPELINE
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ beat 9: CTA */

export const Cta: React.FC<{ f: number; handle: string }> = ({ f, handle }) => {
  const a = S(9) - 8;
  const press = W(9, 0, 3) + 6;
  const prog = clamp01((f - (a + 10)) / 110);
  const cur = interpolate(f, [a + 10, press - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Panel x={70} y={380} w={940} h={210} title="studio — zsh">
        <div style={{ padding: "14px 26px", fontFamily: MONO, fontSize: 30, lineHeight: 1.5 }}>
          <div style={{ color: C.paper }}>{typed("$ studio next-reel", f, a + 4, 40)}</div>
          {f >= a + 22 && (
            <div style={{ color: C.cyan, display: "flex", alignItems: "center", gap: 14 }}>
              building
              <div style={{ width: 460, height: 22, border: `2px solid ${C.cyan}`, borderRadius: 4 }}>
                <div style={{ width: `${Math.min(92, prog * 92)}%`, height: "100%", background: C.cyan }} />
              </div>
              {Math.round(Math.min(92, prog * 92))}%
            </div>
          )}
        </div>
      </Panel>
      <div style={{ position: "absolute", left: 110, top: 720, width: 860, borderRadius: 30, background: C.paper, padding: "40px 40px 44px", boxSizing: "border-box",
        transform: `scale(${back(f, a + 2, 12)})`, boxShadow: `0 0 0 6px ${C.orange}, 0 30px 80px rgba(0,0,0,.6)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: HEAVY, fontSize: 46, color: C.orange, border: `5px solid ${C.orange}` }}>
            MBM
          </div>
          <div>
            <div style={{ fontFamily: HEAVY, fontSize: 46, color: C.ink }}>{handle}</div>
            <div style={{ fontFamily: MONO, fontSize: 25, color: "#4a5866" }}>AI reels, built in code</div>
          </div>
        </div>
        <div style={{ marginTop: 34, height: 100, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontSize: 50,
          background: f >= press ? "#d9e0e6" : C.orange, color: C.ink, transform: `scale(${f >= press ? lerp(0.94, 1, ramp(f, press, 6)) : 1})` }}>
          {f >= press ? "FOLLOWING ✓" : "FOLLOW"}
        </div>
      </div>
      {/* cursor */}
      <svg width={70} height={90} style={{ position: "absolute", left: lerp(900, 560, cur), top: lerp(1500, 1118, cur), opacity: ramp(f, a + 10, 6) }}>
        <path d="M6 4 L6 70 L24 54 L38 84 L50 78 L36 50 L60 50 Z" fill="#fff" stroke="#000" strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", top: 1220, width: "100%", textAlign: "center", fontFamily: HEAVY, fontSize: 64, color: C.paper, opacity: ramp(f, press + 4, 8),
        transform: `translateY(${(1 - ramp(f, press + 4, 8)) * 30}px)` }}>
        WATCH THE <span style={{ color: C.orange }}>NEXT BUILD</span>
      </div>
    </>
  );
};
