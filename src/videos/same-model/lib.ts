import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const DURATION = Math.round(timing.duration * FPS);
export const DIR = "videos/same-model";

/** "Infinite canvas": a dark node-graph workspace. Accents are the socket colours of a node editor. */
export const C = {
  bg: "#0e0f12",
  bg2: "#15171c",
  dot: "#2a2e37",
  node: "#23262d",
  nodeHi: "#2b2f38",
  head: "#30343e",
  edge: "#3a3f4b",
  text: "#e8eaf0",
  dim: "#8b92a3",
  faint: "#555c6b",
  model: "#b39ddb",
  clip: "#ffd500",
  vae: "#ff6e6e",
  cond: "#ffa931",
  latent: "#ff9cf9",
  image: "#64b5f6",
  control: "#00d78d",
  red: "#ff4d5e",
  slopA: "#8a5cff",
  slopB: "#ff7a59",
};
export const DISPLAY = "Unbounded, 'Arial Black', sans-serif";
export const UI = "Inter, Arial, sans-serif";
export const MONO = "'IBM Plex Mono', monospace";

type Word = { w: string; t: number };
export type Seg = { beat: number; seg: number; text: string; start: number; end: number; words: Word[] };
export const SEGMENTS = timing.segments as Seg[];
export const ENVELOPE = timing.envelope as number[];

const find = (b: number, s: number) => {
  const x = SEGMENTS.find((v) => v.beat === b && v.seg === s);
  if (!x) throw new Error(`no segment ${b}.${s}`);
  return x;
};
export const S = (b: number, s = 0) => Math.round(find(b, s).start * FPS);
export const E = (b: number, s = 0) => Math.round(find(b, s).end * FPS);
/** Frame of word i in segment b.s. */
export const W = (b: number, s: number, i: number) => {
  const x = find(b, s);
  return Math.round(x.words[Math.min(i, x.words.length - 1)].t * FPS);
};
/** Scene boundaries: each beat's scene starts a few frames before its first word. */
export const SCENE = (b: number) => (b === 0 ? 0 : b >= 8 ? DURATION + 30 : S(b) - 8);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, d = 12, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
export const win = (f: number, a: number, b: number, i = 8, o = 8) => Math.min(ramp(f, a, i), 1 - ramp(f, b - o, o, Easing.in(Easing.cubic)));
export const back = (f: number, a: number, d = 14, k = 1.8) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(k)) });
export const slam = (f: number, a: number, d = 9) => interpolate(f, [a, a + d * 0.55, a + d], [2.0, 0.95, 1], { ...clamp, easing: Easing.out(Easing.quad) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const on = (f: number, a: number, b: number) => f >= a && f < b;
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const typed = (s: string, f: number, a: number, cps = 30) => s.slice(0, Math.max(0, Math.floor(((f - a) / FPS) * cps)));
export const shake = (f: number, hits: number[], amp = 14) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const d = f - h;
    if (d >= 0 && d < 10) {
      const k = amp * Math.exp(-d / 3);
      x += (rnd(h * 7 + d) - 0.5) * 2 * k;
      y += (rnd(h * 13 + d) - 0.5) * 2 * k;
    }
  }
  return { x, y };
};
/** Blinks every 2.4-4.4 s (deterministic). */
const BLINKS: number[] = (() => {
  const out: number[] = [];
  let t = 30;
  for (let i = 0; t < 4000; i++) {
    out.push(t);
    t += 72 + Math.floor(rnd(i + 3) * 60);
  }
  return out;
})();
export const blink = (f: number) => {
  for (const t of BLINKS) {
    const d = f - t;
    if (d >= 0 && d < 6) return [0.5, 1, 1, 0.6, 0.25, 0][d];
    if (t > f) break;
  }
  return 0;
};

/* ---------- the ten styles (money shot) ---------- */
export const STYLES = [
  { id: "01", name: "PHOTO", tint: "#1a1c21" },
  { id: "02", name: "NOIR", tint: "#101010" },
  { id: "03", name: "COMIC", tint: "#2a1530" },
  { id: "04", name: "RISOGRAPH", tint: "#2b2224" },
  { id: "05", name: "BLUEPRINT", tint: "#0a1c3d" },
  { id: "06", name: "PIXEL", tint: "#16222a" },
  { id: "07", name: "ASCII", tint: "#06140c" },
  { id: "08", name: "STAINED GLASS", tint: "#1d140c" },
  { id: "09", name: "OIL PAINT", tint: "#221a12" },
  { id: "10", name: "ENGRAVING", tint: "#1c1b16" },
];
/** Frames where style i (1..9) replaces style i-1: slow first, faster towards the end. */
export const swapFrames = () => {
  const a = E(3, 1) + 6, b = S(3, 3) - 30;
  const n = 9;
  const out: number[] = [];
  // durations shrink geometrically
  const r = 0.86;
  const total = (1 - Math.pow(r, n)) / (1 - r);
  let t = a;
  for (let i = 0; i < n; i++) {
    out.push(Math.round(t));
    t += ((b - a) * Math.pow(r, i)) / total;
  }
  return out;
};
export const styleAt = (f: number) => {
  const sw = swapFrames();
  let i = 0;
  sw.forEach((x, k) => {
    if (f >= x) i = k + 1;
  });
  return i;
};

/** Azat rig landmarks (presenter.png pixels, from src/shared/TalkingHead.tsx AZAT_RIG). */
export const FACE = { eyeY: 316, eyeL: 633, eyeR: 741, mouthX: 690, mouthY: 437, jawY: 600 };
