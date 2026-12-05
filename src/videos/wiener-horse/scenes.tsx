/* World-space scenes (on the pasture, under the camera) and screen-space overlays, one set per beat. */
import { interpolate, Easing } from "remotion";
import { C, TITLE, ROUND, HAND, S, E, W, beatStart, beatEnd, ramp, win, pop, lerp, clamp01, on, rnd } from "./lib";
import { Horse, Dachshund, Stork, Snail, Sparkle, Heart, FarmerLegs, blinkAt } from "./characters";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const GROUND = 1290;
const BLINKS = [30, 95, 170, 260, 330, 470, 540, 600, 680, 760, 880, 960, 1040, 1120, 1200, 1280];
const bl = (f: number) => blinkAt(f, BLINKS);
const elastic = (f: number, a: number, d: number) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: Easing.elastic(1.1) });
const TALL = { body: "#b8743f", light: "#d69a62", dark: "#8f5428", mane: "#3b2416", maneL: "#5a3a26", blaze: false, socks: false };

/** Hand-written label with an arrow. */
export const Label: React.FC<{ x: number; y: number; text: string; s: number; ax?: number; ay?: number; color?: string; size?: number; rot?: number }> = ({
  x, y, text, s, ax, ay, color = C.ink, size = 72, rot = -4,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}
        stroke={C.cream} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{text}</text>
      {ax !== undefined && ay !== undefined && (
        <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round">
          <path d={`M ${ax * 0.15} ${16} Q ${ax * 0.6} ${ay * 0.2 + 10} ${ax} ${ay}`} />
          <path d={`M ${ax} ${ay} l ${-Math.sign(ax || 1) * 22} -6 M ${ax} ${ay} l ${-Math.sign(ax || 1) * 6} -22`} />
        </g>
      )}
    </g>
  );

/** Bouncy title letters. */
export const Bouncy: React.FC<{ f: number; at: number; x: number; y: number; text: string; size?: number; colors?: string[]; step?: number }> = ({
  f, at, x, y, text, size = 140, colors = [C.orange, C.pink, C.blue, C.yellow], step = 2,
}) => {
  const chars = text.split("");
  const wEach = size * 0.52;
  const x0 = x - (chars.length * wEach) / 2 + wEach / 2;
  return (
    <g>
      {chars.map((ch, i) => {
        const t = at + i * step;
        if (f < t || ch === " ") return null;
        const sc = pop(f, t, 9);
        const bob = Math.sin((f - t) / 6 + i) * 5;
        return (
          <text key={i} x={0} y={0} transform={`translate(${x0 + i * wEach} ${y + bob}) scale(${sc}) rotate(${(i % 2 ? 4 : -4)})`} textAnchor="middle"
            fontFamily={TITLE} fontSize={size} fill={colors[i % colors.length]} stroke={C.ink} strokeWidth={size * 0.08} paintOrder="stroke" strokeLinejoin="round">{ch}</text>
        );
      })}
    </g>
  );
};

/* ---------------- hook (world + screen) ---------------- */
export const HookWorld: React.FC<{ f: number }> = ({ f }) => {
  if (f > beatStart(1) - 6) return null;
  const arrive = ramp(f, S(0, 1) - 6, 22, Easing.out(Easing.quad));
  const x = lerp(-300, 540, arrive);
  const moving = arrive < 1;
  const shrink = elastic(f, W(0, 2, 1) - 2, 18);
  const legH = lerp(170, 60, shrink);
  const stretch = elastic(f, W(0, 3, 2), 24);
  const shocked = on(f, W(0, 2, 1), S(0, 3) + 4);
  const out = 1 - ramp(f, beatStart(1) - 16, 10);
  return (
    <g opacity={out}>
      {f >= S(0, 1) - 6 && (
        <Horse x={x} y={GROUND} s={1.25} legH={legH} len={stretch * 170} phase={moving ? f * 0.55 : 0} amp={moving ? 26 : 0} bounce={moving ? 8 : 0}
          blink={bl(f)} eyeBig={shocked ? 1 : 0} tilt={shocked ? 12 : 0} look={shocked ? 0.5 : 0} wag={Math.sin(f / 5) * 10} palette={TALL} />
      )}
      {f >= W(0, 2, 1) - 2 && f < W(0, 2, 1) + 16 &&
        Array.from({ length: 8 }).map((_, i) => {
          const d = f - W(0, 2, 1) + 2;
          const a = (i / 8) * Math.PI * 2;
          return <Sparkle key={i} x={540 + Math.cos(a) * (120 + d * 18)} y={GROUND - 120 + Math.sin(a) * (60 + d * 10)} s={clamp01(1 - d / 16) * 1.2} rot={d * 10} />;
        })}
    </g>
  );
};
export const HookScreen: React.FC<{ f: number }> = ({ f }) => {
  if (f > beatStart(1) - 4) return null;
  const pad = win(f, 0, S(0, 1) + 4, 8, 8);
  const scrib = ramp(f, W(0, 0, 2), 30, Easing.linear);
  return (
    <g>
      {pad > 0 && (
        <g transform={`translate(540 ${lerp(-500, 560, ramp(f, 0, 10, Easing.out(Easing.back(1.2)))) - (1 - pad) * 300}) rotate(-3)`}>
          <rect x={-330} y={-300} width={660} height={560} rx={24} fill={C.wood} stroke={C.ink} strokeWidth={6} />
          <rect x={-300} y={-260} width={600} height={500} rx={10} fill={C.cream} stroke={C.ink} strokeWidth={5} />
          <rect x={-90} y={-322} width={180} height={60} rx={14} fill="#c0c6cc" stroke={C.ink} strokeWidth={5} />
          <text x={-260} y={-180} fontFamily={HAND} fontWeight={700} fontSize={62} fill={C.ink}>Research question #1:</text>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M -250 ${-90 + i * 70} q 60 -30 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke={C.blue} strokeWidth={6} strokeLinecap="round"
              strokeDasharray={520} strokeDashoffset={520 * (1 - clamp01(scrib * 3 - i))} />
          ))}
          <text x={0} y={200} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.orange} stroke={C.ink} strokeWidth={10} paintOrder="stroke"
            transform={`translate(0 ${Math.abs(Math.sin(f / 5)) * -14})`}>?</text>
        </g>
      )}
      {on(f, S(0, 2) - 4, S(0, 3)) && (
        <g opacity={win(f, S(0, 2) - 4, S(0, 3), 4, 6)}>
          <Label x={540} y={520} text="...but shorter?" s={pop(f, S(0, 2), 8)} size={96} color={C.ink} />
        </g>
      )}
      {f >= S(0, 3) && (
        <g opacity={1 - ramp(f, beatStart(1) - 14, 8)}>
          <Bouncy f={f} at={W(0, 3, 2)} x={540} y={480} text="DACHS-HORSE" size={150} step={2} />
          <Label x={540} y={600} text="(Equus dachshundus)" s={pop(f, W(0, 3, 2) + 20, 8)} size={60} rot={0} />
          {[0, 1, 2, 3].map((i) => <Heart key={i} x={200 + i * 230} y={760 - ((f - S(0, 3) + i * 9) % 40) * 4} s={0.35 * clamp01((f - W(0, 3, 2) - 10 - i * 4) / 6)} />)}
        </g>
      )}
    </g>
  );
};

/* ---------------- chapter cards ---------------- */
const CHAPTERS = ["", "The Science", "A Tiny Miracle", "First Steps", "Growing Up", "The Big Race"];
export const Chapter: React.FC<{ f: number; b: number }> = ({ f, b }) => {
  const a = beatStart(b) - 10, z = beatEnd(b) + 8;
  if (!on(f, a, z)) return null;
  const drop = interpolate(f, [a, a + 10], [-260, 0], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const small = ramp(f, a + 40, 12);
  const sc = lerp(1, 0.55, small);
  const x = lerp(540, 300, small), y = lerp(330, 255, small);
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${sc})`} opacity={1 - ramp(f, z - 8, 8)}>
      <path d="M -420 -70 L 420 -70 L 380 0 L 420 70 L -420 70 L -380 0 Z" fill={C.red} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={-18} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={34} fill={C.cream} letterSpacing={8}>{`CHAPTER ${b}`}</text>
      <text x={0} y={46} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.cream} stroke={C.ink} strokeWidth={5} paintOrder="stroke">{CHAPTERS[b]}</text>
    </g>
  );
};

/* ---------------- 1: the science ---------------- */
export const ScienceWorld: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(1) - 6, z = beatEnd(1) + 10;
  if (!on(f, a, z)) return null;
  const hIn = ramp(f, a, 16);
  const dIn = ramp(f, S(1, 1) - 6, 18);
  const screen = ramp(f, S(1, 2) - 2, 10, Easing.out(Easing.back(1.3)));
  return (
    <g opacity={1 - ramp(f, z - 8, 8)}>
      <Horse x={lerp(-200, 300, hIn)} y={GROUND} s={0.95} legH={160} palette={TALL} phase={hIn < 1 ? f * 0.5 : 0} amp={hIn < 1 ? 24 : 0} blink={bl(f)}
        look={f > S(1, 1) ? 1 : 0} wag={Math.sin(f / 6) * 8} />
      {f >= S(1, 1) - 6 && <Dachshund x={lerp(1300, 820, dIn)} y={GROUND} s={1.0} phase={f * 0.9} amp={dIn < 1 ? 30 : 0} wag={Math.sin(f * 0.9) * 22} blink={bl(f + 7)} />}
      {f >= S(1, 2) - 2 && (
        <g transform={`translate(560 ${GROUND}) scale(${screen})`}>
          {[-340, -110, 120].map((x, i) => (
            <g key={i}>
              <rect x={x} y={-470} width={220} height={470} rx={10} fill={i % 2 ? "#ffe3a8" : "#ffd27a"} stroke={C.ink} strokeWidth={6} />
              <rect x={x + 20} y={-440} width={180} height={190} rx={8} fill="none" stroke={C.woodD} strokeWidth={4} opacity={0.5} />
            </g>
          ))}
          <rect x={-300} y={-330} width={600} height={130} rx={14} fill={C.cream} stroke={C.ink} strokeWidth={5} transform="rotate(-3)" />
          <text x={0} y={-282} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={C.red} transform="rotate(-3)">SCIENCE IN</text>
          <text x={0} y={-225} textAnchor="middle" fontFamily={TITLE} fontSize={56} fill={C.red} transform="rotate(-3)">PROGRESS</text>
        </g>
      )}
      {f >= S(1, 2) &&
        Array.from({ length: 7 }).map((_, i) => {
          const t0 = S(1, 2) + i * 7, d = f - t0;
          if (d < 0 || d > 40) return null;
          const qm = f >= W(1, 2, 3) && i % 2 === 1;
          return qm ? (
            <text key={i} x={300 + rnd(i) * 520} y={GROUND - 480 - d * 7} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.blue} stroke={C.ink} strokeWidth={6} paintOrder="stroke" opacity={1 - d / 40}>?</text>
          ) : (
            <Heart key={i} x={300 + rnd(i) * 520} y={GROUND - 480 - d * 7} s={0.5 * (1 - d / 60)} />
          );
        })}
    </g>
  );
};
export const ScienceScreen: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(1), z = S(1, 2);
  if (!on(f, a, z + 4)) return null;
  const o = 1 - ramp(f, z - 4, 6);
  return (
    <g opacity={o}>
      <Label x={300} y={760} text="1 horse" s={pop(f, W(1, 0, 3), 8)} ax={10} ay={150} size={80} />
      {f >= S(1, 1) && <text x={640} y={1170} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.orange} stroke={C.ink} strokeWidth={9} paintOrder="stroke" transform={`translate(640 1170) scale(${pop(f, S(1, 1), 8)}) translate(-640 -1170)`}>+</text>}
      <Label x={820} y={950} text="1 dachshund" s={pop(f, W(1, 1, 2), 8)} ax={0} ay={140} size={76} />
    </g>
  );
};

/* ---------------- 2: a tiny miracle ---------------- */
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const Calendar: React.FC<{ x: number; y: number; s: number; idx: number; flip: number; label?: string }> = ({ x, y, s, idx, flip, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-150} width={320} height={320} rx={22} fill={C.cream} stroke={C.ink} strokeWidth={6} />
    <rect x={-160} y={-150} width={320} height={90} rx={22} fill={C.red} stroke={C.ink} strokeWidth={6} />
    {[-90, 90].map((cx) => <rect key={cx} x={cx - 10} y={-176} width={20} height={50} rx={8} fill={C.woodD} />)}
    <text x={0} y={-88} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={40} fill={C.cream} letterSpacing={6}>{label ?? "MONTH"}</text>
    <text x={0} y={90} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.ink}>{MONTHS[idx % 12]}</text>
    {flip > 0 && flip < 1 && (
      <g transform={`translate(${flip * 300} ${-60 + flip * -200}) rotate(${flip * 60})`} opacity={1 - flip}>
        <rect x={-160} y={-60} width={320} height={230} rx={14} fill={C.cream} stroke={C.ink} strokeWidth={5} />
        <text x={0} y={90} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.ink}>{MONTHS[(idx + 11) % 12]}</text>
      </g>
    )}
  </g>
);

export const MiracleWorld: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(2), z = beatEnd(2) + 12;
  if (!on(f, S(2, 1) - 12, z + 8)) return null;
  const fly = ramp(f, S(2, 1) - 12, 26, Easing.out(Easing.quad));
  const release = W(2, 1, 2) - 2; // "miracle"
  const leave = ramp(f, release + 4, 30, Easing.in(Easing.quad));
  const sx = lerp(-400, 300, fly) + leave * 900, sy = lerp(400, 760, fly) - leave * 700;
  const fall = ramp(f, release, 10, Easing.in(Easing.quad));
  const by = lerp(sy + 44 + 40, GROUND - 60, fall);
  const open = ramp(f, release + 10, 8);
  const stand = ramp(f, release + 22, 10, Easing.out(Easing.back(2)));
  const blanket = f >= release;
  return (
    <g opacity={1 - ramp(f, z, 8)}>
      {/* blanket + foal */}
      {blanket && (
        <g>
          {open < 1 ? (
            <g transform={`translate(${sx + 196 * 0.9 - 196 * 0.9 * fall + 540 * fall - (sx + 196 * 0.9) * 0} ${0})`} />
          ) : null}
          <g transform={`translate(${lerp(sx + 176, 540, fall)} ${by})`}>
            <path d={`M ${-150 - open * 110} ${-40 + open * 40} Q 0 ${-90 + open * 70} ${150 + open * 110} ${-40 + open * 40} Q ${150 + open * 110} ${50 - open * 10} 0 ${70 - open * 30} Q ${-150 - open * 110} ${50 - open * 10} ${-150 - open * 110} ${-40 + open * 40} Z`}
              fill="#bfe3ff" stroke={C.ink} strokeWidth={5} />
          </g>
          {open > 0.5 && (
            <Horse x={540} y={GROUND - 10} s={1.45 * lerp(0.6, 1, ramp(f, release + 12, 8, Easing.out(Easing.back(2))))} age={0} splat={1 - stand} blink={bl(f)}
              wag={Math.sin(f / 4) * 14} look={f > S(2, 2) && f < S(2, 4) ? 0 : 0.6} tilt={Math.sin(f / 18) * 4} />
          )}
          {Array.from({ length: 9 }).map((_, i) => {
            const t = release + 12 + i * 2, d = f - t;
            if (d < 0 || d > 26) return null;
            return <Sparkle key={i} x={540 + Math.cos(i * 0.7) * (160 + d * 6)} y={GROUND - 200 + Math.sin(i * 1.7) * (80 + d * 4)} s={Math.sin((d / 26) * Math.PI) * 0.9} rot={d * 8} />;
          })}
        </g>
      )}
      {leave < 1 && <Stork x={sx} y={sy} s={0.9} flap={f * 0.45} bundle={!blanket} sag={1 + Math.sin(f / 4) * 0.08} />}
    </g>
  );
};
export const MiracleScreen: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(2), z = beatEnd(2) + 12;
  if (!on(f, a - 4, z + 8)) return null;
  const cal = win(f, a - 2, S(2, 1) + 4, 6, 6);
  const m0 = S(2, 0) + 2, m1 = E(2, 0) - 2;
  const pos = clamp01((f - m0) / (m1 - m0)) * 10;
  const idx = Math.floor(pos);
  return (
    <g>
      {cal > 0 && (
        <g opacity={cal}>
          <Calendar x={540} y={660} s={pop(f, a - 2, 8)} idx={idx} flip={pos - idx} label={`+${idx + 1} MONTHS`} />
        </g>
      )}
      <Label x={330} y={560} text="horse ✓" s={on(f, W(2, 2, 4), S(2, 3) - 2) ? pop(f, W(2, 2, 4), 8) : 0} size={110} ax={160} ay={190} color={C.ink} />
      <Label x={540} y={700} text="sausage ✓" s={on(f, W(2, 3, 4), S(2, 4) - 2) ? pop(f, W(2, 3, 4), 8) : 0} size={110} ax={0} ay={280} color={C.ink} />
      {f >= W(2, 4, 3) - 2 && (
        <g opacity={1 - ramp(f, z, 8)} transform={`translate(540 560) scale(${pop(f, W(2, 4, 3) - 2, 10)})`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} transform={`rotate(${i * 30 + f})`} d="M 0 0 L -26 -150 L 26 -150 Z" fill={i % 2 ? C.blue : "#9fd6ff"} stroke={C.ink} strokeWidth={4} />
          ))}
          <circle r={118} fill={C.blue} stroke={C.ink} strokeWidth={6} />
          <circle r={92} fill={C.cream} stroke={C.ink} strokeWidth={5} />
          <text y={28} textAnchor="middle" fontFamily={TITLE} fontSize={84} fill={C.ink}>FRANK</text>
          <path d="M -60 110 L -90 260 L -50 230 L -30 270 L -10 120 Z M 60 110 L 90 260 L 50 230 L 30 270 L 10 120 Z" fill={C.blue} stroke={C.ink} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

/* ---------------- 3: first steps ---------------- */
export const Sticky: React.FC<{ f: number; text: string; at: number; until: number }> = ({ f, text, at, until }) => {
  if (!on(f, at, until)) return null;
  return (
    <g transform={`translate(890 300) rotate(5) scale(${pop(f, at, 8)})`} opacity={1 - ramp(f, until - 6, 6)}>
      <rect x={-130} y={-90} width={260} height={180} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
      <rect x={-50} y={-104} width={100} height={30} fill="#ffffffaa" />
      <text x={0} y={34} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={84} fill={C.ink}>{text}</text>
    </g>
  );
};
export const StepsWorld: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(3) - 4, z = beatEnd(3) + 12;
  if (!on(f, a, z)) return null;
  const strain = on(f, W(3, 0, 3), S(3, 1));
  const squash = strain ? Math.sin(f * 1.3) * 0.5 + 0.3 : 0;
  // walk: across with wobble, belly flop in the middle
  const w0 = W(3, 2, 2), w1 = S(3, 3) - 4;
  const walking = on(f, w0, w1);
  const flop0 = w0 + 16;
  const splat = on(f, flop0, flop0 + 14) ? Math.min(1, (f - flop0) / 3) * (1 - ramp(f, flop0 + 10, 4)) : 0;
  const wx = lerp(360, 640, clamp01((f - w0 - (f > flop0 ? Math.min(f - flop0, 14) : 0)) / (w1 - w0 - 14)));
  // run
  const r0 = W(3, 3, 3) - 2, r1 = z;
  const running = f >= r0;
  const rx = lerp(220, 560, clamp01((f - r0) / (r1 - r0)));
  const x = running ? rx : walking || f >= w1 ? wx : 540;
  const snail = f >= S(3, 4) ? lerp(-120, 1180, clamp01((f - S(3, 4)) / (z - S(3, 4)))) : -999;
  return (
    <g opacity={1 - ramp(f, z - 6, 6)}>
      {/* hoof prints */}
      {walking && Array.from({ length: Math.max(0, Math.floor((wx - 360) / 40)) }).map((_, i) => <ellipse key={i} cx={360 + i * 40 - 120} cy={GROUND + 18 + (i % 2) * 14} rx={10} ry={6} fill={C.grass2} />)}
      {running &&
        Array.from({ length: 5 }).map((_, i) => {
          const d = (f - r0 + i * 6) % 30;
          return <circle key={i} cx={rx - 220 - d * 4} cy={GROUND - 10 - d * 1.5} r={14 + d * 1.2} fill="#e9d9b8" opacity={clamp01(0.8 - d / 30)} />;
        })}
      {running && [0, 1, 2].map((i) => <path key={i} d={`M ${rx - 260 - i * 30} ${GROUND - 120 - i * 50} l -120 0`} stroke={C.cream} strokeWidth={8} strokeLinecap="round" opacity={0.8} />)}
      <Horse x={x} y={GROUND} s={1.45} age={0.15} squash={squash} wobble={walking ? 1 : strain ? 0.25 : 0} phase={walking ? f * 0.55 : running ? f * 0.8 : f * 2.5}
        amp={walking ? 28 : 0} bounce={walking ? 6 : running ? 10 : 0} splat={splat} blur={running} tongue={running} blink={strain ? 1 : bl(f)}
        eyeBig={on(f, S(3, 1), S(3, 2)) || (f > S(3, 4) && snail > x - 100) ? 1 : 0} look={snail > -500 ? clamp01((snail - x) / 300) * 1.5 : 0}
        tilt={on(f, S(3, 1), S(3, 2)) ? Math.sin(f / 6) * 8 : 0} wag={Math.sin(f / 4) * 12} />
      {snail > -500 && <Snail x={snail} y={GROUND + 110} s={1.1} helmet />}
      {/* effort lines + sweat */}
      {strain && [0, 1, 2].map((i) => <path key={i} d={`M ${540 + 220 + i * 26} ${GROUND - 300 + i * 30} l 40 -20`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={(f + i) % 6 < 3 ? 1 : 0.3} />)}
    </g>
  );
};
export const StepsScreen: React.FC<{ f: number }> = ({ f }) => {
  const z = beatEnd(3) + 12;
  const standing = on(f, S(3, 1) - 2, S(3, 2) - 2);
  return (
    <g>
      <Sticky f={f} text="Day 1" at={S(3, 0)} until={S(3, 2)} />
      <Sticky f={f} text="Day 2" at={S(3, 2)} until={S(3, 3)} />
      <Sticky f={f} text="Day 3" at={S(3, 3)} until={z} />
      {on(f, W(3, 0, 3), S(3, 1)) && <Label x={540} y={720} text="hnnnnng!" s={pop(f, W(3, 0, 3), 8)} size={110} rot={Math.sin(f) * 3} />}
      {standing && (
        <g opacity={win(f, S(3, 1) - 2, S(3, 2) - 2, 4, 6)}>
          <path d={`M 120 ${GROUND - 92} L 960 ${GROUND - 92}`} stroke={C.red} strokeWidth={6} strokeDasharray="20 14" />
          <Label x={230} y={GROUND - 112} text="lying down" s={pop(f, W(3, 1, 0), 8)} size={64} rot={0} color={C.red} />
          <Label x={870} y={GROUND - 112} text="standing" s={pop(f, W(3, 1, 3), 8)} size={64} rot={0} color={C.red} />
          <Label x={540} y={640} text="same height ✓" s={pop(f, W(3, 1, 4), 8)} size={100} />
        </g>
      )}
      {f >= S(3, 4) && (
        <g transform={`translate(540 560) scale(${pop(f, S(3, 4), 10)})`} opacity={1 - ramp(f, z - 6, 6)}>
          <path d="M -230 60 A 240 240 0 0 1 230 60" fill="none" stroke={C.ink} strokeWidth={50} strokeLinecap="round" />
          <path d="M -230 60 A 240 240 0 0 1 230 60" fill="none" stroke={C.cream} strokeWidth={38} strokeLinecap="round" />
          {[0, 50, 100, 150, 200].map((v, i) => {
            const ang = Math.PI + (i / 4) * Math.PI;
            return <text key={v} x={Math.cos(ang) * 170} y={60 + Math.sin(ang) * 170 + 12} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={34} fill={C.ink}>{v}</text>;
          })}
          {(() => {
            const v = 2 * ramp(f, W(3, 4, 3), 12) + (f > W(3, 4, 3) + 12 ? Math.sin(f) * 0.4 : 0);
            const ang = Math.PI + (v / 200) * Math.PI;
            return <path d={`M 0 60 L ${Math.cos(ang) * 190} ${60 + Math.sin(ang) * 190}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />;
          })()}
          <circle cx={0} cy={60} r={22} fill={C.ink} />
          <text x={0} y={150} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.red} stroke={C.ink} strokeWidth={5} paintOrder="stroke">2 MPH</text>
        </g>
      )}
    </g>
  );
};

/* ---------------- 4: growing up (sideways) ---------------- */
export const growLen = (f: number) => {
  const a = W(4, 1, 2) - 4; // "sideways"
  return lerp(0, 1500, interpolate(f, [a, a + 30, E(4, 2)], [0, 0.55, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }));
};
export const GrowWorld: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(4) - 4, z = beatEnd(4) + 12;
  if (!on(f, a, z)) return null;
  const age = lerp(0.15, 1, ramp(f, S(4, 0), E(4, 0) - S(4, 0), Easing.inOut(Easing.quad)));
  const len = growLen(f);
  const tape = ramp(f, S(4, 2), 26, Easing.inOut(Easing.cubic));
  const knee = ramp(f, S(4, 3) - 6, 14, Easing.out(Easing.back(1.1)));
  const s = 1.4;
  const bw = (lerp(230, 380, age) + len) * s;
  const marks = [S(4, 0) + 4, W(4, 0, 2), W(4, 0, 3), S(4, 1)];
  const backY = GROUND - (lerp(46, 60, age) - 14 + lerp(118, 160, age)) * s;
  return (
    <g opacity={1 - ramp(f, z - 6, 6)}>
      {/* door-frame height chart */}
      <g transform={`translate(${540 - bw / 2 - 260} 0)`}>
        <rect x={-40} y={GROUND - 640} width={80} height={640} fill="#f1d6a8" stroke={C.ink} strokeWidth={5} />
        {marks.map((t, i) =>
          f >= t ? (
            <g key={i} opacity={ramp(f, t, 4)}>
              <path d={`M -40 ${backY} l 80 0`} stroke={C.ink} strokeWidth={5} />
              <text x={50} y={backY - 8 - i * 34} fontFamily={HAND} fontWeight={700} fontSize={40} fill={C.ink}>{["1 mo", "3 mo", "6 mo", "12 mo"][i]}</text>
            </g>
          ) : null,
        )}
      </g>
      <Horse x={540} y={GROUND} s={s} age={age} len={len} blink={bl(f)} wag={Math.sin(f / 5) * 10} phase={f * 0.15} tilt={knee > 0 ? -10 * knee : 0} look={knee > 0 ? -0.6 : 0.3} />
      {tape > 0 && (
        <g>
          <rect x={540 - bw / 2} y={GROUND + 40} width={bw * tape} height={60} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
          {Array.from({ length: Math.floor((bw * tape) / 60) }).map((_, i) => <path key={i} d={`M ${540 - bw / 2 + i * 60} ${GROUND + 40} l 0 ${i % 5 ? 18 : 34}`} stroke={C.ink} strokeWidth={4} />)}
          <rect x={540 - bw / 2 + bw * tape - 30} y={GROUND + 26} width={60} height={88} rx={12} fill={C.red} stroke={C.ink} strokeWidth={5} />
        </g>
      )}
      {knee > 0 && (
        <g transform={`translate(${2180} ${GROUND + 60 + (1 - knee) * -1400})`}>
          <FarmerLegs x={0} y={0} s={1} />
          <path d={`M -1200 ${backY - GROUND - 60} L 200 ${backY - GROUND - 60}`} stroke={C.red} strokeWidth={8} strokeDasharray="26 18" />
        </g>
      )}
    </g>
  );
};
export const GrowScreen: React.FC<{ f: number; zoom: number }> = ({ f, zoom }) => {
  const z = beatEnd(4) + 12;
  return (
    <g>
      <Sticky f={f} text={`Month ${Math.max(1, Math.round(lerp(1, 12, ramp(f, S(4, 0), E(4, 1) - S(4, 0), Easing.linear))))}`} at={S(4, 0)} until={z} />
      {on(f, W(4, 2, 5), z) && <Bouncy f={f} at={W(4, 2, 5)} x={540} y={640} text="12 FT LONG" size={130} step={2} />}
      {on(f, W(4, 3, 2), z) && <Label x={540} y={800} text="still knee high!" s={pop(f, W(4, 3, 2), 8)} size={120} color={C.red} />}
      {zoom < 0 && null}
    </g>
  );
};

/* ---------------- 5: the big race ---------------- */
const RACERS = [
  { lane: 0, n: "3", p: { body: "#9aa0a6", light: "#c5cacf", dark: "#7a8086", mane: "#3a3a3a", maneL: "#555", blaze: false, socks: false } },
  { lane: 1, n: "5", p: { body: "#3b2f2f", light: "#5a4a48", dark: "#2a2020", mane: "#111", maneL: "#333", blaze: true, socks: true } },
  { lane: 2, n: "9", p: { body: "#f1e7d8", light: "#fff", dark: "#d8ccb8", mane: "#c9b79c", maneL: "#e0d3bd", blaze: false, socks: false } },
];
const LANE_Y = [GROUND - 230, GROUND - 130, GROUND - 30, GROUND + 80];
export const RaceWorld: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(5) - 6;
  if (f < a) return null;
  const go = W(5, 0, 4) + 4; // "Derby" -> the bell
  const t = Math.max(0, f - go);
  const gateOpen = f >= go;
  const still = f >= S(5, 2) - 6; // "He's still running": scenery scrolls past Frank
  const frankX = still ? 540 : lerp(430, 520, clamp01(t / 60));
  const scroll = still ? (f - S(5, 2) + 6) * 6 : 0;
  return (
    <g>
      {/* rail posts scrolling */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = ((i * 160 - scroll) % 1440 + 1440) % 1440 - 180;
        return <rect key={i} x={x} y={GROUND - 400} width={16} height={90} fill="#fff" stroke={C.ink} strokeWidth={4} />;
      })}
      <rect x={-200} y={GROUND - 410} width={1500} height={18} fill="#fff" stroke={C.ink} strokeWidth={4} />
      {/* finish sign, far away */}
      {still && (
        <g transform={`translate(${900 - (f - S(5, 2)) * 0.3} ${GROUND - 490})`}>
          <rect x={-8} y={0} width={16} height={100} fill={C.woodD} />
          <rect x={-120} y={-60} width={240} height={70} rx={10} fill={C.cream} stroke={C.ink} strokeWidth={5} />
          <text x={0} y={-12} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={34} fill={C.ink}>FINISH: 1.2 mi</text>
        </g>
      )}
      {/* racers */}
      {!still &&
        RACERS.map((r, i) => (
          <Horse key={i} x={(gateOpen ? t * t * 1.6 + t * 12 : 0) + 250 + r.lane * 75} y={LANE_Y[r.lane]} s={0.5 + r.lane * 0.06} legH={160} palette={r.p} number={r.n}
            phase={gateOpen ? f * 0.7 : 0} amp={gateOpen ? 34 : 0} bounce={gateOpen ? 6 : 0} blink={bl(f + i * 13)} wag={Math.sin(f / 5 + i) * 8} />
        ))}
      <Horse x={frankX} y={LANE_Y[3]} s={0.75} age={1} len={still ? 700 : 520} number="7" phase={gateOpen ? f * 0.85 : 0} blur={gateOpen} tongue={gateOpen}
        sweatband={still} bounce={gateOpen ? 8 : 0} blink={bl(f)} wag={Math.sin(f / 4) * 14} />
      {/* starting line */}
      {!still && (
        <g opacity={1 - ramp(f, go + 40, 10)}>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={i % 2 ? 560 : 580} y={GROUND - 330 + i * 40} width={20} height={40} fill={i % 2 ? "#fff" : C.ink} />
          ))}
          <rect x={540} y={GROUND - 520} width={14} height={200} fill={C.woodD} />
          <rect x={470} y={GROUND - 600} width={160} height={90} rx={12} fill={C.cream} stroke={C.ink} strokeWidth={5} />
          <text x={550} y={GROUND - 540} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={40} fill={C.ink}>START</text>
        </g>
      )}
      {/* tumbleweed in "That was in May" */}
      {on(f, S(5, 1), S(5, 2)) && (
        <g transform={`translate(${lerp(1200, -200, (f - S(5, 1)) / (S(5, 2) - S(5, 1)))} ${GROUND - 60 - Math.abs(Math.sin(f / 3)) * 40}) rotate(${-f * 14})`}>
          {[0, 1, 2, 3].map((k) => <circle key={k} r={40 - k * 8} fill="none" stroke="#b08a55" strokeWidth={5} strokeDasharray="14 9" />)}
        </g>
      )}
      {still && <Snail x={1000} y={GROUND + 170} s={1.0} trophy />}
    </g>
  );
};
export const RaceScreen: React.FC<{ f: number; handle: string }> = ({ f, handle }) => {
  const a = beatStart(5);
  if (f < a - 4) return null;
  const banner = win(f, a, S(5, 1) + 2, 8, 6);
  const cal = win(f, S(5, 1) - 2, S(5, 2) + 2, 6, 6);
  const flips = clamp01((f - (W(5, 1, 3) + 6)) / 20) * 7;
  const idx = 4 + Math.floor(flips);
  const cta = ramp(f, S(5, 3) - 4, 12, Easing.out(Easing.back(1.4)));
  const go = W(5, 0, 4) + 4;
  return (
    <g>
      {banner > 0 && (
        <g opacity={banner} transform={`translate(540 ${lerp(-200, 470, ramp(f, a, 10, Easing.out(Easing.back(1.4))))})`}>
          <path d="M -460 -80 L 460 -80 L 420 0 L 460 80 L -460 80 L -420 0 Z" fill={C.blue} stroke={C.ink} strokeWidth={6} />
          <text x={0} y={-10} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={C.cream} stroke={C.ink} strokeWidth={5} paintOrder="stroke">KENTUCKY DERBY</text>
          <text x={0} y={52} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={38} fill={C.cream} letterSpacing={8}>RACE DAY · MAY</text>
        </g>
      )}
      {f >= go && f < go + 20 && <Label x={800} y={700} text="DING!" s={pop(f, go, 6)} size={110} color={C.red} />}
      {cal > 0 && (
        <g opacity={cal}>
          <Calendar x={540} y={660} s={pop(f, S(5, 1) - 2, 8)} idx={Math.min(11, idx)} flip={idx >= 11 ? 0 : flips - Math.floor(flips)} label="TODAY" />
          {f >= S(5, 2) - 12 && <Label x={540} y={910} text="*crickets*" s={pop(f, S(5, 2) - 12, 8)} size={70} />}
        </g>
      )}
      {on(f, S(5, 2), S(5, 3) + 10) && <Label x={540} y={560} text="still running..." s={pop(f, S(5, 2), 8)} size={110} />}
      {cta > 0 && (
        <g transform={`translate(540 ${lerp(-300, 560, cta)}) rotate(-2)`}>
          <rect x={-450} y={-200} width={900} height={400} rx={40} fill={C.cream} stroke={C.ink} strokeWidth={7} />
          <rect x={-450} y={-200} width={900} height={400} rx={40} fill="none" stroke={C.pink} strokeWidth={16} strokeDasharray="2 26" strokeLinecap="round" transform="scale(0.96)" />
          <text x={0} y={-90} textAnchor="middle" fontFamily={TITLE} fontSize={92} fill={C.orange} stroke={C.ink} strokeWidth={6} paintOrder="stroke">Follow</text>
          <text x={0} y={10} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={62} fill={C.ink}>{handle}</text>
          <text x={0} y={100} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={64} fill={C.ink}>for more questionable science</text>
          <Heart x={400} y={-170} s={0.6} />
          <Sparkle x={-410} y={-170} s={1.1} rot={f * 3} />
        </g>
      )}
    </g>
  );
};
