import React from "react";
import { AbsoluteFill, useCurrentFrame, Easing } from "remotion";
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlex } from "@remotion/google-fonts/IBMPlexMono";
import { TalkingHead, AZAT_RIG, Rig } from "../../shared/TalkingHead";
import { C, DIR, DISPLAY, MONO, UI, FPS, DURATION, SEGMENTS, ENVELOPE, STYLES, S, SCENE, ramp, lerp, blink, styleAt, swapFrames } from "./lib";
import { Canvas } from "./canvas";
import { Hook, Template } from "./open";
import { Graph } from "./graph";
import { TenStyles, TenStylesOverlay, Idea, presenterPose, GRID_AT, BIG } from "./styles";
import { Hybrid, Proof, Cta } from "./finale";

loadUnbounded("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
loadInter("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] });
loadPlex("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

export type SameModelProps = { handle: string };
export const SAME_MODEL_DURATION = DURATION;

const BEATS = ["HOOK", "TEMPLATE", "COMFYUI", "10 STYLES", "IDENTITY", "HYBRID", "PROOF", "SETUP"];
const beatAt = (f: number) => {
  let b = 0;
  for (let i = 0; i < 8; i++) if (f >= SCENE(i)) b = i;
  return b;
};

/** The one word per line that carries the point. */
const KEY: Record<string, string> = {
  "0.0": "same", "0.2": "slop?", "1.0": "one-click", "1.3": "face.", "1.4": "rent",
  "2.0": "ComfyUI.", "2.1": "control.", "2.2": "identity.", "2.3": "look.", "2.4": "pose.", "2.5": "repeatable.", "2.6": "rewire",
  "3.2": "Ten", "3.4": "drift.", "4.0": "variable.", "4.1": "constant.", "5.0": "hybrid.", "5.4": "slop.",
  "6.0": "One", "6.2": "craft.", "7.1": "BELIEVE,",
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cur = [...SEGMENTS].reverse().find((s) => t >= s.start - 0.06 && t <= s.end + 0.3);
  if (!cur) return null;
  if (cur.beat === 6 && cur.seg > 0) return null; // shown as kinetic type
  const key = KEY[`${cur.beat}.${cur.seg}`];
  let active = -1;
  cur.words.forEach((w, i) => {
    if (t >= w.t - 0.03) active = i;
  });
  const fade = 1 - ramp(f, Math.round((cur.end + 0.18) * FPS), 4);
  const inK = ramp(f, Math.round(cur.start * FPS) - 2, 4);
  const top = cur.beat === 3 && cur.seg < 3 ? 1185 : 1150;
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top, display: "flex", justifyContent: "center", opacity: fade }}>
      <div style={{ maxWidth: 960, textAlign: "center", padding: "12px 24px 14px", borderRadius: 14, background: "rgba(14,15,18,.84)", border: `2px solid ${C.edge}`,
        fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, lineHeight: 1.25, transform: `translateY(${(1 - inK) * 14}px)` }}>
        {cur.words.map((w, i) => {
          const said = i <= active;
          const isKey = w.w === key;
          const color = isKey && said ? C.cond : i === active ? "#fff" : said ? "#d5d9e2" : "rgba(232,234,240,.28)";
          return (
            <span key={i} style={{ color, display: "inline-block", marginRight: 12, transform: isKey && said ? `scale(${1 + 0.12 * (1 - ramp(f, Math.round(w.t * FPS), 6))})` : undefined }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Top bar: workflow tab + the video's own eight-node progress rail. */
const Hud: React.FC<{ f: number }> = ({ f }) => {
  const b = beatAt(f);
  const x0 = 90, x1 = 990, y = 192;
  const dx = (x1 - x0) / 7;
  const into = Math.min(1, (f - SCENE(b)) / Math.max(1, SCENE(b + 1) - SCENE(b)));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 220, opacity: ramp(f, 4, 10) }}>
      <div style={{ position: "absolute", left: x0, right: 90, top: 122, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 22, color: C.dim }}>
        <span><span style={{ color: C.cond }}>◆</span> same-model.json</span>
        <span style={{ color: C.text, fontWeight: 600 }}>{String(b + 1).padStart(2, "0")} · {BEATS[b]}</span>
      </div>
      <div style={{ position: "absolute", left: x0, top: y - 1, width: x1 - x0, height: 2, background: C.edge }} />
      <div style={{ position: "absolute", left: x0, top: y - 1, width: dx * (b + into), height: 2, background: C.cond, boxShadow: `0 0 8px ${C.cond}` }} />
      {BEATS.map((_, i) => (
        <div key={i} style={{ position: "absolute", left: x0 + i * dx - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: i <= b ? C.cond : C.bg, border: `2px solid ${i <= b ? C.cond : C.edge}`,
          boxShadow: i === b ? `0 0 12px ${C.cond}` : "none" }} />
      ))}
    </div>
  );
};

/** Scene wrapper: the camera pans along the canvas (slide + fade). */
const Shot: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => {
  if (f < a - 1 || f >= b + 8) return null;
  const i = ramp(f, a, 10, Easing.out(Easing.exp));
  const o = ramp(f, b - 2, 9, Easing.in(Easing.cubic));
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(i * 1.4, 1 - o), transform: `translateX(${(1 - i) * 260 - o * 260}px)` }}>{children}</div>;
};

const styleRig = (i: number): Rig => ({ ...AZAT_RIG, src: `style-${STYLES[i].id}.png` });

const Presenter: React.FC<{ f: number }> = ({ f }) => {
  const pose = presenterPose(f);
  const G = GRID_AT();
  const inReveal = f >= S(3, 0) - 10 && f < G;
  const i = inReveal ? styleAt(f) : 0;
  const sw = swapFrames();
  const last = [...sw].reverse().find((x) => f >= x);
  const scan = inReveal && last !== undefined && f - last < 10 ? (f - last) / 10 : -1;
  const sway = Math.sin(f / 47) * 0.5;
  const bob = Math.sin(f / 31) * 3;
  const glowA = lerp(0.35, 0.15, pose.big);
  const head = (rig: Rig, clip?: string) => (
    <div style={{ position: "absolute", left: 0, top: 0, clipPath: clip }}>
      <TalkingHead f={f} env={ENVELOPE} dir={DIR} rig={rig} jawPx={12} blink={blink} />
    </div>
  );
  return (
    <>
      {/* halo */}
      <div style={{ position: "absolute", left: pose.left + 690 * pose.s - 420 * pose.s, top: pose.top + 380 * pose.s - 420 * pose.s, width: 840 * pose.s, height: 840 * pose.s, borderRadius: "50%",
        background: `radial-gradient(circle, ${C.cond} 0%, transparent 65%)`, opacity: glowA * pose.opacity }} />
      <div style={{ position: "absolute", left: pose.left, top: pose.top + bob, width: 1440, height: 1152, transformOrigin: "0 0", transform: `scale(${pose.s}) rotate(${sway}deg)`,
        opacity: pose.opacity, filter: "drop-shadow(0 18px 30px rgba(0,0,0,.55))",
        WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent 99%)", maskImage: "linear-gradient(to bottom, #000 80%, transparent 99%)" }}>
        {scan >= 0 && i > 0 ? (
          <>
            {head(styleRig(i - 1))}
            {head(styleRig(i), `inset(0 0 ${(1 - scan) * 100}% 0)`)}
          </>
        ) : (
          head(styleRig(i))
        )}
      </div>
      {/* the big head leaving for the grid */}
      {f >= G && f < G + 10 && (
        <div style={{ position: "absolute", left: BIG.left, top: BIG.top, width: 1440, height: 1152, transformOrigin: "50% 30%", transform: `scale(${BIG.s * lerp(1, 0.6, ramp(f, G, 10))})`,
          opacity: 1 - ramp(f, G, 9) }}>
          {head(styleRig(9))}
        </div>
      )}
      {/* name tag */}
      <div style={{ position: "absolute", left: 60, top: 1600, opacity: pose.opacity * (1 - pose.big) * ramp(f, 10, 10), fontFamily: MONO, fontSize: 20, color: C.dim }}>
        <span style={{ color: C.cond }}>●</span> presenter · azat
      </div>
    </>
  );
};

export const SameModel: React.FC<SameModelProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const b = beatAt(f);
  const st = b === 3 && f < GRID_AT() ? styleAt(f) : -1;
  const tint = st >= 0 ? STYLES[st].tint : C.bg2;
  const panX = f * 0.6 + b * 400;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: UI }}>
      <Canvas f={f} pan={{ x: panX, y: 0, s: 1 }} tint={tint} />
      <Shot f={f} a={SCENE(0)} b={SCENE(1)}><Hook f={f} /></Shot>
      <Shot f={f} a={SCENE(1)} b={SCENE(2)}><Template f={f} /></Shot>
      <Shot f={f} a={SCENE(2)} b={SCENE(3)}><Graph f={f} /></Shot>
      <Shot f={f} a={SCENE(3)} b={SCENE(4)}><TenStyles f={f} /></Shot>
      <Shot f={f} a={SCENE(4)} b={SCENE(5)}><Idea f={f} /></Shot>
      <Shot f={f} a={SCENE(5)} b={SCENE(6)}><Hybrid f={f} /></Shot>
      <Shot f={f} a={SCENE(6)} b={SCENE(7)}><Proof f={f} /></Shot>
      <Shot f={f} a={SCENE(7)} b={DURATION + 20}><Cta f={f} handle={handle} /></Shot>
      <Presenter f={f} />
      <Shot f={f} a={SCENE(3)} b={SCENE(4)}><TenStylesOverlay f={f} /></Shot>
      <Hud f={f} />
      <Captions f={f} />
      {/* fine film grain-free scanline sheen to tie layers together */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,.012) 0 1px, transparent 1px 3px)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
