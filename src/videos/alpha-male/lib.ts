import { interpolate, Easing } from "remotion";
import timing from "./timing.json";
import type { Rig } from "../../shared/TalkingHead";

export const FPS = 30;
export const DURATION = Math.round(timing.duration * FPS);
export const DIR = "videos/alpha-male";

/** "Sigma edit" noir: near-black, bone white, blood red, a little gold for the crown. */
export const C = {
  bg: "#0b0b0d",
  bg2: "#17171b",
  bone: "#f2ede4",
  grey: "#8d8a86",
  dim: "#3a3a40",
  red: "#e10600",
  red2: "#ff3b2f",
  gold: "#ffc531",
  bear: "#6b4527",
  bearD: "#4a2f1a",
  bearL: "#c99a66",
};
export const DISPLAY = "Anton, Impact, sans-serif";
export const COND = "Oswald, Arial Narrow, sans-serif";
export const MONO = "'Space Mono', monospace";

export const ALPHA_RIG: Rig = {
  src: "presenter.png",
  w: 1080,
  h: 1446,
  mouth: { x: 540, y: 737 },
  jaw: { x0: 395, x1: 685, y0: 737, y1: 990 },
  eyes: [
    { x: 441, y: 488 },
    { x: 650, y: 486 },
  ],
  mouthW: 120,
  mouthHalf: 88,
  mask: { rx: 175, ry: 270, dy: 70 },
  eye: { w: 100, top: 17, cover: 36, lidOff: 10, lidH: 12 },
};

type Word = { w: string; t: number };
export type Seg = { beat: number; seg: number; voice: string; text: string; start: number; end: number; words: Word[] };
export const SEGMENTS = timing.segments as Seg[];
export const ENVELOPE = timing.envelope as number[];

export const seg = (b: number, s: number) => {
  const x = SEGMENTS.find((v) => v.beat === b && v.seg === s);
  if (!x) throw new Error(`no segment ${b}.${s}`);
  return { start: Math.round(x.start * FPS), end: Math.round(x.end * FPS) };
};
export const S = (b: number, s: number) => seg(b, s).start;
export const E = (b: number, s: number) => seg(b, s).end;
export const beatStart = (b: number) => S(b, 0);
export const beatEnd = (b: number) => Math.round(SEGMENTS.filter((v) => v.beat === b).pop()!.end * FPS);
/** Frame of word i in segment b.s (from the aligned word timing). */
export const W = (b: number, s: number, i: number) => {
  const x = SEGMENTS.find((v) => v.beat === b && v.seg === s)!;
  return Math.round(x.words[Math.min(i, x.words.length - 1)].t * FPS);
};

/** Mouth envelope for one voice only (zero while someone else talks). */
export const envFor = (voices: string[]) =>
  ENVELOPE.map((v, i) => {
    const t = i / FPS;
    const s = SEGMENTS.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
    return s && voices.includes(s.voice) ? v : 0;
  });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, d = 12, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
/** 0 -> 1 -> 0 window: in over `i` frames at a, out over `o` frames ending at b. */
export const win = (f: number, a: number, b: number, i = 8, o = 8) => Math.min(ramp(f, a, i), 1 - ramp(f, b - o, o, Easing.in(Easing.cubic)));
export const slam = (f: number, a: number, d = 9) => interpolate(f, [a, a + d * 0.55, a + d], [2.4, 0.94, 1], { ...clamp, easing: Easing.out(Easing.quad) });
export const pop = (f: number, a: number, d = 10) => interpolate(f, [a, a + d * 0.6, a + d], [0, 1.14, 1], clamp);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const on = (f: number, a: number, b: number) => f >= a && f < b;
/** Deterministic pseudo-random in [0,1). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
