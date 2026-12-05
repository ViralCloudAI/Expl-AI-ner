import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const DURATION = Math.round(timing.duration * FPS);
export const DIR = "videos/wiener-horse";

/** Storybook pastel palette; Frank is the chestnut from the reference. */
export const C = {
  sky1: "#a9dcff",
  sky2: "#fff1d6",
  hill1: "#b5dc8e",
  hill2: "#94cb6c",
  grass: "#86c35b",
  grass2: "#6fae48",
  wood: "#9a6a43",
  woodD: "#6e4a2c",
  ink: "#4a230f",
  cream: "#fff8ec",
  pink: "#ff8fb1",
  orange: "#ff9a3c",
  yellow: "#ffd35c",
  blue: "#6cc3ff",
  red: "#ff5a5f",
  chest: "#c8632c",
  chestL: "#e08a4f",
  chestD: "#a24d1f",
  mane: "#9b3d16",
  maneL: "#bf5524",
};
export const TITLE = "Chewy, 'Comic Sans MS', cursive";
export const ROUND = "Fredoka, Nunito, sans-serif";
export const HAND = "Caveat, 'Patrick Hand', cursive";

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
