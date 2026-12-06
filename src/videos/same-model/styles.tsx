import React from "react";
import { Img, staticFile, Easing } from "remotion";
import { C, DIR, DISPLAY, MONO, UI, S, E, W, SCENE, STYLES, FACE, ramp, back, slam, lerp, swapFrames, styleAt } from "./lib";
import { Chip, Lock } from "./canvas";

/* presenter placement: bottom of the frame, or centre stage for the ten-style reveal */
export const BOTTOM = { left: 154, top: 1275, s: 0.56 };
export const BIG = { left: -254, top: 337, s: 1.15 };
export const GRID_AT = () => S(3, 3) - 12;
export const presenterPose = (f: number) => {
  const G = GRID_AT();
  if (f < G) {
    const k = ramp(f, S(3, 0) - 10, 18, Easing.inOut(Easing.cubic));
    return { left: lerp(BOTTOM.left, BIG.left, k), top: lerp(BOTTOM.top, BIG.top, k), s: lerp(BOTTOM.s, BIG.s, k), opacity: 1, big: k };
  }
  const k2 = ramp(f, G + 4, 14);
  return { ...BOTTOM, top: BOTTOM.top + (1 - k2) * 420, opacity: k2, big: 0 };
};

/* ------------------------------------------------------------------ beat 3: one character, ten styles */

const Crosshair: React.FC<{ x: number; y: number; label: string; f: number; at: number; color?: string }> = ({ x, y, label, f, at, color = C.cond }) => {
  const k = back(f, at, 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})` }}>
      <svg width={70} height={70} style={{ display: "block" }}>
        <circle cx={35} cy={35} r={20} stroke={color} strokeWidth={3} fill="none" />
        <path d="M35 4 V22 M35 48 V66 M4 35 H22 M48 35 H66" stroke={color} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 66, top: 22, fontFamily: MONO, fontSize: 17, fontWeight: 700, color, whiteSpace: "nowrap", textShadow: "0 1px 3px #000" }}>{label}</div>
    </div>
  );
};

const cellCrop = { x: 460, y: 120, w: 460, h: 586 };

const FaceCell: React.FC<{ i: number; w: number; style?: React.CSSProperties }> = ({ i, w, style }) => {
  const s = w / cellCrop.w;
  return (
    <div style={{ position: "relative", width: w, height: cellCrop.h * s, overflow: "hidden", borderRadius: 10, background: STYLES[i].tint, ...style }}>
      <Img src={staticFile(`${DIR}/style-${STYLES[i].id}.png`)} style={{ position: "absolute", width: 1440 * s, left: -cellCrop.x * s, top: -cellCrop.y * s }} />
    </div>
  );
};

export const TenStyles: React.FC<{ f: number }> = ({ f }) => {
  const G = GRID_AT();
  const sw = swapFrames();
  const i = styleAt(f);
  const st = STYLES[i];
  const pose = presenterPose(Math.min(f, G - 1));
  const P = (x: number, y: number) => ({ x: pose.left + x * pose.s, y: pose.top + y * pose.s });
  const eL = P(FACE.eyeL, FACE.eyeY), eR = P(FACE.eyeR, FACE.eyeY), m = P(FACE.mouthX, FACE.mouthY + 8);
  const lastSwap = [...sw].reverse().find((x) => f >= x) ?? S(3, 0);
  const scan = f >= sw[0] && f - lastSwap < 10 ? (f - lastSwap) / 10 : -1;
  const headOut = ramp(f, G, 8);
  const lblIn = ramp(f, W(3, 0, 1), 8);
  // grid
  const cw = 196, gap = 10, x0 = (1080 - (cw * 5 + gap * 4)) / 2, rows = [360, 360 + 250 + 34];
  const sc = cw / cellCrop.w;
  const eyeY = (FACE.eyeY - cellCrop.y) * sc, jawY = (FACE.jawY - cellCrop.y) * sc, mouthY = (FACE.mouthY - cellCrop.y) * sc;
  const tEyes = W(3, 3, 3), tJaw = W(3, 3, 7), tZero = W(3, 4, 0);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* giant faint style number behind the head */}
      {f < G + 8 && (
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 520, lineHeight: 1, color: "transparent",
          WebkitTextStroke: `3px ${C.edge}`, opacity: lblIn * (1 - headOut) * 0.8 }}>
          {st.id}
        </div>
      )}
      {/* labels */}
      {f < G + 8 && (
        <div style={{ position: "absolute", top: 228, width: "100%", textAlign: "center", opacity: lblIn * (1 - headOut) }}>
          <div style={{ fontFamily: MONO, fontSize: 24, color: C.dim, letterSpacing: 4 }}>STYLE {st.id} / 10</div>
          <div key={st.id} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 74, color: C.text, transform: `scale(${i > 0 ? slam(f, lastSwap + 2, 8) : 1})`, marginTop: 4 }}>{st.name}</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 14 }}>
            {STYLES.map((s, k) => (
              <div key={s.id} style={{ width: k === i ? 34 : 14, height: 14, borderRadius: 7, background: k <= i ? C.cond : C.edge }} />
            ))}
          </div>
        </div>
      )}
      {/* the grid: all ten, lined up */}
      {f >= G - 2 && (
        <div style={{ position: "absolute", inset: 0 }}>
          {STYLES.map((s, k) => {
            const r = Math.floor(k / 5), c = k % 5;
            const t = G + k * 2;
            return (
              <div key={s.id} style={{ position: "absolute", left: x0 + c * (cw + gap), top: rows[r], transform: `scale(${back(f, t, 10)})`, opacity: f < t ? 0 : 1 }}>
                <FaceCell i={k} w={cw} style={{ border: `2px solid ${C.edge}` }} />
                <div style={{ fontFamily: MONO, fontSize: 15, color: C.dim, marginTop: 6, textAlign: "center" }}>{s.name}</div>
              </div>
            );
          })}
          {rows.map((ry) => (
            <React.Fragment key={ry}>
              {[{ y: eyeY, t: tEyes, c: C.cond, l: "EYES" }, { y: mouthY, t: tJaw - 4, c: C.control, l: "MOUTH" }, { y: jawY, t: tJaw, c: C.image, l: "JAW" }].map((L) =>
                f >= L.t ? (
                  <React.Fragment key={L.l}>
                    <div style={{ position: "absolute", left: 20, top: ry + L.y - 2, width: 1040 * ramp(f, L.t, 12), height: 4, background: L.c, boxShadow: `0 0 12px ${L.c}` }} />
                    {ry === rows[0] && <div style={{ position: "absolute", right: 24, top: ry + L.y - 30, fontFamily: MONO, fontWeight: 700, fontSize: 18, color: L.c, opacity: ramp(f, L.t + 8, 6) }}>{L.l}</div>}
                  </React.Fragment>
                ) : null,
              )}
            </React.Fragment>
          ))}
          {f >= tZero && (
            <div style={{ position: "absolute", top: 940, width: "100%", textAlign: "center", transform: `scale(${slam(f, tZero, 9)})` }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, color: C.text, letterSpacing: 2 }}>
                ZERO <span style={{ color: C.cond }}>DRIFT</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/** Drawn above the presenter: the swap scan line, landmark crosshairs and the lock chips. */
export const TenStylesOverlay: React.FC<{ f: number }> = ({ f }) => {
  const G = GRID_AT();
  const sw = swapFrames();
  const pose = presenterPose(Math.min(f, G - 1));
  const P = (x: number, y: number) => ({ x: pose.left + x * pose.s, y: pose.top + y * pose.s });
  const eL = P(FACE.eyeL, FACE.eyeY), eR = P(FACE.eyeR, FACE.eyeY), m = P(FACE.mouthX, FACE.mouthY + 8);
  const lastSwap = [...sw].reverse().find((x) => f >= x) ?? S(3, 0);
  const scan = f >= sw[0] && f - lastSwap < 10 ? (f - lastSwap) / 10 : -1;
  const headOut = ramp(f, G, 8);
  if (f >= G + 8) return null;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* scan line on a style swap (the head itself is drawn by the main presenter layer) */}
      {scan >= 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: pose.top + scan * 1152 * pose.s - 3, height: 6, background: "#fff", boxShadow: `0 0 30px 10px ${C.cond}`, opacity: 1 - scan * 0.4 }} />
      )}
      {/* landmarks: never move */}
      {f >= S(3, 0) + 4 && f < G + 8 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - headOut }}>
          <Crosshair x={eL.x} y={eL.y} label="" f={f} at={S(3, 0) + 6} />
          <Crosshair x={eR.x} y={eR.y} label="EYES" f={f} at={S(3, 0) + 8} />
          <Crosshair x={m.x} y={m.y} label="MOUTH" f={f} at={S(3, 0) + 10} />
          <div style={{ position: "absolute", left: 60, top: 1050, transform: `scale(${back(f, E(3, 1), 10)})`, transformOrigin: "left center" }}>
            <Chip color={C.cond}><Lock size={20} /> IDENTITY LOCKED</Chip>
          </div>
          <div style={{ position: "absolute", right: 60, top: 1050, transform: `scale(${back(f, E(3, 1) + 4, 10)})`, transformOrigin: "right center" }}>
            <Chip color={C.control}>LANDMARK Δ 0 px</Chip>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ beat 4: style is a variable, identity is a constant */

export const Idea: React.FC<{ f: number }> = ({ f }) => {
  const a = SCENE(4);
  const tVar = W(4, 0, 4), tConst = W(4, 1, 4), tBrand = S(4, 2);
  const collapse = ramp(f, tBrand + 4, 18, Easing.inOut(Easing.cubic));
  const spin = Math.floor(f / 3) % 10;
  const cw = 300, ch = cellCrop.h * (cw / cellCrop.w);
  const eyeY = (FACE.eyeY - cellCrop.y) * (cw / cellCrop.w);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* STYLE = variable */}
      <div style={{ position: "absolute", left: 70, top: 250, display: "flex", alignItems: "center", gap: 22, opacity: ramp(f, a, 8) }}>
        <span style={{ fontFamily: MONO, fontSize: 34, color: C.dim }}>style</span>
        <span style={{ fontFamily: MONO, fontSize: 34, color: C.dim }}>=</span>
        <div style={{ width: 430, height: 76, borderRadius: 12, border: `3px solid ${C.model}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY,
          fontWeight: 800, fontSize: 38, color: C.model, overflow: "hidden" }}>
          {STYLES[f >= tBrand + 4 ? 0 : spin].name}
        </div>
        <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 30, color: C.model, transform: `scale(${back(f, tVar, 10)})` }}>VARIABLE</div>
      </div>
      {/* fan of ten */}
      <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: 520, perspective: 1400, perspectiveOrigin: `540px ${eyeY + 60}px` }}>
        {STYLES.map((s, k) => {
          const t = a + k * 2;
          const spread = lerp(1, 0, collapse);
          const x = 540 - cw / 2 + (k - 4.5) * 58 * spread;
          return (
            <div key={s.id} style={{ position: "absolute", left: x, top: 60, transform: `translateZ(${-k * 40 * spread}px) rotateY(${-32 * spread}deg) scale(${back(f, t, 10)})`,
              opacity: f < t ? 0 : k === 0 ? 1 : lerp(1, 0, collapse), zIndex: 10 - k, boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>
              <FaceCell i={k} w={cw} style={{ border: `2px solid ${k === 0 && collapse > 0.5 ? C.cond : C.edge}` }} />
            </div>
          );
        })}
        {/* the pin through every pair of eyes */}
        <div style={{ position: "absolute", left: 30, top: 60 + eyeY - 2, width: 1020 * ramp(f, tConst - 6, 14), height: 4, background: C.cond, boxShadow: `0 0 14px ${C.cond}`, opacity: 1 - collapse }} />
      </div>
      {/* IDENTITY = constant */}
      <div style={{ position: "absolute", left: 70, top: 960, display: "flex", alignItems: "center", gap: 22, opacity: ramp(f, S(4, 1) - 4, 8) }}>
        <span style={{ fontFamily: MONO, fontSize: 34, color: C.dim }}>identity</span>
        <span style={{ fontFamily: MONO, fontSize: 34, color: C.dim }}>=</span>
        <div style={{ width: 300, height: 76, borderRadius: 12, border: `3px solid ${C.cond}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: DISPLAY,
          fontWeight: 800, fontSize: 38, color: C.cond }}>
          AZAT <Lock size={30} t={ramp(f, tConst - 2, 6)} />
        </div>
        <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 30, color: C.cond, transform: `scale(${back(f, tConst, 10)})` }}>CONSTANT</div>
      </div>
    </div>
  );
};
