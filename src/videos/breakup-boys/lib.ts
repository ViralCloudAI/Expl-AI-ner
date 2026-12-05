import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const DURATION = Math.ceil(timing.duration * FPS);

export const C = {
  ink: "#141414",
  paper: "#fffaf0",
  yellow: "#ffd93b",
  pink: "#ff3d8b",
  cyan: "#2ec4f1",
  lime: "#9be15d",
  purple: "#9b5de5",
  orange: "#ff8c42",
  red: "#ff2e2e",
};
export const TITLE = "Bangers, Impact, sans-serif";
export const BODY = "Montserrat, Arial, sans-serif";
export const HAND = "'Permanent Marker', cursive";
export const DIR = "videos/breakup-boys";

type Seg = { beat: number; seg: number; text: string; start: number; end: number };
const SEGS = timing.segments as Seg[];

/** Start/end in frames of segment s of beat b (from the narration timing). */
export const seg = (b: number, s: number) => {
  const x = SEGS.find((v) => v.beat === b && v.seg === s);
  if (!x) throw new Error(`no segment ${b}.${s}`);
  return { start: Math.round(x.start * FPS), end: Math.round(x.end * FPS) };
};
export const beatStart = (b: number) => seg(b, 0).start;
export const beatEnd = (b: number) => {
  const last = SEGS.filter((v) => v.beat === b).pop()!;
  return Math.round(last.end * FPS);
};
export const SEGMENTS = SEGS;
/** Animate "on twos" like hand-drawn comics. */
export const twos = (f: number) => f - (f % 2);

export const ENVELOPE = timing.envelope as number[];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0..1 ramp from frame a over d frames, eased. */
export const ramp = (f: number, a: number, d = 12, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
/** Pop-in scale with a little overshoot. */
export const pop = (f: number, a: number, d = 10) =>
  interpolate(f, [a, a + d * 0.6, a + d], [0, 1.12, 1], clamp);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
