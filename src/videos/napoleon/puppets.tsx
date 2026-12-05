/* Paper-collage puppets: Napoleon (photo cut-out with stretchable legs), Aram (photo head + paper costume), paper dolls. */
import { Img, staticFile } from "remotion";
import { TalkingHead, mouthOpen } from "../../shared/TalkingHead";
import type { Rig } from "../../shared/TalkingHead";
import { C, DIR, TITLE, FAT, TYPE, MARKER, torn, rnd } from "./lib";

const STICKER = (w: number) =>
  `drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(${w * 1.6}px ${w * 2}px 0 rgba(40,25,15,.28))`;

/* ---------------- Napoleon ---------------- */
export const HORSE = { w: 1536, h: 1024, y1: 785, y2: 815, tailX: 262, eye: { x: 1161, y: 264 } };
/** Napoleon as a photo cut-out. k stretches the legs (1 = as photographed). (x, y) = top-left in px, s = scale. */
export const HorsePuppet: React.FC<{ x: number; y: number; s: number; k?: number; blink?: number; rot?: number; flip?: boolean; hat?: number }> = ({
  x, y, s, k = 1, blink = 0, rot = 0, flip = false, hat = 0,
}) => {
  const { w, h, y1, y2, tailX } = HORSE;
  const src = staticFile(`${DIR}/horse.png`);
  const L: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: w, height: h };
  const extra = (k - 1) * (y2 - y1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w * s, height: (h + extra) * s, transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + extra, transform: `scale(${s})`, transformOrigin: "0 0", filter: STICKER(9) }}>
        <Img src={src} style={{ ...L, clipPath: `polygon(0 0, ${w}px 0, ${w}px ${y1}px, ${tailX}px ${y1}px, ${tailX}px ${h}px, 0 ${h}px)` }} />
        <Img src={src} style={{ ...L, clipPath: `polygon(${tailX}px ${y1 - 0.5}px, ${w}px ${y1 - 0.5}px, ${w}px ${y2}px, ${tailX}px ${y2}px)`, transformOrigin: `0 ${y1}px`, transform: `scaleY(${k})` }} />
        <Img src={src} style={{ ...L, clipPath: `polygon(${tailX}px ${y2}px, ${w}px ${y2}px, ${w}px ${h}px, ${tailX}px ${h}px)`, transform: `translateY(${extra}px)` }} />
        {hat > 0 && (
          <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <g transform={`translate(1196 ${74 - (1 - hat) * 320}) rotate(-12) scale(0.86)`}>
              <path d="M -230 34 Q -180 -118 -44 -150 Q 0 -178 44 -150 Q 180 -118 230 34 Q 104 -8 0 -2 Q -104 -8 -230 34 Z" fill="#1b1b22" stroke="#000" strokeWidth={9} />
              <path d="M -224 30 Q -104 -10 0 -4 Q 104 -10 224 30" fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round" />
              <path d="M -150 -40 Q -60 -120 0 -128" fill="none" stroke="#3a3a46" strokeWidth={8} strokeLinecap="round" />
              <circle cx={70} cy={-70} r={32} fill={C.red} stroke="#000" strokeWidth={5} />
              <circle cx={70} cy={-70} r={21} fill="#fff" />
              <circle cx={70} cy={-70} r={11} fill="#2b4c9a" />
            </g>
          </svg>
        )}
        {blink > 0 && (
          <div style={{ position: "absolute", left: HORSE.eye.x - 26, top: HORSE.eye.y - 20, width: 52, height: 40 * blink, borderRadius: "50% 50% 45% 45%", background: "#8e4220",
            borderBottom: "4px solid #3a1a0c" }} />
        )}
      </div>
    </div>
  );
};

/* ---------------- Aram ---------------- */
export const FARMER_RIG: Rig = {
  src: "farmer.png",
  w: 1080,
  h: 1446,
  mouth: { x: 540, y: 737 },
  jaw: { x0: 395, x1: 685, y0: 737, y1: 990 },
  eyes: [
    { x: 441, y: 488 },
    { x: 650, y: 486 },
  ],
  mouthW: 120,
  mouthHalf: 88,
  mask: { rx: 175, ry: 270, dy: 70 },
  eye: { w: 100, top: 17, cover: 36, lidOff: 10, lidH: 12 },
};

const Shovel: React.FC = () => (
  <g>
    <rect x={-14} y={-560} width={28} height={600} rx={10} fill="#b07a45" stroke={C.ink} strokeWidth={6} />
    <rect x={-60} y={-600} width={120} height={36} rx={14} fill="#b07a45" stroke={C.ink} strokeWidth={6} />
    <path d="M -80 40 L 80 40 L 70 190 Q 0 260 -70 190 Z" fill="#9aa3ab" stroke={C.ink} strokeWidth={6} />
    <path d="M -50 70 L -40 180" stroke="#fff" strokeWidth={8} opacity={0.5} />
  </g>
);

/** Aram: the photo head with a paper flat cap and plaid shirt. raise = right hand up ("No."), shovel = holding a shovel. */
export const FarmerPuppet: React.FC<{ x: number; y: number; s: number; f: number; env: number[]; blink: (f: number) => number; shake?: number; raise?: number; shovel?: number; rot?: number }> = ({
  x, y, s, f, env, blink, shake = 0, raise = 0, shovel = 0, rot = 0,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: 1080 * s, height: 1446 * s }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1446, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "0 0", filter: STICKER(9) }}>
      <svg width={1080} height={1446} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <pattern id="plaid" width={90} height={90} patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
            <rect width={90} height={90} fill="#b8432f" />
            <rect x={0} y={30} width={90} height={26} fill="#7d2618" opacity={0.75} />
            <rect x={30} y={0} width={26} height={90} fill="#7d2618" opacity={0.75} />
            <rect x={0} y={70} width={90} height={5} fill="#f0d9b0" opacity={0.6} />
            <rect x={70} y={0} width={5} height={90} fill="#f0d9b0" opacity={0.6} />
          </pattern>
        </defs>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1446, transformOrigin: "540px 1000px", transform: `rotate(${shake}deg)` }}>
        <TalkingHead f={f} env={env} dir={DIR} rig={FARMER_RIG} jawPx={20} blink={blink} />
        <svg width={1080} height={1446} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* flat cap */}
          <path d={torn([[300, 262], [318, 150], [420, 78], [560, 64], [700, 80], [790, 150], [804, 262]], 5, 5, 7)} fill="#6d5c47" stroke={C.ink} strokeWidth={7} />
          {Array.from({ length: 22 }).map((_, i) => (
            <path key={i} d={`M ${330 + rnd(i) * 440} ${110 + rnd(i + 30) * 130} l ${10 + rnd(i + 3) * 14} ${4 - rnd(i + 5) * 8}`} stroke="#4c3f30" strokeWidth={5} strokeLinecap="round" />
          ))}
          <path d={torn([[286, 250], [545, 316], [812, 250], [806, 296], [545, 342], [292, 296]], 5, 3, 9)} fill="#54463a" stroke={C.ink} strokeWidth={7} />
        </svg>
      </div>
      <svg width={1080} height={1446} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {/* plaid shirt */}
        <path d={torn([[0, 1446], [0, 1030], [190, 1000], [385, 972], [470, 1095], [540, 1160], [610, 1095], [695, 972], [890, 1000], [1080, 1030], [1080, 1446]], 4, 5, 11)}
          fill="url(#plaid)" stroke={C.ink} strokeWidth={7} />
        <path d={torn([[385, 972], [445, 1140], [520, 1070]], 3, 3, 12)} fill="#e7d3ad" stroke={C.ink} strokeWidth={6} />
        <path d={torn([[695, 972], [635, 1140], [560, 1070]], 3, 3, 13)} fill="#e7d3ad" stroke={C.ink} strokeWidth={6} />
        {[1200, 1300, 1400].map((yy) => <circle key={yy} cx={540} cy={yy} r={12} fill="#e7d3ad" stroke={C.ink} strokeWidth={4} />)}
        {/* left arm (his right): raised open palm for "No." */}
        {raise > 0.02 && <g transform={`rotate(${-165 * raise} 170 1100)`}>
          <path d={torn([[118, 1070], [222, 1070], [216, 1420], [126, 1420]], 4, 4, 3)} fill="url(#plaid)" stroke={C.ink} strokeWidth={6} />
          <g transform="translate(171 1405) scale(1.3)">
            <path d="M -62 0 L -66 70 L -74 150 Q -74 166 -60 166 Q -48 166 -46 150 L -38 92 L -30 182 Q -28 198 -14 198 Q 0 198 0 182 L 2 96 L 12 188 Q 14 202 28 200 Q 42 198 40 184 L 34 96 L 50 160 Q 54 174 68 170 Q 80 166 76 150 L 62 70 L 64 0 Z"
              fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 62 40 L 104 18 Q 120 12 124 26 Q 126 38 112 46 L 64 86" fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
        </g>}
        {/* right arm (his left) with the shovel */}
        {shovel > 0 && (
          <g transform={`translate(${900} ${1446 - shovel * 420})`}>
            <g transform="translate(40 120) rotate(8)"><Shovel /></g>
            <path d={torn([[-40, 0], [60, 0], [70, 300], [-40, 300]], 4, 4, 5)} fill="url(#plaid)" stroke={C.ink} strokeWidth={6} />
            <path d={torn([[-10, -40], [90, -40], [100, 40], [0, 50]], 3, 3, 6)} fill={C.skin} stroke={C.ink} strokeWidth={6} />
          </g>
        )}
      </svg>
    </div>
  </div>
);

/* ---------------- paper dolls ---------------- */
export type Kind = "tourist" | "scientist" | "prince" | "director" | "billionaire";
const LOOK: Record<Kind, { shirt: string; legs: string; skin: string }> = {
  tourist: { shirt: "#4fb3c8", legs: "#c9ad7a", skin: "#f0c6a0" },
  scientist: { shirt: "#f7f7f2", legs: "#4b5563", skin: "#c99572" },
  prince: { shirt: "#e9b949", legs: "#7a2a3a", skin: "#e2b48c" },
  director: { shirt: "#2b2b2b", legs: "#2b2b2b", skin: "#f1cba8" },
  billionaire: { shirt: "#1f2430", legs: "#1f2430", skin: "#f3d0b0" },
};
/** A paper doll, ~430 px tall at s = 1, origin at the feet. arm = 0..1 raises the arms forward (holding things). */
export const PaperDoll: React.FC<{ x: number; y: number; s?: number; kind: Kind; rot?: number; arm?: number; flip?: boolean; seed?: number; flash?: boolean; mouth?: number }> = ({
  x, y, s = 1, kind, rot = 0, arm = 0, flip = false, seed = 1, flash = false, mouth = 0,
}) => {
  const L = LOOK[kind];
  const st = { stroke: C.ink, strokeWidth: 5, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <g transform="translate(6 8)" opacity={0.22}>
        <path d={torn([[-60, -250], [60, -250], [70, 0], [-70, 0]], 4, 4, seed)} fill="#000" />
        <circle cx={0} cy={-300} r={56} fill="#000" />
      </g>
      {kind === "prince" && <path d={torn([[-70, -250], [70, -250], [110, -10], [-110, -10]], 4, 5, seed + 9)} fill="#b02a2a" {...st} />}
      <path d={torn([[-52, -120], [-10, -120], [-14, 0], [-54, 0]], 3, 3, seed + 1)} fill={L.legs} {...st} />
      <path d={torn([[10, -120], [52, -120], [54, 0], [14, 0]], 3, 3, seed + 2)} fill={L.legs} {...st} />
      <path d={torn([[-66, -260], [66, -260], [76, -110], [-76, -110]], 4, 4, seed + 3)} fill={L.shirt} {...st} />
      {kind === "tourist" && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-50 + (i % 3) * 50} cy={-230 + Math.floor(i / 3) * 70} r={13} fill="#ffd35c" opacity={0.9} />)}
      {kind === "billionaire" && <path d="M -14 -250 L 14 -250 L 0 -200 Z M -26 -258 L 0 -246 L 26 -258 L 26 -238 L 0 -246 L -26 -238 Z" fill={C.red} />}
      {kind === "scientist" && <path d="M 0 -260 L 0 -110" stroke={C.ink} strokeWidth={4} />}
      {/* arms */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`rotate(${sd * (8 + 0) - arm * 80 * (sd === 1 ? 1 : 0.85)} ${sd * 60} -245)`}>
          <path d={torn([[sd * 60 - 16, -250], [sd * 60 + 16, -250], [sd * 64 + 14, -130], [sd * 64 - 14, -130]], 3, 2, seed + 5 + sd)} fill={L.shirt} {...st} />
          <circle cx={sd * 64} cy={-122} r={17} fill={L.skin} {...st} />
        </g>
      ))}
      {/* head */}
      <path d={torn([[-50, -330], [-30, -360], [30, -360], [52, -330], [52, -280], [30, -255], [-30, -255], [-52, -280]], 2, 3, seed + 7)} fill={L.skin} {...st} />
      <circle cx={-18} cy={-305} r={5} fill={C.ink} />
      <circle cx={18} cy={-305} r={5} fill={C.ink} />
      {mouth > 0 ? <ellipse cx={0} cy={-275} rx={10} ry={4 + mouth * 10} fill={C.ink} /> : <path d="M -14 -278 Q 0 -270 14 -278" fill="none" stroke={C.ink} strokeWidth={4} />}
      {kind === "tourist" && (
        <g>
          <path d="M -70 -335 Q 0 -400 70 -335 L 84 -322 L -84 -322 Z" fill="#f2e2b8" {...st} />
          <rect x={-40} y={-200} width={80} height={56} rx={10} fill="#333" {...st} transform={`rotate(${-arm * 10})`} />
          <circle cx={0} cy={-172} r={18} fill="#7fa6c8" stroke="#111" strokeWidth={5} />
          {flash && <path d="M 0 -172 l 30 -90 l 20 70 l 80 -30 l -60 60 l 80 40 l -90 -10 l 10 80 l -40 -70 l -60 60 l 20 -80 l -80 -20 l 80 -20 Z" fill="#fffbe0" stroke="#f3d34a" strokeWidth={4} />}
        </g>
      )}
      {kind === "scientist" && (
        <g>
          <path d="M -48 -360 Q 0 -390 48 -360 L 52 -340 L -52 -340 Z" fill="#888" />
          <circle cx={-18} cy={-305} r={16} fill="none" stroke={C.ink} strokeWidth={4} />
          <circle cx={18} cy={-305} r={16} fill="none" stroke={C.ink} strokeWidth={4} />
        </g>
      )}
      {kind === "prince" && (
        <path d="M -44 -352 L -44 -400 L -22 -376 L 0 -410 L 22 -376 L 44 -400 L 44 -352 Z" fill={C.gold} {...st} />
      )}
      {kind === "director" && (
        <g>
          <ellipse cx={8} cy={-352} rx={62} ry={20} fill="#222" />
          <circle cx={30} cy={-372} r={6} fill="#222" />
          <rect x={-46} y={-318} width={92} height={24} rx={8} fill="#111" />
        </g>
      )}
      {kind === "billionaire" && (
        <g>
          <rect x={-42} y={-440} width={84} height={90} fill="#111" {...st} />
          <rect x={-62} y={-356} width={124} height={14} fill="#111" {...st} />
          <circle cx={18} cy={-305} r={15} fill="none" stroke={C.gold} strokeWidth={4} />
          <path d="M -30 -286 Q -15 -296 0 -288 Q 15 -296 30 -286 Q 15 -280 0 -284 Q -15 -280 -30 -286 Z" fill="#555" />
        </g>
      )}
    </g>
  );
};

/** A big paper cheque. torn = 0..1 rips it in half. */
export const Check: React.FC<{ x: number; y: number; s: number; amount: string; rip?: number; rot?: number; no?: number }> = ({ x, y, s, amount, rip = 0, rot = 0, no = 0 }) => {
  if (s <= 0) return null;
  const half = (side: number) => (
    <g transform={`translate(${side * rip * 160} ${rip * rip * 500}) rotate(${side * rip * 30})`} clipPath={`url(#chk${side > 0 ? "R" : "L"})`}>
      <rect x={-260} y={-120} width={520} height={240} rx={10} fill="#e9f2df" stroke={C.ink} strokeWidth={6} />
      <rect x={-240} y={-100} width={480} height={200} rx={6} fill="none" stroke="#7fa06a" strokeWidth={3} strokeDasharray="8 6" />
      <text x={-226} y={-58} fontFamily={TYPE} fontSize={26} fill={C.ink}>PAY TO: ARAM</text>
      <text x={226} y={-58} textAnchor="end" fontFamily={TYPE} fontSize={22} fill={C.ink}>FOR: 1 HORSE</text>
      <text x={0} y={32} textAnchor="middle" fontFamily={FAT} fontSize={88} fill="#1f5130">{amount}</text>
      <path d="M 60 82 q 20 -30 40 0 t 40 0 t 40 -10" fill="none" stroke="#1d3a8a" strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <clipPath id="chkL"><path d="M -300 -160 L 10 -160 L -10 -60 L 20 0 L -6 60 L 12 160 L -300 160 Z" /></clipPath>
        <clipPath id="chkR"><path d="M 300 -160 L 10 -160 L -10 -60 L 20 0 L -6 60 L 12 160 L 300 160 Z" /></clipPath>
      </defs>
      {half(-1)}
      {half(1)}
      {no > 0 && rip === 0 && (
        <text x={0} y={60} textAnchor="middle" fontFamily={MARKER} fontSize={200} fill={C.marker} opacity={0.92} transform={`rotate(-12) scale(${no})`}>NO</text>
      )}
    </g>
  );
};

export { TITLE };
