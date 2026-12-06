import React from "react";
import { Img, staticFile, Easing, interpolate } from "remotion";
import { C, DIR, DISPLAY, MONO, UI, S, W, SCENE, ramp, back, lerp, rnd, on } from "./lib";
import { Node, Wire, outP, inP, Chip, Lock, Cursor } from "./canvas";

/**
 * Beat 2: an original recreation of a node-graph workflow (core node names and socket types as in ComfyUI;
 * IPAdapter is the widely used custom node). The camera flies node to node as each control is named.
 */
type N = { x: number; y: number; w: number };
const N_: Record<string, N> = {
  ckpt: { x: 40, y: 40, w: 430 },
  ref: { x: 40, y: 300, w: 400 },
  pose: { x: 40, y: 760, w: 400 },
  cnl: { x: 40, y: 1230, w: 430 },
  ipa: { x: 540, y: 300, w: 430 },
  lora: { x: 540, y: 560, w: 430 },
  txt: { x: 540, y: 820, w: 430 },
  acn: { x: 540, y: 1080, w: 430 },
  neg: { x: 540, y: 1340, w: 430 },
  lat: { x: 1040, y: 40, w: 420 },
  ks: { x: 1040, y: 300, w: 420 },
  vae: { x: 1040, y: 820, w: 420 },
  save: { x: 1040, y: 1000, w: 420 },
};
const o = (k: string, i: number) => outP(N_[k].x, N_[k].y, N_[k].w, i);
const n = (k: string, i: number) => inP(N_[k].x, N_[k].y, i);

/** OpenPose-style skeleton preview for the pose node. */
const Pose: React.FC = () => {
  const P = { nose: [188, 70], neck: [188, 128], rs: [118, 140], ls: [258, 140], re: [92, 230], le: [284, 230], reye: [176, 60], leye: [200, 60], rear: [160, 70], lear: [216, 70], rh: [150, 260], lh: [226, 260] };
  const L: [keyof typeof P, keyof typeof P, string][] = [
    ["neck", "nose", "#0033ff"], ["neck", "rs", "#ff0000"], ["neck", "ls", "#ff5500"], ["rs", "re", "#ffaa00"], ["ls", "le", "#aaff00"],
    ["nose", "reye", "#aa00ff"], ["nose", "leye", "#ff00aa"], ["reye", "rear", "#ff00ff"], ["leye", "lear", "#5500ff"], ["neck", "rh", "#00ff00"], ["neck", "lh", "#00ffaa"],
  ];
  return (
    <svg width={376} height={260} style={{ background: "#000" }}>
      {L.map(([a, b, c], i) => (
        <line key={i} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={c} strokeWidth={9} strokeOpacity={0.75} strokeLinecap="round" />
      ))}
      {Object.values(P).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#fff" />
      ))}
    </svg>
  );
};

const VY = 700; // screen y of the camera centre
const LORAS = ["style_riso", "style_comic", "style_blueprint", "style_engraving"];

export const Graph: React.FC<{ f: number }> = ({ f }) => {
  const a = SCENE(2);
  const tAll = S(2, 1) - 4, tFace = S(2, 2) - 4, tLora = S(2, 3) - 4, tPose = S(2, 4) - 4, tSeed = S(2, 5) - 4, tOut = S(2, 6) - 4;
  const tOpen = W(2, 6, 8), tRewire = W(2, 6, 10), tSave = W(2, 6, 12) + 4;
  // camera keyframes: [frame, cx, cy, scale]
  const K: [number, number, number, number][] = [
    [a, 255, 150, 1.6],
    [tAll, 750, 850, 0.56],
    [tFace, 505, 480, 1.05],
    [tLora, 700, 660, 1.25],
    [tPose, 505, 1070, 0.98],
    [tSeed, 1250, 520, 1.2],
    [tOut, 750, 850, 0.56],
  ];
  let cam = { x: K[0][1], y: K[0][2], s: K[0][3] };
  for (let i = 1; i < K.length; i++) {
    if (f >= K[i][0]) {
      const k = interpolate(f, [K[i][0], K[i][0] + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
      cam = { x: lerp(K[i - 1][1], K[i][1], k), y: lerp(K[i - 1][2], K[i][2], k), s: lerp(K[i - 1][3], K[i][3], k) };
    }
  }
  const ghost = (t: number) => (f < tAll ? 0 : f < t ? 0.35 * ramp(f, tAll, 10) : lerp(0.35, 1, ramp(f, t, 8)));
  const act = (t0: number, t1: number) => (on(f, t0, t1) ? ramp(f, t0, 6) : 0);
  const live = f >= W(2, 6, 7) ? 1 : 0;
  const wt = (t: number) => ramp(f, t, 12);
  const seedRoll = f < W(2, 5, 1) + 2;
  const seed = seedRoll ? String(Math.floor(rnd(Math.floor(f / 2)) * 1e9)) : "1042";
  const lockT = ramp(f, W(2, 5, 1) + 2, 6);
  const loraIdx = f >= tOpen + 14 ? 1 : 0;
  const preview = f >= tOpen + 14 ? "style-03.png" : "style-04.png";
  const saveShow = f >= tOut ? ramp(f, W(2, 6, 7), 10) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1500, height: 1700, transformOrigin: "0 0",
        transform: `translate(${540 - cam.x * cam.s}px, ${VY - cam.y * cam.s}px) scale(${cam.s})` }}>
        {/* brackets: before the call / the call */}
        {f >= tAll + 6 && f < tFace + 4 && (
          <>
            <div style={{ position: "absolute", left: 10, top: 0, width: 990, height: 1530, border: `4px dashed ${C.cond}`, borderRadius: 24, opacity: ramp(f, tAll + 6, 8) * (1 - ramp(f, tFace - 4, 6)) }} />
            <div style={{ position: "absolute", left: 40, top: 1385, fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, lineHeight: 1.05, color: C.cond, opacity: ramp(f, tAll + 8, 8) * (1 - ramp(f, tFace - 4, 6)) }}>BEFORE<br />THE CALL</div>
            <div style={{ position: "absolute", left: 1020, top: 270, width: 460, height: 500, border: `4px solid ${C.text}`, borderRadius: 24, opacity: ramp(f, tAll + 14, 8) * (1 - ramp(f, tFace - 4, 6)) }} />
            <div style={{ position: "absolute", left: 1040, top: 782, fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, color: C.text, opacity: ramp(f, tAll + 16, 8) * (1 - ramp(f, tFace - 4, 6)) }}>THE CALL</div>
          </>
        )}
        <svg width={1500} height={1700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <Wire f={f} a={o("ckpt", 0)} b={n("ipa", 0)} color={C.model} t={wt(tFace)} live={live || act(tFace, tLora)} />
          <Wire f={f} a={o("ref", 0)} b={n("ipa", 1)} color={C.image} t={wt(tFace + 4)} live={live || act(tFace, tLora)} />
          <Wire f={f} a={o("ipa", 0)} b={n("lora", 0)} color={C.model} t={wt(tLora)} live={live || act(tLora, tPose)} />
          <Wire f={f} a={o("ckpt", 1)} b={n("lora", 1)} color={C.clip} t={wt(tLora + 3)} live={live} />
          <Wire f={f} a={o("lora", 1)} b={n("txt", 0)} color={C.clip} t={wt(tPose - 2)} live={live} />
          <Wire f={f} a={o("lora", 1)} b={n("neg", 0)} color={C.clip} t={wt(tPose)} live={live} />
          <Wire f={f} a={o("txt", 0)} b={n("acn", 0)} color={C.cond} t={wt(tPose + 2)} live={live || act(tPose, tSeed)} />
          <Wire f={f} a={o("cnl", 0)} b={n("acn", 1)} color={C.control} t={wt(tPose + 4)} live={live || act(tPose, tSeed)} />
          <Wire f={f} a={o("pose", 0)} b={n("acn", 2)} color={C.image} t={wt(tPose + 6)} live={live || act(tPose, tSeed)} />
          <Wire f={f} a={o("lora", 0)} b={n("ks", 0)} color={C.model} t={wt(tSeed - 2)} live={live || act(tSeed, tOut)} />
          <Wire f={f} a={o("acn", 0)} b={n("ks", 1)} color={C.cond} t={wt(tSeed)} live={live || act(tSeed, tOut)} />
          <Wire f={f} a={o("neg", 0)} b={n("ks", 2)} color={C.cond} t={wt(tSeed + 2)} live={live} />
          <Wire f={f} a={o("lat", 0)} b={n("ks", 3)} color={C.latent} t={wt(tSeed + 4)} live={live} />
          <Wire f={f} a={o("ks", 0)} b={n("vae", 0)} color={C.latent} t={wt(tOut + 2)} live={live} />
          <Wire f={f} a={o("ckpt", 2)} b={n("vae", 1)} color={C.vae} t={wt(tOut + 4)} live={live} />
          <Wire f={f} a={o("vae", 0)} b={n("save", 0)} color={C.image} t={wt(tOut + 6)} live={live} />
        </svg>
        <Node {...N_.ckpt} title="Load Checkpoint" outs={[{ name: "MODEL", type: "MODEL" }, { name: "CLIP", type: "CLIP" }, { name: "VAE", type: "VAE" }]}
          widgets={[["ckpt_name", "base_model.safetensors"]]} active={act(a, tAll)} accent={C.model} show={ramp(f, a, 8)}
          badge={f >= W(2, 0, 1) && f < tAll ? <Chip color={C.model} style={{ fontSize: 15, padding: "2px 10px" }}>same as everyone</Chip> : undefined} />
        <Node {...N_.ref} title="Load Image" outs={[{ name: "IMAGE", type: "IMAGE" }]} widgets={[["image", "azat_ref.png"]]} bodyH={260} show={ghost(tFace)} active={act(tFace, tLora)} accent={C.image}
          body={<Img src={staticFile(`${DIR}/avatar.png`)} style={{ width: 376, height: 376, marginTop: -60 }} />} />
        <Node {...N_.ipa} title="IPAdapter FaceID" ins={[{ name: "model", type: "MODEL" }, { name: "image", type: "IMAGE" }]} outs={[{ name: "MODEL", type: "MODEL" }]}
          widgets={[["weight", "0.85"], ["face", f >= W(2, 2, 3) ? <span style={{ color: C.cond }}>locked</span> : "—"]]} show={ghost(tFace)} active={act(tFace, tLora)} accent={C.image} />
        <Node {...N_.lora} title="Load LoRA" ins={[{ name: "model", type: "MODEL" }, { name: "clip", type: "CLIP" }]} outs={[{ name: "MODEL", type: "MODEL" }, { name: "CLIP", type: "CLIP" }]}
          widgets={[["lora_name", `${LORAS[loraIdx]}.safetensors`], ["strength_model", "0.80"]]} show={ghost(tLora)} active={Math.max(act(tLora, tPose), act(tOpen, tSave))} accent={C.model} />
        <Node {...N_.pose} title="Load Image" outs={[{ name: "IMAGE", type: "IMAGE" }]} widgets={[["image", "pose.png"]]} bodyH={260} body={<Pose />} show={ghost(tPose)} active={act(tPose, tSeed)} accent={C.control} />
        <Node {...N_.cnl} title="Load ControlNet Model" outs={[{ name: "CONTROL_NET", type: "CONTROL_NET" }]} widgets={[["control_net", "openpose.safetensors"]]} show={ghost(tPose)} active={act(tPose, tSeed)} accent={C.control} />
        <Node {...N_.txt} title="CLIP Text Encode (Prompt)" ins={[{ name: "clip", type: "CLIP" }]} outs={[{ name: "CONDITIONING", type: "CONDITIONING" }]} bodyH={90} show={ghost(tPose)}
          body={<div style={{ padding: 10, fontFamily: MONO, fontSize: 18, color: C.text, lineHeight: 1.35 }}>azat, presenter, chest-up, soft studio light</div>} />
        <Node {...N_.acn} title="Apply ControlNet" ins={[{ name: "conditioning", type: "CONDITIONING" }, { name: "control_net", type: "CONTROL_NET" }, { name: "image", type: "IMAGE" }]}
          outs={[{ name: "CONDITIONING", type: "CONDITIONING" }]} widgets={[["strength", "0.90"]]} show={ghost(tPose)} active={act(tPose, tSeed)} accent={C.control} />
        <Node {...N_.neg} title="CLIP Text Encode (Prompt)" ins={[{ name: "clip", type: "CLIP" }]} outs={[{ name: "CONDITIONING", type: "CONDITIONING" }]} bodyH={60} show={ghost(tPose)}
          body={<div style={{ padding: 10, fontFamily: MONO, fontSize: 18, color: C.dim }}>blurry, watermark, extra fingers</div>} />
        <Node {...N_.lat} title="Empty Latent Image" outs={[{ name: "LATENT", type: "LATENT" }]} widgets={[["width", "768"], ["height", "1344"]]} show={ghost(tSeed)} />
        <Node {...N_.ks} title="KSampler" ins={[{ name: "model", type: "MODEL" }, { name: "positive", type: "CONDITIONING" }, { name: "negative", type: "CONDITIONING" }, { name: "latent_image", type: "LATENT" }]}
          outs={[{ name: "LATENT", type: "LATENT" }]}
          widgets={[
            ["seed", <span style={{ color: seedRoll ? C.dim : C.cond }}>{seed}</span>],
            ["control_after_generate", <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: f >= W(2, 5, 1) + 2 ? C.cond : C.text }}>{f >= W(2, 5, 1) + 2 ? "fixed" : "randomize"}{f >= W(2, 5, 1) + 2 && <Lock size={18} t={lockT} />}</span>],
            ["steps", "28"], ["cfg", "6.0"], ["sampler_name", "dpmpp_2m"], ["scheduler", "karras"], ["denoise", "1.00"],
          ]}
          show={ghost(tSeed)} active={act(tSeed, tOut)} accent={C.cond} />
        <Node {...N_.vae} title="VAE Decode" ins={[{ name: "samples", type: "LATENT" }, { name: "vae", type: "VAE" }]} outs={[{ name: "IMAGE", type: "IMAGE" }]} show={ghost(tOut)} />
        <Node {...N_.save} title="Save Image" ins={[{ name: "images", type: "IMAGE" }]} bodyH={520} show={ghost(tOut)} active={act(W(2, 6, 7), tSave + 30)} accent={C.image}
          body={
            <div style={{ position: "absolute", inset: 0, background: f >= tOpen + 14 ? "#2a1530" : "#2b2224", opacity: saveShow }}>
              <Img src={staticFile(`${DIR}/${preview}`)} style={{ position: "absolute", width: 1440 * 0.5, left: -(690 * 0.5 - 198), top: 10 }} />
            </div>
          } />
        {/* lora dropdown on "open" */}
        {on(f, tOpen, tOpen + 22) && (
          <div style={{ position: "absolute", left: N_.lora.x + 140, top: N_.lora.y + 160, width: 300, background: "#1b1d22", border: `2px solid ${C.edge}`, borderRadius: 10, padding: 6,
            fontFamily: MONO, fontSize: 19, transform: `scaleY(${ramp(f, tOpen, 5)})`, transformOrigin: "top" }}>
            {LORAS.map((l, i) => (
              <div key={l} style={{ padding: "6px 10px", borderRadius: 6, color: C.text, background: (i === 1 && f >= tOpen + 9) ? C.cond + "55" : "transparent" }}>{l}</div>
            ))}
          </div>
        )}
      </div>
      {/* screen-space cursor for the open / rewire moment */}
      {f >= tOpen - 10 && f < tSave + 20 && (() => {
        const toScreen = (x: number, y: number) => ({ x: 540 + (x - cam.x) * cam.s, y: VY + (y - cam.y) * cam.s });
        const p1 = toScreen(N_.lora.x + 330, N_.lora.y + 175), p2 = toScreen(N_.lora.x + 260, N_.lora.y + 215);
        const p3 = toScreen(N_.ks.x - 6, N_.ks.y + 61);
        let p = p1;
        if (f >= tOpen + 4) p = { x: lerp(p1.x, p2.x, ramp(f, tOpen + 4, 6)), y: lerp(p1.y, p2.y, ramp(f, tOpen + 4, 6)) };
        if (f >= tRewire - 6) p = { x: lerp(p2.x, p3.x, ramp(f, tRewire - 6, 10)), y: lerp(p2.y, p3.y, ramp(f, tRewire - 6, 10)) };
        return <Cursor x={p.x} y={p.y} f={f} clicks={[tOpen, tOpen + 9, tRewire + 4]} show={ramp(f, tOpen - 10, 6) * (1 - ramp(f, tSave + 10, 8))} />;
      })()}
      {/* saved toast */}
      {f >= tSave && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", transform: `translateY(${(1 - back(f, tSave, 10)) * -60}px)`, opacity: 1 - ramp(f, SCENE(3) - 14, 8) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 24px", borderRadius: 12, background: "#1d2a22", border: `2px solid ${C.control}`, fontFamily: UI, fontSize: 26, color: C.text }}>
            <span style={{ color: C.control, fontWeight: 800 }}>✓</span> Workflow saved <span style={{ fontFamily: MONO, color: C.dim }}>same-model.json</span>
          </div>
        </div>
      )}
      {/* section label */}
      <div style={{ position: "absolute", left: 60, top: 1108, fontFamily: UI, fontWeight: 700, fontSize: 22, color: C.dim, opacity: ramp(f, a, 8), letterSpacing: 2 }}>
        COMFYUI · NODE GRAPH (RECREATED)
      </div>
    </div>
  );
};
