import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const DURATION = Math.round(timing.duration * FPS);
export const DIR = "videos/napoleon";

/** Paper-collage palette. */
export const C = {
  paper: "#f3e9d2",
  kraft: "#d8c3a0",
  ink: "#2b211b",
  sky: "#bcdbe4",
  sky2: "#e8efe0",
  mount: "#7f93ab",
  mount2: "#9aabbf",
  snow: "#fbfaf4",
  hill: "#a9c46c",
  hill2: "#8fb35a",
  grass: "#7fa84a",
  grassD: "#5f8a34",
  soil: "#8a5a3a",
  soilD: "#6e452b",
  ditch: "#2e1d13",
  stone: "#c9b597",
  roof: "#b4533a",
  red: "#d9402f",
  marker: "#e0322b",
  gold: "#e9b949",
  apricot: "#f3a03c",
  skin: "#d9a57e",
};
export const TITLE = "'Archivo Black', Impact, sans-serif";
export const FAT = "'Abril Fatface', Georgia, serif";
export const TYPE = "'Special Elite', 'Courier Prime', monospace";
export const MARKER = "'Permanent Marker', cursive";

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

/** Stop-motion: puppets move on twos. */
export const twos = (f: number) => f - (f % 2);
/** Small per-twos jitter for a paper puppet (seeded by k). */
export const jit = (f: number, k: number, amt = 1.5) => (rnd(Math.floor(f / 2) * 7 + k) - 0.5) * 2 * amt;
/** Jagged (torn / hand-cut) closed path through points, each edge split into n wobbly pieces. */
export const torn = (pts: [number, number][], n = 6, amp = 4, seed = 1) => {
  let d = "";
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const x = p[0] + (q[0] - p[0]) * t + (k ? (rnd(seed * 97 + i * 13 + k) - 0.5) * 2 * amp : 0);
      const y = p[1] + (q[1] - p[1]) * t + (k ? (rnd(seed * 89 + i * 17 + k + 5) - 0.5) * 2 * amp : 0);
      d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
  });
  return d + "Z";
};
