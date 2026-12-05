import { interpolate, Easing } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const PANEL_H = 960; // top graphics panel; the presenter fills the rest
export const DURATION = Math.ceil(timing.duration * FPS);

export const C = {
  bg: "#0c0c0e",
  wire: "#4a4a52",
  wireDim: "#2c2c32",
  text: "#f2f2f2",
  sand: "#d8b375",
  sandDark: "#b8925a",
  grass: "#3daa58",
  red: "#ff3b3b",
  orange: "#ff8a1f",
  yellow: "#ffd21f",
  green: "#35d46a",
  blue: "#2fa8ff",
  purple: "#a855f7",
};

export const FONT = "Montserrat, Arial, sans-serif";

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
/** Frame each tier lights: the start of the beat's last line ("...you're a ten"). */
export const TIER_AT = [0, 1, 2, 3, 4].map((b) => {
  const last = SEGS.filter((v) => v.beat === b).pop()!;
  return Math.round(last.start * FPS);
});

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
