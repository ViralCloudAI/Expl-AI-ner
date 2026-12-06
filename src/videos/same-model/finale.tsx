import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, Easing } from "remotion";
import { C, DIR, DISPLAY, MONO, UI, FPS, S, E, W, SCENE, SEGMENTS, ramp, back, slam, lerp, typed, on } from "./lib";
import { Chip, Cursor } from "./canvas";

/* ------------------------------------------------------------------ beat 5: hybrid = real + AI + code, exploded and collapsed */

const PW = 540, PH = 720;

const Layer: React.FC<{ z: number; show: number; children: React.ReactNode; border: string; flat: number }> = ({ z, show, children, border, flat }) => (
  <div style={{ position: "absolute", left: -PW / 2, top: -PH / 2, width: PW, height: PH, transform: `translateZ(${z}px)`, opacity: show, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", border: `3px solid ${border}`, boxShadow: flat < 0.5 ? `0 0 30px ${border}55` : "none",
      background: flat < 0.99 ? "rgba(20,22,27,.35)" : "transparent" }}>
      {children}
    </div>
  </div>
);

export const Hybrid: React.FC<{ f: number }> = ({ f }) => {
  const a = SCENE(5);
  const tReal = S(5, 1) - 2, tAI = S(5, 2) - 2, tCode = S(5, 3) - 2, tFlat = S(5, 4);
  const flat = ramp(f, tFlat, 20, Easing.inOut(Easing.cubic));
  const rx = lerp(56, 0, flat), rz = lerp(-34, 0, flat), gapZ = lerp(150, 0, flat);
  const flash = on(f, tFlat + 20, tFlat + 26) ? 1 - (f - tFlat - 20) / 6 : 0;
  const kb = (f - tReal) / FPS;
  const labels: [string, string, string, number, number][] = [
    ["REAL", "photos + footage", C.control, tReal, 860],
    ["AI", "character + voice", C.model, tAI, 640],
    ["CODE", "type, motion, sound", C.cond, tCode, 420],
  ];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", opacity: ramp(f, a, 8) * (1 - ramp(f, tReal - 4, 6)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 120, color: C.text, transform: `scale(${slam(f, W(5, 0, 2), 9)})` }}>HYBRID</div>
      </div>
      <div style={{ position: "absolute", left: 560, top: 690, perspective: 2200, transformStyle: "preserve-3d" }}>
        <div style={{ transformStyle: "preserve-3d", transform: `scale(${lerp(0.78, 0.98, flat)}) rotateX(${rx}deg) rotateZ(${rz}deg)` }}>
          <Layer z={-gapZ} show={ramp(f, tReal, 10)} border={C.control} flat={flat}>
            <Img src={staticFile(`${DIR}/real-paddock.jpg`)} style={{ position: "absolute", height: PH, left: -260 - kb * 18, top: 0, transform: `scale(${1.05 + kb * 0.01})` }} />
          </Layer>
          <Layer z={0} show={ramp(f, tAI, 10)} border={C.model} flat={flat}>
            <Img src={staticFile(`${DIR}/presenter.png`)} style={{ position: "absolute", width: 1440 * 0.52, left: -(690 * 0.52 - PW / 2) - 60, top: PH - 1152 * 0.52 + 40 }} />
          </Layer>
          <Layer z={gapZ} show={ramp(f, tCode, 10)} border={C.cond} flat={flat}>
            <div style={{ position: "absolute", left: 26, top: 30, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.6)",
              transform: `translateX(${(1 - ramp(f, tCode + 2, 10)) * -300}px)` }}>EPISODE 2</div>
            <div style={{ position: "absolute", left: 26, top: 92, width: 230 * ramp(f, tCode + 6, 10), height: 8, background: C.cond }} />
            <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M420 200 C470 260 470 320 420 370" stroke="#fff" strokeWidth={7} fill="none" strokeDasharray={`${300 * ramp(f, tCode + 10, 12)} 400`} strokeLinecap="round" />
              <path d="M405 355 L420 372 L440 358" stroke="#fff" strokeWidth={7} fill="none" opacity={ramp(f, tCode + 20, 4)} strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, padding: "10px 16px", borderRadius: 10, background: "rgba(14,15,18,.85)", fontFamily: DISPLAY, fontWeight: 700,
              fontSize: 26, color: "#fff", textAlign: "center", opacity: ramp(f, tCode + 14, 6) }}>
              the <span style={{ color: C.cond }}>horse</span> said no
            </div>
          </Layer>
        </div>
        {flash > 0 && <div style={{ position: "absolute", left: -PW / 2, top: -PH / 2, width: PW, height: PH, background: "#fff", opacity: flash * 0.8, borderRadius: 18 }} />}
      </div>
      {/* layer labels (screen space) */}
      {labels.map(([k, v, c, t, y]) => (
        <div key={k} style={{ position: "absolute", left: 40, top: y, opacity: (f < t ? 0 : 1) * (1 - flat), transform: `translateX(${(1 - back(f, t, 10)) * -200}px)` }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 52, color: c, lineHeight: 1 }}>{k}</div>
          <div style={{ fontFamily: MONO, fontSize: 20, color: C.dim, marginTop: 4 }}>{v}</div>
        </div>
      ))}
      {f >= tFlat + 22 && (
        <div style={{ position: "absolute", top: 1070, width: "100%", display: "flex", justifyContent: "center", gap: 12, transform: `scale(${back(f, tFlat + 22, 10)})` }}>
          <Chip color={C.control}>REAL</Chip>
          <Chip color={C.model}>+ AI</Chip>
          <Chip color={C.cond}>+ CODE</Chip>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ beat 6: five reels, one pipeline, then the idea */

const REELS: [string, string][] = [
  ["reel-golf.mp4", "LADDER"],
  ["reel-breakup.mp4", "COMIC"],
  ["reel-alpha.mp4", "NOIR"],
  ["reel-dachs.mp4", "STORYBOOK"],
  ["reel-napoleon.mp4", "COLLAGE"],
];

const Kinetic: React.FC<{ f: number; b: number; s: number; lines: string[]; hot: string[]; color: string; size: number; dimAt?: number }> = ({ f, b, s, lines, hot, color, size, dimAt }) => {
  const seg = SEGMENTS.find((x) => x.beat === b && x.seg === s)!;
  let idx = 0;
  const dim = dimAt ? ramp(f, dimAt, 10) : 0;
  return (
    <div style={{ opacity: lerp(1, 0.3, dim) }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: "flex", gap: 22, justifyContent: "flex-start" }}>
          {ln.split(" ").map((w) => {
            const t = Math.round(seg.words[Math.min(idx++, seg.words.length - 1)].t * FPS);
            const isHot = hot.includes(w.replace(/[.,]/g, ""));
            return (
              <span key={w + idx} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 1.08, color: isHot ? C.cond : color, opacity: f < t - 1 ? 0.08 : 1,
                transform: `translateY(${(1 - ramp(f, t - 1, 6)) * 30}px)`, display: "inline-block" }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Proof: React.FC<{ f: number }> = ({ f }) => {
  const a = SCENE(6);
  const tFive = W(6, 0, 0), tLooks = W(6, 0, 2), tOne = W(6, 0, 4), out = S(6, 1) - 8;
  const pw = 188, ph = 334, gap = 15, x0 = (1080 - (pw * 5 + gap * 4)) / 2, y0 = 290;
  const hub = { x: 540, y: 860 };
  const reelsOut = ramp(f, out, 10, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {f < out + 12 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-reelsOut * 900}px)`, opacity: 1 - reelsOut }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            {REELS.map((_, i) => {
              const sx = x0 + i * (pw + gap) + pw / 2, sy = y0 + ph + 52;
              const t = ramp(f, tOne + i, 12);
              const d = `M${sx} ${sy} C${sx} ${sy + 120} ${hub.x} ${hub.y - 140} ${hub.x} ${hub.y - 34}`;
              return <path key={i} d={d} stroke={C.cond} strokeWidth={5} fill="none" strokeDasharray={`${420 * t} 600`} opacity={0.9} />;
            })}
          </svg>
          {REELS.map(([src, name], i) => {
            const t = tFive + i * 3;
            return (
              <div key={src} style={{ position: "absolute", left: x0 + i * (pw + gap), top: y0, width: pw, transform: `scale(${back(f, t, 12)})`, opacity: f < t ? 0 : 1 }}>
                <div style={{ width: pw, height: ph, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.edge}`, background: "#000" }}>
                  <Sequence from={t} layout="none">
                    <OffthreadVideo src={staticFile(`${DIR}/${src}`)} muted style={{ width: pw, height: ph, objectFit: "cover" }} />
                  </Sequence>
                </div>
                <div style={{ marginTop: 10, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 18, color: f >= tLooks + i * 2 ? C.cond : C.dim }}>{name}</div>
              </div>
            );
          })}
          {f >= tOne && (
            <div style={{ position: "absolute", left: hub.x - 230, top: hub.y - 34, width: 460, height: 76, borderRadius: 14, background: C.node, border: `3px solid ${C.cond}`,
              boxShadow: `0 0 30px ${C.cond}66`, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: UI, fontWeight: 700, fontSize: 28, color: C.text,
              transform: `scale(${back(f, tOne + 8, 10)})` }}>
              <span style={{ width: 14, height: 14, borderRadius: 7, background: C.cond }} /> one pipeline
            </div>
          )}
        </div>
      )}
      {f >= out && (
        <div style={{ position: "absolute", left: 70, top: 300 }}>
          <Kinetic f={f} b={6} s={1} lines={["THE MODEL IS", "THE SAME FOR", "EVERYONE."]} hot={[]} color={C.dim} size={74} dimAt={S(6, 2) - 4} />
          <div style={{ height: 40 }} />
          <Kinetic f={f} b={6} s={2} lines={["THE CONTROL", "YOU ADD BEFORE", "THE CALL IS", "THE CRAFT."]} hot={["CONTROL", "CRAFT"]} color={C.text} size={82} />
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ beat 7: CTA */

export const Cta: React.FC<{ f: number; handle: string }> = ({ f, handle }) => {
  const a = SCENE(7);
  const tType = W(7, 1, 1) - 2, tSend = E(7, 1) - 10, tGuide = tSend + 10;
  const word = "MAKE BELIEVE";
  const txt = typed(word, f, tType, 22);
  const sent = f >= tSend + 3;
  const sendP = { x: 920, y: 548 };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", top: 236, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: C.text, transform: `translateY(${(1 - ramp(f, a, 12)) * 40}px)`, opacity: ramp(f, a, 10) }}>SAME MODEL.</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: C.cond, transform: `translateY(${(1 - ramp(f, a + 5, 12)) * 40}px)`, opacity: ramp(f, a + 5, 10) }}>
          DIFFERENT PIPELINE.
        </div>
      </div>
      {/* comment composer (generic) */}
      <div style={{ position: "absolute", left: 70, top: 500, width: 940, height: 100, borderRadius: 50, background: "#1b1d22", border: `2px solid ${f >= tType ? C.cond : C.edge}`,
        display: "flex", alignItems: "center", gap: 18, padding: "0 16px", transform: `scale(${back(f, a + 8, 12)})` }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: "linear-gradient(135deg,#3a3f4b,#23262d)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={36} height={36} viewBox="0 0 24 24"><circle cx={12} cy={8} r={4.5} fill={C.dim} /><path d="M3 22 C3 15 21 15 21 22 Z" fill={C.dim} /></svg>
        </div>
        <div style={{ flex: 1, fontFamily: UI, fontWeight: txt ? 800 : 500, fontSize: 38, color: txt && !sent ? C.text : C.faint, letterSpacing: txt ? 1 : 0 }}>
          {sent ? "Add a comment…" : txt || "Add a comment…"}
          {!sent && txt && txt.length < word.length && <span style={{ color: C.cond }}>|</span>}
        </div>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: txt.length === word.length || sent ? C.cond : C.edge, display: "flex", alignItems: "center", justifyContent: "center",
          transform: `scale(${on(f, tSend, tSend + 4) ? 0.85 : 1})` }}>
          <svg width={34} height={34} viewBox="0 0 24 24"><path d="M3 11 L21 3 L13 21 L11 13 Z" fill="#111" /></svg>
        </div>
      </div>
      {/* posted comment */}
      {sent && (
        <div style={{ position: "absolute", left: 90, top: 630, display: "flex", alignItems: "center", gap: 14, opacity: ramp(f, tSend + 3, 6), transform: `translateY(${(1 - ramp(f, tSend + 3, 8)) * -20}px)` }}>
          <div style={{ width: 50, height: 50, borderRadius: 25, background: C.edge }} />
          <div style={{ fontFamily: UI, fontSize: 30, color: C.dim }}>you</div>
          <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 34, color: C.text }}>MAKE BELIEVE</div>
        </div>
      )}
      {/* the guide */}
      {f >= tGuide && (
        <div style={{ position: "absolute", left: 160, top: 720, width: 760, height: 330, borderRadius: 22, background: C.node, border: `3px solid ${C.cond}`, boxShadow: `0 0 40px ${C.cond}55`,
          transform: `translateY(${(1 - back(f, tGuide, 14, 1.3)) * 300}px)`, opacity: ramp(f, tGuide, 6), display: "flex", overflow: "hidden" }}>
          <div style={{ width: 250, background: "#111317", position: "relative" }}>
            <svg width={250} height={330}>
              {[[30, 50, C.model], [30, 150, C.image], [30, 250, C.control], [140, 100, C.cond], [140, 210, C.latent]].map(([x, y, c], i) => (
                <rect key={i} x={x as number} y={y as number} width={80} height={46} rx={8} fill="#23262d" stroke={c as string} strokeWidth={3} />
              ))}
              <path d="M110 73 C130 73 120 123 140 123 M110 173 C130 173 120 123 140 123 M110 273 C130 273 120 233 140 233 M220 123 C240 123 230 233 220 233" stroke={C.cond} strokeWidth={3} fill="none" />
            </svg>
          </div>
          <div style={{ flex: 1, padding: "34px 30px" }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.cond, letterSpacing: 3 }}>FREE</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 50, color: C.text, lineHeight: 1.05, marginTop: 6 }}>SETUP<br />GUIDE</div>
            <div style={{ fontFamily: UI, fontSize: 24, color: C.dim, marginTop: 18, lineHeight: 1.35 }}>Same model.<br />Your pipeline.</div>
          </div>
        </div>
      )}
      {f >= tGuide + 12 && (
        <div style={{ position: "absolute", top: 1080, width: "100%", textAlign: "center", fontFamily: UI, fontWeight: 800, fontSize: 36, color: C.text, opacity: ramp(f, tGuide + 12, 10) }}>
          {handle}
        </div>
      )}
      <Cursor x={lerp(700, sendP.x, ramp(f, tSend - 14, 12))} y={lerp(900, sendP.y, ramp(f, tSend - 14, 12))} f={f} clicks={[tSend]} show={ramp(f, tSend - 16, 6) * (1 - ramp(f, tGuide + 8, 6))} />
    </div>
  );
};
