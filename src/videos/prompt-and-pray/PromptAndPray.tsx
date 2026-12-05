import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadBungee } from "@remotion/google-fonts/Bungee";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { C, MARQUEE, MONO, DURATION, SEGMENTS, FPS, S, CUT, BLUE, ramp } from "./lib";
import { Casino, crt } from "./casino";
import { Grid, Timecode, Rail, Shot, Hybrid, SlopFilter, WordTiming, JawRig, AutoDuck, GlitchCheck, FiveReels, Cta } from "./blueprint";

loadBungee("normal", { weights: ["400"], subsets: ["latin"] });
loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] });
loadArchivo("normal", { weights: ["400"], subsets: ["latin"] });
loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] });

export type PromptAndPrayProps = { handle: string };
export const PROMPT_AND_PRAY_DURATION = DURATION;

/** The one word per line that carries the point (highlighted once spoken). */
const KEY: Record<string, string> = {
  "0.0": "slot", "1.0": "prompt.", "1.1": "lever.", "1.2": "fingers.", "1.3": "anyway.",
  "2.0": "hybrid.", "2.1": "Code", "2.2": "locked", "3.0": "slop", "3.1": "fails.",
  "5.0": "loudness", "6.0": "ducks", "7.0": "glitches", "8.0": "pipeline.", "9.0": "Follow",
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cur = [...SEGMENTS].reverse().find((s) => t >= s.start - 0.06 && t <= s.end + 0.25);
  if (!cur || cur.beat === 4) return null; // beat 4 shows its words as timed chips instead
  const casino = f < CUT();
  const key = KEY[`${cur.beat}.${cur.seg}`];
  let active = -1;
  cur.words.forEach((w, i) => {
    if (t >= w.t - 0.03) active = i;
  });
  const fade = 1 - ramp(f, Math.round((cur.end + 0.12) * FPS), 4);
  const inK = ramp(f, Math.round(cur.start * FPS) - 2, 4);
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: casino ? 1440 : 1395, display: "flex", justifyContent: "center", opacity: fade }}>
      <div style={{ maxWidth: 940, textAlign: "center", padding: casino ? "10px 26px 14px" : "12px 26px", borderRadius: casino ? 18 : 10,
        background: casino ? "rgba(23,5,48,.85)" : "rgba(10,14,19,.86)", border: casino ? `4px solid ${C.neonY}` : `2px solid ${C.line}`,
        fontFamily: casino ? MARQUEE : MONO, fontWeight: casino ? 400 : 700, fontSize: casino ? 50 : 46, lineHeight: 1.22,
        transform: `translateY(${(1 - inK) * 16}px)` }}>
        {cur.words.map((w, i) => {
          const said = i <= active;
          const isKey = w.w === key;
          const color = isKey && said ? (casino ? C.magenta : C.orange) : i === active ? (casino ? C.neonY : "#fff") : said ? (casino ? "#f3e6ff" : C.paper) : casino ? "rgba(255,255,255,.35)" : "rgba(233,238,242,.3)";
          return (
            <span key={i} style={{ color, display: "inline-block", marginRight: 14, transform: isKey && said ? `scale(${1 + 0.12 * (1 - ramp(f, Math.round(w.t * FPS), 6))})` : undefined }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const PromptAndPray: React.FC<PromptAndPrayProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const cut = CUT();
  const k = crt(f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < cut + 10 && (
        <AbsoluteFill style={{ transform: `scale(${k.x}, ${k.y})`, filter: `brightness(${k.bright})` }}>
          <Casino f={f} />
        </AbsoluteFill>
      )}
      {f >= BLUE() && (
        <AbsoluteFill>
          <Grid f={f} />
          <Timecode f={f} />
          <Rail f={f} />
          <Shot f={f} a={BLUE()} b={S(3) - 8}><Hybrid f={f} /></Shot>
          <Shot f={f} a={S(3) - 8} b={S(4) - 6}><SlopFilter f={f} /></Shot>
          <Shot f={f} a={S(4) - 6} b={S(5) - 6}><WordTiming f={f} /></Shot>
          <Shot f={f} a={S(5) - 6} b={S(6) - 6}><JawRig f={f} /></Shot>
          <Shot f={f} a={S(6) - 6} b={S(7) - 6}><AutoDuck f={f} /></Shot>
          <Shot f={f} a={S(7) - 6} b={S(8) - 6}><GlitchCheck f={f} /></Shot>
          <Shot f={f} a={S(8) - 6} b={S(9) - 8}><FiveReels f={f} /></Shot>
          <Shot f={f} a={S(9) - 8} b={DURATION + 20}><Cta f={f} handle={handle} /></Shot>
          {/* scanlines */}
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,.018) 0 1px, transparent 1px 4px)", pointerEvents: "none" }} />
        </AbsoluteFill>
      )}
      {f >= cut + 10 && f < BLUE() + 4 && <AbsoluteFill style={{ background: "#000" }} />}
      <Captions f={f} />
    </AbsoluteFill>
  );
};
