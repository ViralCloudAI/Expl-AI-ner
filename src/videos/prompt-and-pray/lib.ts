import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const DURATION = Math.round(timing.duration * FPS);
export const DIR = "videos/prompt-and-pray";

/** Act 1 is a cheap neon casino; act 2 is a blueprint control room. */
export const C = {
  // casino
  night: "#170530",
  plum: "#3a0b5e",
  magenta: "#ff2bd6",
  neonY: "#ffe14a",
  gold: "#f6b73c",
  goldD: "#9a5b12",
  cherry: "#e0123f",
  slopG1: "#b06bff",
  slopG2: "#ff7ad9",
  // blueprint
  ink: "#0a0e13",
  ink2: "#111821",
  panel: "#151e29",
  line: "#22384a",
  cyan: "#4fd8ff",
  cyanD: "#1d6f8c",
  orange: "#ff5a1f",
  orangeL: "#ff8a4d",
  paper: "#e9eef2",
  grey: "#7d8b99",
  green: "#3dff9a",
  red: "#ff3344",
};
export const MARQUEE = "Bungee, Impact, sans-serif";
export const DISPLAY = "'Space Grotesk', Arial, sans-serif";
export const HEAVY = "'Archivo Black', Impact, sans-serif";
export const MONO = "'JetBrains Mono', monospace";

type Word = { w: string; t: number };
export type Seg = { beat: number; seg: number; voice: string; text: string; start: number; end: number; words: Word[] };
export const SEGMENTS = timing.segments as Seg[];
export const ENVELOPE = timing.envelope as number[];

const find = (b: number, s: number) => {
  const x = SEGMENTS.find((v) => v.beat === b && v.seg === s);
  if (!x) throw new Error(`no segment ${b}.${s}`);
  return x;
};
export const S = (b: number, s = 0) => Math.round(find(b, s).start * FPS);
export const E = (b: number, s = 0) => Math.round(find(b, s).end * FPS);
export const beatStart = (b: number) => S(b, 0);
export const beatEnd = (b: number) => Math.round(SEGMENTS.filter((v) => v.beat === b).pop()!.end * FPS);
/** Frame of word i in segment b.s. */
export const W = (b: number, s: number, i: number) => {
  const x = find(b, s);
  return Math.round(x.words[Math.min(i, x.words.length - 1)].t * FPS);
};
/** Voice loudness at frame f (0..1.2). */
export const env = (f: number) => ENVELOPE[Math.max(0, Math.min(ENVELOPE.length - 1, Math.round(f)))] ?? 0;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, d = 12, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
export const win = (f: number, a: number, b: number, i = 8, o = 8) => Math.min(ramp(f, a, i), 1 - ramp(f, b - o, o, Easing.in(Easing.cubic)));
export const slam = (f: number, a: number, d = 9) => interpolate(f, [a, a + d * 0.55, a + d], [2.2, 0.94, 1], { ...clamp, easing: Easing.out(Easing.quad) });
export const pop = (f: number, a: number, d = 9) => interpolate(f, [a, a + d * 0.6, a + d], [0, 1.15, 1], clamp);
export const back = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const on = (f: number, a: number, b: number) => f >= a && f < b;
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Typewriter: how many characters of `s` show at frame f, starting at a, cps chars/second. */
export const typed = (s: string, f: number, a: number, cps = 40) => s.slice(0, Math.max(0, Math.floor(((f - a) / FPS) * cps)));
/** Decaying screen shake from a list of hit frames. */
export const shake = (f: number, hits: number[], amp = 16) => {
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
/** Frame of the act switch (CRT power-cut in the pause after "Post it anyway."). */
export const CUT = () => E(1, 3) + 3;
export const BLUE = () => CUT() + 10;
