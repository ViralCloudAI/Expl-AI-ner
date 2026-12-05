import { AbsoluteFill, Img, staticFile, useCurrentFrame, Easing } from "remotion";
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadAbril } from "@remotion/google-fonts/AbrilFatface";
import { loadFont as loadElite } from "@remotion/google-fonts/SpecialElite";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { C, TYPE, MARKER, DIR, DURATION, SEGMENTS, ENVELOPE, FPS, S, E, W, ramp, win, pop, lerp, clamp01, on, twos, jit, rnd, torn } from "./lib";
import { blinkAmount } from "../../shared/TalkingHead";
import { HorsePuppet, FarmerPuppet, PaperDoll, Check } from "./puppets";
import { GY, World, Soil, FieldCover, TapeLabel, MarkerText, Ransom, Ruler, Rosette } from "./scenes";

loadArchivo("normal", { weights: ["400"], subsets: ["latin"] });
loadAbril("normal", { weights: ["400"], subsets: ["latin"] });
loadElite("normal", { weights: ["400"], subsets: ["latin"] });
loadMarker("normal", { weights: ["400"], subsets: ["latin"] });

export type NapoleonProps = { handle: string };
export const NAPOLEON_DURATION = DURATION;

const ENV_FARMER = ENVELOPE.map((v, i) => {
  const t = i / FPS;
  const s = SEGMENTS.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  return s && s.voice === "farmer" ? v : 0;
});
const NOS = () => [[3, 2], [3, 4], [3, 6]].map(([b, s]) => ({ a: S(b, s), z: E(b, s) }));
const HORSE_BLINKS = [60, 200, 330, 470, 610, 760, 900, 1060, 1150, 1250, 1320];
const horseBlink = (f: number) => {
  for (const t of HORSE_BLINKS) {
    const d = f - t;
    if (d >= 0 && d < 6) return [0.6, 1, 1, 0.7, 0.3, 0][d];
  }
  return 0;
};

// Napoleon's stand: scale, top-left, leg stretch (k = 12 adds ~200 px of leg, the ditch depth)
const HS = 0.56, HX = 290, HY = GY - 923 * HS + 6, LEG_K = 12;

type Cam = { px: number; py: number; z: number };
const BASE: Cam = { px: 540, py: 960, z: 1 };
const camKeys = (): [number, Cam][] => [
  [0, BASE],
  [W(3, 6, 0) - 8, BASE],
  [W(3, 6, 0) - 2, { px: 270, py: 880, z: 2.0 }],
  [E(3, 6) + 12, { px: 270, py: 880, z: 2.1 }],
  [S(4, 0) - 2, BASE],
  [S(4, 1), BASE],
  [E(4, 1), { px: 640, py: 1060, z: 1.14 }],
  [E(4, 1) + 3, { px: 640, py: 1060, z: 1.16 }],
  [E(4, 1) + 9, BASE],
  [S(5, 2) + 4, BASE],
  [S(5, 2) + 30, { px: 540, py: 1060, z: 0.86 }],
  [S(5, 3) + 2, { px: 540, py: 1060, z: 0.86 }],
  [S(5, 3) + 18, BASE],
];
const camera = (f: number): Cam => {
  const k = camKeys();
  for (let i = 0; i < k.length - 1; i++) {
    const [a, A] = k[i], [b, B] = k[i + 1];
    if (f >= a && f < b) {
      const t = Easing.inOut(Easing.cubic)(clamp01((f - a) / Math.max(1, b - a)));
      return { px: lerp(A.px, B.px, t), py: lerp(A.py, B.py, t), z: lerp(A.z, B.z, t) };
    }
  }
  return k[k.length - 1][1];
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cur = [...SEGMENTS].reverse().find((s) => t >= s.start - 0.06 && t <= s.end + 0.3);
  if (!cur || (cur.beat === 5 && cur.seg === 3)) return null;
  let active = -1;
  cur.words.forEach((w, i) => { if (t >= w.t - 0.03) active = i; });
  if (active < 0) active = 0;
  const fade = 1 - ramp(f, Math.round((cur.end + 0.15) * FPS), 5);
  const farmer = cur.voice === "farmer";
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 1500, display: "flex", justifyContent: "center", opacity: fade }}>
      <div style={{ background: farmer ? "#1f1f1f" : C.paper, padding: "12px 26px 16px", transform: `rotate(${(rnd(cur.seg + cur.beat * 9) - 0.5) * 3}deg)`,
        boxShadow: "6px 8px 0 rgba(40,25,15,.3)", border: `3px solid ${C.ink}`, textAlign: "center", maxWidth: 940,
        fontFamily: farmer ? MARKER : TYPE, fontSize: farmer ? 92 : 56, lineHeight: 1.18, color: farmer ? "#fff" : C.ink }}>
        {cur.words.map((w, i) => (
          <span key={i} style={{ display: "inline-block", margin: "0 9px", opacity: i <= active ? 1 : 0,
            background: i === active && !farmer ? "linear-gradient(transparent 55%, #f6d36b 55%, #f6d36b 92%, transparent 92%)" : undefined }}>
            {w.w}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Napoleon: React.FC<NapoleonProps> = ({ handle }) => {
  const f = useCurrentFrame();
  const tf = twos(f);
  const cam = camera(f);
  const T_SWAP = E(4, 1) + 3; // the wind takes the field in the pause before the twist line
  const wind = f >= S(4, 1) ? ramp(f, S(4, 1), E(4, 1) - S(4, 1), Easing.in(Easing.quad)) * (f > T_SWAP + 20 ? 1 - ramp(f, T_SWAP + 20, 20) : 1) : 0;
  const blow = ramp(tf, T_SWAP, 14, Easing.in(Easing.quad));
  // Napoleon
  const hIn = ramp(tf, W(0, 1, 0) - 2, 10, Easing.out(Easing.back(1.3)));
  const rise = ramp(tf, W(5, 0, 2), 18, Easing.inOut(Easing.cubic)) * (1 - ramp(tf, S(5, 3) + 4, 14, Easing.inOut(Easing.cubic)));
  const k = f >= T_SWAP + 2 ? LEG_K : 1;
  const hx = lerp(1300, HX, hIn) + jit(f, 1, 1.2);
  const hy = HY - rise * (LEG_K - 1) * 30 * HS - Math.sin(rise * Math.PI) * 60 + jit(f, 2, 1.2) + (rise > 0 && rise < 1 ? 0 : Math.abs(Math.sin(tf / 10)) * -3);
  // Aram
  const aIn = ramp(tf, W(0, 0, 1), 8, Easing.out(Easing.back(1.2)));
  let raise = 0, shake = 0;
  for (const n of NOS()) {
    raise = Math.max(raise, win(tf, n.a - 6, n.z + 8, 4, 6));
    if (on(f, n.a, n.z + 6)) shake = Math.sin((f - n.a) * 0.9) * 4;
  }
  const shovel = ramp(tf, W(5, 2, 3) - 4, 8, Easing.out(Easing.back(1.4)));
  const farmerBlink = (fr: number) => (on(fr, W(3, 6, 0) - 6, E(3, 6) + 10) ? 0 : blinkAmount(fr));
  // offers
  const offers = [
    { kind: "prince" as const, a: S(3, 1) - 6, no: S(3, 2), z: E(3, 2) + 10, amount: "$100,000", amtAt: W(3, 1, 5) },
    { kind: "director" as const, a: S(3, 3) - 6, no: S(3, 4), z: E(3, 4) + 10, amount: "$500,000", amtAt: W(3, 3, 3) },
    { kind: "billionaire" as const, a: S(3, 5) - 6, no: S(3, 6), z: E(3, 6) + 14, amount: "$1,000,000", amtAt: W(3, 5, 4) },
  ];
  const world = `translate(540px, 960px) scale(${cam.z}) translate(${-cam.px}px, ${-cam.py}px)`;
  const SVG: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
  const tour = win(tf, S(2, 0) - 4, S(3, 0) + 4, 8, 8);
  const sci = win(tf, S(2, 1) - 6, S(3, 0) + 4, 8, 8);
  const close = f >= S(4, 1) + 20 ? ramp(tf, S(4, 1) + 20, E(4, 1) - S(4, 1) - 10, Easing.linear) : 0;
  const faint = ramp(tf, T_SWAP + 6, 8, Easing.in(Easing.quad));
  const flash = on(f, S(2, 0), S(2, 1) + 30) && [S(2, 0) + 6, S(2, 0) + 18, S(2, 0) + 30, S(2, 1) + 10, S(2, 1) + 26].some((t) => f >= t && f < t + 2);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: world }}>
        <svg width={1080} height={1920} style={SVG}>
          <World f={f} wind={wind} />
          {/* tourists behind the fence */}
          {tour > 0 &&
            [470, 640, 800].map((x, i) => (
              <PaperDoll key={i} x={x + jit(f, 10 + i)} y={905} s={0.44 * pop(tf, S(2, 0) - 4 + i * 4, 8) * tour}
                kind="tourist" arm={1} seed={i + 3} flash={on(f, S(2, 0) + 6 + i * 12, S(2, 0) + 9 + i * 12) || on(f, S(2, 1) + 10 + i * 16, S(2, 1) + 13 + i * 16)} />
            ))}
        </svg>
        {/* Aram behind Napoleon */}
        {aIn > 0 && (
          <FarmerPuppet x={-10 + jit(f, 3)} y={lerp(1500, 600, aIn) + jit(f, 4)} s={0.5} f={f} env={ENV_FARMER} blink={farmerBlink} shake={shake} raise={raise} shovel={shovel} />
        )}
        <svg width={1080} height={1920} style={SVG}>
          <Soil f={f} more={ramp(tf, W(5, 2, 3), 16)} />
        </svg>
        {hIn > 0 && <HorsePuppet x={hx} y={hy} s={HS} k={k} blink={horseBlink(f)} hat={ramp(tf, W(1, 1, 3), 8, Easing.out(Easing.back(1.5)))} rot={rise > 0 && rise < 1 ? Math.sin(rise * Math.PI) * -6 : 0} />}
        <svg width={1080} height={1920} style={SVG}>
          <FieldCover f={f} wind={wind} blow={blow} />
          {/* scientist + ruler */}
          {sci > 0 && <Ruler x={HX + 430} y0={HY + 760 * HS - 14} y1={GY + 2} s={ramp(tf, W(2, 1, 2), 8)} />}
          {sci > 0 && <PaperDoll x={lerp(1350, 1000, ramp(tf, S(2, 1) - 6, 10)) + jit(f, 20)} y={1490 + (1 - sci) * 400} s={0.72} kind="scientist" arm={0.7} seed={21} flip />}
          {/* the offers */}
          {offers.map((o, i) => {
            if (!on(f, o.a, o.z + 10)) return null;
            const inn = ramp(tf, o.a, 8, Easing.out(Easing.back(1.2)));
            const out = ramp(tf, o.z, 10, Easing.in(Easing.quad));
            return <PaperDoll key={i} x={lerp(1400, 935, inn) + out * 600 + jit(f, 30 + i)} y={1490} s={0.78} kind={o.kind} arm={1} seed={40 + i} flip mouth={on(f, o.a + 8, o.no - 6) ? Math.abs(Math.sin(f * 0.8)) : 0} />;
          })}
          {/* the tourist who got too close */}
          {close > 0 && (
            <g transform={`translate(${lerp(1300, 870, close) + jit(f, 50)} ${1490 + Math.abs(Math.sin(tf / 3)) * -10 + faint * 40}) rotate(${faint * 88})`}>
              <PaperDoll x={0} y={0} s={0.72} kind="tourist" arm={1} seed={51} flip mouth={faint > 0 ? 1 : 0} />
            </g>
          )}
          {/* wind streaks */}
          {wind > 0.05 &&
            Array.from({ length: 7 }).map((_, i) => {
              const x = ((tf * 40 + i * 260) % 1700) - 300;
              return <path key={i} d={`M ${x} ${300 + i * 150} q 80 -20 160 0 t 160 0`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.75 * wind} />;
            })}
        </svg>
      </div>
      {/* screen overlays */}
      <svg width={1080} height={1920} style={SVG}>
        {/* hook */}
        {f < S(1, 0) && (
          <g opacity={1 - ramp(f, S(1, 0) - 8, 8)}>
            <Ransom f={f} at={W(0, 0, 5)} x={540} y={300} text="NO TO" size={110} />
            <Ransom f={f} at={W(0, 0, 8)} x={540} y={440} text="$1,000,000" size={100} />
            {f >= W(0, 0, 8) && f < S(0, 2) && <Check x={540} y={650} s={pop(tf, W(0, 0, 8) + 4, 8) * 0.95} amount="$1,000,000" rip={ramp(tf, E(0, 0) - 4, 14)} rot={-4} />}
            {f >= S(0, 2) && (
              <g>
                <ellipse cx={HX + 390} cy={1020} rx={420} ry={290} fill="none" stroke={C.marker} strokeWidth={12} strokeDasharray={2200} strokeDashoffset={2200 * (1 - ramp(f, S(0, 2), 14))} transform={`rotate(-6 ${HX + 390} 1020)`} />
                <MarkerText x={930} y={760} text="?!" s={pop(tf, W(0, 2, 4), 8)} size={170} rot={10} />
              </g>
            )}
          </g>
        )}
        {/* beat 1 labels */}
        {on(f, S(1, 0), S(2, 0) + 4) && (
          <g opacity={1 - ramp(f, S(2, 0) - 6, 8)}>
            <TapeLabel x={260} y={580} text="ARAM, FARMER" s={pop(tf, W(1, 0, 1), 8)} size={46} rot={-4} />
            <TapeLabel x={640} y={250} text="MT. ARARAT" s={pop(tf, W(1, 0, 9), 8)} size={46} rot={3} />
            <TapeLabel x={930} y={780} text="pop. 41" s={pop(tf, W(1, 0, 6), 8)} size={40} rot={-6} />
            {f < S(1, 2) && <TapeLabel x={700} y={700} text="NAPOLEON" s={pop(tf, W(1, 1, 3), 8)} size={58} rot={-3} />}
            <Rosette x={830} y={560} s={pop(tf, W(1, 2, 1), 10) * 0.9} f={f} />
          </g>
        )}
        {/* beat 2 */}
        {on(f, S(2, 0), S(3, 0)) && (
          <g opacity={1 - ramp(f, S(3, 0) - 6, 6)}>
            <TapeLabel x={540} y={330} text="VISITORS: 9,000 A YEAR" s={pop(tf, W(2, 0, 1), 8)} size={44} rot={-2} />
            <MarkerText x={HX + 430} y={1440} text="30 cm" s={pop(tf, W(2, 1, 4), 8)} size={96} rot={-8} />
          </g>
        )}
        {/* beat 3: the offers */}
        {on(f, S(3, 0), S(4, 0)) && (
          <g opacity={1 - ramp(f, S(4, 0) - 6, 6)}>
            {f < W(3, 6, 0) - 6 && <Ransom f={f} at={S(3, 0)} x={540} y={300} text="THE OFFERS" size={86} />}
            {offers.map((o, i) => {
              if (!on(f, o.amtAt - 2, o.z + 20)) return null;
              const no = ramp(tf, o.no, 4);
              const rip = ramp(tf, o.no + 8, 14, Easing.in(Easing.quad));
              const up = i === 2 ? ramp(tf, W(3, 6, 0) - 8, 6) : 0;
              return <Check key={i} x={640 + up * 160} y={560 + i * 10 - up * 470} s={pop(tf, o.amtAt - 2, 8) * (i === 2 ? 1.05 : 0.9)} amount={o.amount} no={no} rip={rip} rot={[-5, 4, -3][i]} />;
            })}
          </g>
        )}
        {/* beat 4 */}
        {on(f, S(4, 0), S(4, 1) + 10) && (
          <g opacity={1 - ramp(f, S(4, 1), 10)}>
            <Ransom f={f} at={W(4, 0, 0)} x={540} y={380} text="WHY?!" size={150} step={2} />
            {[0, 1, 2, 3, 4].map((i) => (
              <MarkerText key={i} x={160 + i * 190} y={620 + (i % 2) * 90 + Math.sin(tf / 5 + i) * 10} text="?" s={pop(tf, W(4, 0, 4) + i * 3, 6)} size={110} rot={(i - 2) * 12} color={i % 2 ? C.ink : C.marker} />
            ))}
          </g>
        )}
        {/* beat 5: the twist */}
        {on(f, S(5, 1) - 4, S(5, 2)) && (
          <g>
            <TapeLabel x={540} y={330} text="COMPLETELY NORMAL HORSE" s={pop(tf, W(5, 1, 4), 8)} size={44} rot={-3} bg="#fff" />
            <MarkerText x={540} y={470} text="height: 160 cm" s={pop(tf, W(5, 1, 5), 8)} size={80} rot={-4} />
          </g>
        )}
        {on(f, S(5, 2), S(5, 3) + 6) && (
          <g opacity={1 - ramp(f, S(5, 3), 6)}>
            <TapeLabel x={540} y={300} text="7 YEARS OF DIGGING" s={pop(tf, W(5, 2, 5), 8)} size={48} rot={2} />
            {Array.from({ length: 7 }).map((_, i) => {
              const t = W(5, 2, 6) + i * 2;
              const x = 360 + i * 40 + (i > 4 ? 30 : 0);
              return f >= t ? (i === 4 ? <path key={i} d={`M ${330} ${470} L ${530} ${400}`} stroke={C.marker} strokeWidth={12} strokeLinecap="round" /> :
                <path key={i} d={`M ${x} ${390} L ${x + 6} ${480}`} stroke={C.marker} strokeWidth={12} strokeLinecap="round" />) : null;
            })}
          </g>
        )}
        {f >= S(5, 3) - 4 && (
          <g transform={`translate(540 ${lerp(-400, 520, ramp(tf, S(5, 3) - 4, 10, Easing.out(Easing.back(1.3))))}) rotate(-2)`} style={{ filter: "drop-shadow(8px 10px 0 rgba(40,25,15,.3))" }}>
            <path d={torn([[-450, -230], [450, -230], [450, 230], [-450, 230]], 10, 5, 501)} fill={C.paper} stroke={C.ink} strokeWidth={6} />
            <rect x={-480} y={-250} width={120} height={40} fill="#f3e3a8" opacity={0.85} transform="rotate(-24 -440 -230)" />
            <rect x={370} y={-250} width={120} height={40} fill="#f3e3a8" opacity={0.85} transform="rotate(22 440 -230)" />
            <Ransom f={f} at={S(5, 3)} x={0} y={-110} text="FOLLOW" size={96} />
            <text x={0} y={20} textAnchor="middle" fontFamily={TYPE} fontSize={56} fill={C.ink}>{handle}</text>
            <text x={-196} y={140} textAnchor="start" fontFamily={TYPE} fontSize={50} fill={C.ink}>for more</text>
            <text x={48} y={140} textAnchor="start" fontFamily={TYPE} fontSize={50} fill={C.ink}>TRUE stories</text>
            {f >= W(5, 3, 6) + 4 && (
              <g>
                <path d={`M 40 126 L ${lerp(40, 172, ramp(f, W(5, 3, 6) + 4, 5))} 122`} stroke={C.marker} strokeWidth={10} strokeLinecap="round" />
                <text x={106} y={80} textAnchor="middle" fontFamily={MARKER} fontSize={52} fill={C.marker} transform={`rotate(-6 106 80) scale(${pop(f, W(5, 3, 6) + 8, 6)})`} style={{ transformOrigin: "106px 68px" }}>true-ish</text>
              </g>
            )}
          </g>
        )}
      </svg>
      {flash && <div style={{ position: "absolute", inset: 0, background: "#fffbe8", opacity: 0.55 }} />}
      <Captions f={f} />
      <Img src={staticFile(`${DIR}/paper${Math.floor(f / 2) % 3}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.18 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 60%, rgba(70,40,20,.25) 100%)" }} />
    </AbsoluteFill>
  );
};
