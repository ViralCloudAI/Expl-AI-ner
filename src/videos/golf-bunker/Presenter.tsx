import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ENVELOPE, TIER_AT, PANEL_H, H } from "./lib";

// Landmarks in presenter.png (1440x1152), measured from the character image.
const IMG = { w: 1440, h: 1152, left: -150, top: 43 };
const MOUTH = { x: 690, y: 437, w: 104 };
const JAW = { x0: 560, x1: 840, y0: 437, y1: 600 };
const EYES = [
  { x: 633, y: 318 },
  { x: 741, y: 315 },
];
const LID_SRC_OFF = 8; // lid skin starts this far above the eyelid box
const LID_SRC_H = 11;

/** Smoothed mouth opening 0..1 from the narration loudness (fast open, slower close). */
const mouthOpen = (f: number) => {
  let v = 0;
  for (let i = Math.max(0, f - 6); i <= f; i++) {
    const e = ENVELOPE[i] ?? 0;
    v = e > v ? v + (e - v) * 0.75 : v + (e - v) * 0.45;
  }
  return Math.min(1, Math.max(0, (v - 0.08) / 0.85));
};

/** Blink amount 0..1: a 5-frame blink on an uneven schedule. */
const blink = (f: number) => {
  const times = [40, 145, 230, 352, 430, 560, 655, 790, 880, 1005, 1100, 1215, 1290];
  for (const t of times) {
    const d = f - t;
    if (d >= 0 && d < 6) return [0.5, 1, 1, 0.6, 0.25, 0][d];
  }
  return 0;
};

export const Presenter: React.FC = () => {
  const f = useCurrentFrame();
  const open = mouthOpen(f);
  const drop = open * 12; // jaw travel in px
  // Body motion: slow sway, breathing, a little energy with speech, a nod on each tier.
  const sway = Math.sin(f / 47) * 0.9 + Math.sin(f / 23) * 0.35;
  const breathe = Math.sin(f / 38) * 3;
  const talkBob = open * 4;
  let nod = 0;
  for (const t of TIER_AT) {
    const d = f - t;
    if (d >= 0 && d < 18) nod += Math.sin((d / 18) * Math.PI) * 10;
  }
  const b = blink(f);

  const layer: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: IMG.w, height: IMG.h };
  return (
    <AbsoluteFill style={{ top: PANEL_H, height: H - PANEL_H, overflow: "hidden" }}>
      {/* backdrop: dark seamless with a soft key behind the head */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 520px 460px at 540px 380px, #2a2a30 0%, #16161a 55%, #0c0c0e 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: IMG.left,
          top: IMG.top + breathe + talkBob + nod,
          width: IMG.w,
          height: IMG.h,
          transformOrigin: `${MOUTH.x}px ${IMG.h}px`,
          transform: `rotate(${sway}deg)`,
        }}
      >
        <Img src={staticFile("videos/golf-bunker/presenter.png")} style={layer} />
        {/* mouth interior, revealed as the jaw drops */}
        <div
          style={{
            position: "absolute",
            left: MOUTH.x - (68 + 20 * open) / 2,
            top: MOUTH.y - 1,
            opacity: Math.min(1, drop / 2),
            width: 68 + 20 * open,
            height: drop * 1.15,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at 50% 30%, #2e100d 0%, #120403 70%)",
            filter: "blur(0.7px)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "26%",
              width: "48%",
              top: 0,
              height: Math.min(7, drop * 0.45),
              background: "#b9ae9f",
              borderRadius: "0 0 40% 40%",
              opacity: open > 0.35 ? 0.55 : 0,
            }}
          />
        </div>
        {/* jaw: the same picture below the lip line, shifted down */}
        <Img
          src={staticFile("videos/golf-bunker/presenter.png")}
          style={{
            ...layer,
            transform: `translateY(${drop}px)`,
            clipPath: `polygon(${JAW.x0}px ${JAW.y0 + 6}px, ${MOUTH.x - 50}px ${JAW.y0}px, ${MOUTH.x}px ${JAW.y0 + 2}px, ${MOUTH.x + 50}px ${JAW.y0}px, ${JAW.x1}px ${JAW.y0 + 6}px, ${JAW.x1}px ${JAW.y1 + 40}px, ${JAW.x0}px ${JAW.y1 + 40}px)`,
            WebkitMaskImage: `radial-gradient(ellipse 92px 140px at ${MOUTH.x}px ${JAW.y0 + 40}px, #000 45%, transparent 100%)`,
            maskImage: `radial-gradient(ellipse 92px 140px at ${MOUTH.x}px ${JAW.y0 + 40}px, #000 45%, transparent 100%)`,
          }}
        />
        {/* eyelids: the strip of lid skin above each eye, stretched down over it */}
        {b > 0 &&
          EYES.map((e, i) => {
            const cover = 26 * b;
            const k = Math.max(1, cover / LID_SRC_H);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: e.x - 30,
                  top: e.y - 13,
                  width: 60,
                  height: cover,
                  overflow: "hidden",
                  borderRadius: "0 0 50% 50%",
                  WebkitMaskImage: "radial-gradient(ellipse 50% 90% at 50% 0%, #000 70%, transparent 100%)",
                  maskImage: "radial-gradient(ellipse 50% 90% at 50% 0%, #000 70%, transparent 100%)",
                }}
              >
                <Img
                  src={staticFile("videos/golf-bunker/presenter.png")}
                  style={{
                    position: "absolute",
                    left: -(e.x - 30),
                    top: -(e.y - 13 - LID_SRC_OFF),
                    width: IMG.w,
                    height: IMG.h,
                    transformOrigin: `${e.x}px ${e.y - 13 - LID_SRC_OFF}px`,
                    transform: `scaleY(${k})`,
                  }}
                />
                <div style={{ position: "absolute", left: 4, right: 4, bottom: 0, height: 3, background: "#24170f", borderRadius: 3, filter: "blur(0.8px)" }} />
              </div>
            );
          })}
      </div>
      {/* soft seam into the graphics panel */}
      <AbsoluteFill style={{ height: 60, background: "linear-gradient(#0c0c0e, rgba(12,12,14,0))" }} />
    </AbsoluteFill>
  );
};
