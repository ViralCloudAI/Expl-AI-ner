import { Img, staticFile } from "remotion";

/**
 * Code-driven talking head: a cut-out character whose jaw opens with the voice loudness,
 * with blinks. Coordinates are in the presenter image's own pixels (see prep-character.py);
 * the caller positions and scales it.
 */
export type Rig = {
  src: string;
  w: number;
  h: number;
  mouth: { x: number; y: number };
  jaw: { x0: number; x1: number; y0: number; y1: number };
  eyes: { x: number; y: number }[];
};

export const AZAT_RIG: Rig = {
  src: "presenter.png",
  w: 1440,
  h: 1152,
  mouth: { x: 690, y: 437 },
  jaw: { x0: 560, x1: 840, y0: 437, y1: 600 },
  eyes: [
    { x: 633, y: 318 },
    { x: 741, y: 315 },
  ],
};

/** Smoothed mouth opening 0..1 from a per-frame loudness envelope (fast open, slower close). */
export const mouthOpen = (env: number[], f: number) => {
  let v = 0;
  for (let i = Math.max(0, f - 6); i <= f; i++) {
    const e = env[i] ?? 0;
    v = e > v ? v + (e - v) * 0.75 : v + (e - v) * 0.45;
  }
  return Math.min(1, Math.max(0, (v - 0.08) / 0.85));
};

const BLINKS = [40, 145, 230, 352, 430, 560, 655, 790, 880, 1005, 1100, 1215, 1290, 1380];
export const blinkAmount = (f: number) => {
  for (const t of BLINKS) {
    const d = f - t;
    if (d >= 0 && d < 6) return [0.5, 1, 1, 0.6, 0.25, 0][d];
  }
  return 0;
};

export const TalkingHead: React.FC<{ f: number; env: number[]; dir: string; rig?: Rig; jawPx?: number; filter?: string }> = ({
  f,
  env,
  dir,
  rig = AZAT_RIG,
  jawPx = 12,
  filter,
}) => {
  const src = staticFile(`${dir}/${rig.src}`);
  const open = mouthOpen(env, f);
  const drop = open * jawPx;
  const b = blinkAmount(f);
  const { mouth: M, jaw: J } = rig;
  const layer: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: rig.w, height: rig.h };
  const LID_OFF = 8, LID_H = 11;
  return (
    <div style={{ position: "relative", width: rig.w, height: rig.h, filter }}>
      <Img src={src} style={layer} />
      <div
        style={{
          position: "absolute",
          left: M.x - (68 + 20 * open) / 2,
          top: M.y - 1,
          width: 68 + 20 * open,
          height: drop * 1.15,
          opacity: Math.min(1, drop / 2),
          borderRadius: "50%",
          background: "radial-gradient(ellipse at 50% 30%, #2e100d 0%, #120403 70%)",
          filter: "blur(0.7px)",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: "26%", width: "48%", top: 0, height: Math.min(7, drop * 0.45), background: "#b9ae9f", borderRadius: "0 0 40% 40%", opacity: open > 0.35 ? 0.55 : 0 }} />
      </div>
      <Img
        src={src}
        style={{
          ...layer,
          transform: `translateY(${drop}px)`,
          clipPath: `polygon(${J.x0}px ${J.y0 + 6}px, ${M.x - 50}px ${J.y0}px, ${M.x}px ${J.y0 + 2}px, ${M.x + 50}px ${J.y0}px, ${J.x1}px ${J.y0 + 6}px, ${J.x1}px ${J.y1 + 40}px, ${J.x0}px ${J.y1 + 40}px)`,
          WebkitMaskImage: `radial-gradient(ellipse 92px 140px at ${M.x}px ${J.y0 + 40}px, #000 45%, transparent 100%)`,
          maskImage: `radial-gradient(ellipse 92px 140px at ${M.x}px ${J.y0 + 40}px, #000 45%, transparent 100%)`,
        }}
      />
      {b > 0 &&
        rig.eyes.map((e, i) => {
          const cover = 26 * b;
          const k = Math.max(1, cover / LID_H);
          return (
            <div key={i} style={{ position: "absolute", left: e.x - 30, top: e.y - 13, width: 60, height: cover, overflow: "hidden", borderRadius: "0 0 50% 50%",
              WebkitMaskImage: "radial-gradient(ellipse 50% 90% at 50% 0%, #000 70%, transparent 100%)", maskImage: "radial-gradient(ellipse 50% 90% at 50% 0%, #000 70%, transparent 100%)" }}>
              <Img src={src} style={{ position: "absolute", left: -(e.x - 30), top: -(e.y - 13 - LID_OFF), width: rig.w, height: rig.h, transformOrigin: `${e.x}px ${e.y - 13 - LID_OFF}px`, transform: `scaleY(${k})` }} />
              <div style={{ position: "absolute", left: 4, right: 4, bottom: 0, height: 3, background: "#24170f", borderRadius: 3, filter: "blur(0.8px)" }} />
            </div>
          );
        })}
    </div>
  );
};
