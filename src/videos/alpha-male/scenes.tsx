/* The scenes in the upper part of the frame, one component per beat. All SVG in a 1080 x 1920 space. */
import { interpolate, Easing, Img, staticFile } from "remotion";
import { C, DISPLAY, COND, MONO, DIR, S, E, W, beatStart, beatEnd, ramp, win, slam, pop, lerp, clamp01, on, rnd } from "./lib";
import { Figure, POSES, runPose, BearSide, Crown, Heart, Stamp, Clock, Egg, Mono, Big } from "./art";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TITLES = ["", "THE DAGESTAN ARC", "BEAR DIPLOMACY", "BREAKFAST OF ALPHAS", "JAWLINE CERTIFICATION", "THE GREAT MOGGING"];

/* ---------------- hook ---------------- */
export const Hook: React.FC<{ f: number }> = ({ f }) => {
  if (f > S(1, 0) + 4) return null;
  const a = win(f, 0, 54, 4, 5);
  const b = win(f, S(0, 2) - 2, S(1, 0) + 2, 4, 8);
  const crack = W(0, 2, 3) + 4;
  return (
    <g>
      <g opacity={a}>
        <Mono x={540} y={400} size={52} color={C.grey} ls={8} opacity={ramp(f, W(0, 0, 0), 5)}>HOW TO BECOME</Mono>
        <Big x={540} y={600} size={190} s={f >= W(0, 0, 3) ? slam(f, W(0, 0, 3)) : 0}>AN ALPHA</Big>
        <Big x={540} y={860} size={300} color={C.red} s={f >= W(0, 0, 5) ? slam(f, W(0, 0, 5)) : 0}>MALE</Big>
      </g>
      <g opacity={b}>
        <Big x={540} y={470} size={210} s={f >= W(0, 2, 0) ? slam(f, W(0, 2, 0)) : 0}>5 STEPS.</Big>
        <Big x={540} y={700} size={150} color={C.red} s={f >= W(0, 2, 2) ? slam(f, W(0, 2, 2)) : 0}>0 FEELINGS.</Big>
        {f >= W(0, 2, 2) && f < crack && <Heart x={540} y={900} s={pop(f, W(0, 2, 2), 8) * 1.1} />}
        {f >= crack &&
          Array.from({ length: 9 }).map((_, i) => {
            const d = f - crack;
            const vx = (rnd(i) - 0.5) * 34, vy = -14 - rnd(i + 9) * 16;
            return (
              <path key={i} transform={`translate(${540 + vx * d} ${880 + vy * d + 1.4 * d * d}) rotate(${d * (rnd(i + 3) - 0.5) * 40})`}
                d={`M0 0 L${18 + rnd(i) * 22} ${-10 - rnd(i + 1) * 20} L${-8 - rnd(i + 2) * 20} ${-24 - rnd(i + 4) * 10} Z`} fill={C.red} />
            );
          })}
      </g>
    </g>
  );
};

/** Over the close-up in the hook: "& MOG EVERYBODY". */
export const HookMog: React.FC<{ f: number }> = ({ f }) => {
  if (!on(f, S(0, 1) - 2, S(0, 2) + 2)) return null;
  const o = win(f, S(0, 1), S(0, 2) + 2, 3, 6);
  return (
    <g opacity={o}>
      <Big x={540} y={1440} size={250} color={C.red} s={f >= W(0, 1, 1) ? slam(f, W(0, 1, 1)) : 0}>& MOG</Big>
      <Big x={540} y={1630} size={138} s={f >= W(0, 1, 2) ? slam(f, W(0, 1, 2)) : 0}>EVERYBODY</Big>
    </g>
  );
};

/* ---------------- step card + header ---------------- */
export const StepCard: React.FC<{ f: number; b: number }> = ({ f, b }) => {
  const a = beatStart(b) - 3;
  const d = f - a;
  if (d < 0 || d > 30) return null;
  const x = interpolate(d, [0, 6, 24, 30], [-1300, 0, 0, 1300], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <g transform={`translate(${x} 0)`}>
      <polygon points="-200,420 1280,330 1280,860 -200,950" fill={C.red} />
      <Mono x={540} y={480} size={46} color={C.bg} ls={18}>STEP</Mono>
      <Big x={540} y={770} size={300} color={C.bone} stroke={false} s={d >= 4 ? slam(f, a + 4, 8) : 0}>{`0${b}`}</Big>
      <text x={540} y={850} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill={C.bg} letterSpacing={6}>{TITLES[b]}</text>
    </g>
  );
};

export const Header: React.FC<{ f: number; b: number }> = ({ f, b }) => {
  const o = win(f, beatStart(b) + 24, beatEnd(b) + 12, 8, 6);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <rect x={60} y={232} width={10} height={58} fill={C.red} />
      <text x={88} y={258} fontFamily={MONO} fontWeight={700} fontSize={26} fill={C.red} letterSpacing={4}>{`STEP 0${b}/05`}</text>
      <text x={88} y={292} fontFamily={COND} fontWeight={700} fontSize={36} fill={C.bone} letterSpacing={4}>{TITLES[b]}</text>
    </g>
  );
};

/* ---------------- step 1: Dagestan ---------------- */
const RANGE_BACK = "0,1000 0,760 120,640 230,720 360,560 470,690 600,600 760,700 880,590 1080,720 1080,1000";
export const Step1: React.FC<{ f: number }> = ({ f }) => {
  const a = S(1, 1) - 4, z = E(1, 4) + 14;
  if (f < a || f > z) return null;
  const o = win(f, a, z, 8, 10);
  const rise = (1 - ramp(f, a, 16)) * 400;
  // the hero peak: lifted, flipped and slammed on "Including the mountain"
  const L = W(1, 4, 2) - 2; // "mountain"
  const lift = interpolate(f, [L - 8, L], [0, -140], { ...cl, easing: Easing.out(Easing.quad) });
  const flip = interpolate(f, [L, L + 10], [0, 180], { ...cl, easing: Easing.in(Easing.quad) });
  const drop = interpolate(f, [L, L + 10], [0, 140 + 260], { ...cl, easing: Easing.in(Easing.quad) });
  const slammed = f >= L + 10;
  // counter 2-3 years
  const days = Math.round(interpolate(f, [S(1, 1) + 4, E(1, 1)], [1, 1095], { ...cl, easing: Easing.in(Easing.quad) }));
  const runA = W(1, 2, 4), runB = E(1, 2) + 2; // "Run up a mountain"
  const u = interpolate(f, [runA, runB], [0, 1], cl);
  const rx = lerp(150, 520, u), ry = lerp(990, 560 + 10, u);
  const eyes = [W(1, 3, 0), W(1, 3, 2) + 2, W(1, 3, 5)];
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id="sun1"><stop offset="0" stopColor={C.red2} /><stop offset="1" stopColor={C.red} /></radialGradient>
      </defs>
      <g transform={`translate(0 ${rise})`}>
        <circle cx={760} cy={600} r={150} fill="url(#sun1)" opacity={0.9} />
        <polygon points={RANGE_BACK} fill={C.dim} />
        {/* hero peak */}
        <g transform={`translate(520 ${780 + lift + drop * 0}) `}>
          <g transform={`translate(0 ${slammed ? 0 : 0}) rotate(${flip})`}>
            <polygon points="-330,220 0,-230 330,220" fill="#232329" />
            <polygon points="0,-230 -70,-135 -30,-150 0,-110 30,-150 70,-135" fill={C.bone} />
          </g>
        </g>
        <rect x={0} y={990} width={1080} height={60} fill={C.bg} />
        {/* days counter */}
        {on(f, S(1, 1), S(1, 2) + 2) && (
          <g opacity={win(f, S(1, 1), S(1, 2) + 2, 4, 4)}>
            <Mono x={540} y={400} size={34} color={C.grey} ls={6}>DAGESTAN · DAY</Mono>
            <Big x={540} y={540} size={140} color={C.bone}>{String(days).padStart(4, "0")}</Big>
          </g>
        )}
        {/* 4 AM + runner */}
        {on(f, S(1, 2) - 2, S(1, 3) + 4) && (
          <g opacity={win(f, S(1, 2) - 2, S(1, 3) + 4, 4, 5)}>
            <Clock x={220} y={470} s={0.9 * pop(f, S(1, 2), 8)} shake={Math.sin(f * 2.2) * 9} />
            <Big x={600} y={500} size={130} color={C.red} s={pop(f, W(1, 2, 3), 8)}>4:00 AM</Big>
            {f >= runA - 2 && <Figure x={rx} y={ry} s={0.62} pose={runPose(f * 0.9)} color={C.bone} />}
          </g>
        )}
        {/* eye contact: three challengers get thrown */}
        {on(f, S(1, 3) - 2, S(1, 4) + 6) && (
          <g opacity={win(f, S(1, 3) - 2, S(1, 4) + 6, 4, 6)}>
            <Figure x={540} y={900} s={0.85} pose={POSES.flex} color={C.bone} />
            {[200, 380, 860].map((x, i) => {
              const t = eyes[i] + 8;
              const d = Math.max(0, f - t);
              const thrown = f >= t;
              return (
                <g key={i}>
                  <Figure x={x + (thrown ? (x < 540 ? -1 : 1) * d * 26 : 0)} y={930 - (thrown ? d * 30 - d * d * 0.8 : 0)} s={0.6}
                    rot={thrown ? (x < 540 ? -1 : 1) * d * 22 : 0} pose={POSES.stand} color={C.grey} />
                  {!thrown && f >= eyes[i] && (
                    <g transform={`translate(${x} 760) scale(${pop(f, eyes[i], 6)})`}>
                      <ellipse cx={-20} cy={0} rx={16} ry={10} fill={C.bone} /><ellipse cx={20} cy={0} rx={16} ry={10} fill={C.bone} />
                      <circle cx={-20} cy={0} r={6} fill={C.red} /><circle cx={20} cy={0} r={6} fill={C.red} />
                    </g>
                  )}
                </g>
              );
            })}
            <Mono x={540} y={420} size={34} color={C.grey} ls={6} opacity={ramp(f, S(1, 3), 6)}>EYE CONTACT DETECTED</Mono>
          </g>
        )}
        {/* dust when the mountain lands */}
        {f >= L + 10 &&
          Array.from({ length: 14 }).map((_, i) => {
            const d = f - L - 10;
            return <circle key={i} cx={520 + (rnd(i) - 0.5) * 60 * (1 + d * 0.9)} cy={980 - rnd(i + 4) * d * 6} r={22 + d * 2.6 * rnd(i + 7)} fill={C.grey} opacity={clamp01(0.7 - d * 0.04)} />;
          })}
      </g>
    </g>
  );
};

/* ---------------- step 2: the bear ---------------- */
const HealthBar: React.FC<{ x: number; label: string; v: number; right?: boolean; col: string }> = ({ x, label, v, right, col }) => (
  <g>
    <rect x={x} y={340} width={420} height={44} fill={C.dim} stroke={C.bone} strokeWidth={5} />
    <rect x={right ? x + 420 * (1 - v) : x} y={340} width={420 * v} height={44} fill={col} />
    <text x={right ? x + 420 : x} y={325} textAnchor={right ? "end" : "start"} fontFamily={MONO} fontWeight={700} fontSize={30} fill={C.bone} letterSpacing={4}>{label}</text>
  </g>
);
export const Step2: React.FC<{ f: number }> = ({ f }) => {
  const a = S(2, 1) - 3, z = beatEnd(2) + 14;
  if (f < a || f > z) return null;
  const o = win(f, a, z, 6, 10);
  const vs = win(f, a, S(2, 2), 6, 5);
  const chart = win(f, S(2, 2) - 2, S(2, 3), 5, 5);
  const score = ramp(f, S(2, 3) - 2, 6);
  const hit = (t: number) => (f >= t && f < t + 6 ? Math.sin((f - t) * 2.5) * 10 : 0);
  return (
    <g opacity={o}>
      {vs > 0 && (
        <g opacity={vs}>
          <polygon points="540,300 1080,300 1080,1000 480,1000" fill={C.red} opacity={0.22} />
          <HealthBar x={60} label="YOU" v={1} col={C.bone} />
          <HealthBar x={600} label="BEAR (MEDIUM)" v={1} right col={C.red} />
          <g transform={`translate(${lerp(-300, 0, ramp(f, a, 8))} 0)`}><Figure x={300 + hit(W(2, 1, 2) + 4)} y={850} s={1.25} pose={POSES.fight} /></g>
          <g transform={`translate(${lerp(400, 0, ramp(f, a, 8))} 0)`}><BearSide x={800} y={990} s={1.0} flip color={C.red} /></g>
          <Big x={540} y={690} size={200} color={C.bone} s={f >= S(2, 1) ? slam(f, S(2, 1)) : 0} rot={-6}>VS</Big>
        </g>
      )}
      {chart > 0 && (
        <g opacity={chart}>
          <line x1={60} x2={1020} y1={960} y2={960} stroke={C.grey} strokeWidth={4} />
          {[{ x: 190, s: 0.45, l: "SMALL" }, { x: 480, s: 0.8, l: "MEDIUM" }, { x: 830, s: 1.25, l: "BIG" }].map((k, i) => (
            <g key={i}>
              <BearSide x={k.x} y={960} s={k.s * pop(f, S(2, 2) + i * 3, 8)} color={i === 1 ? C.red : C.dim} />
              <Mono x={k.x + 10} y={1010 - 20} size={1} color="transparent">.</Mono>
              <Mono x={k.x + 20} y={i === 2 ? 500 : 640} size={34} color={i === 1 ? C.red : C.grey} ls={5}>{k.l}</Mono>
            </g>
          ))}
          {f >= W(2, 2, 2) && <Big x={850} y={830} size={300} color={C.red} s={slam(f, W(2, 2, 2))} stroke={false}>✕</Big>}
          {f >= W(2, 2, 5) && (
            <ellipse cx={500} cy={850} rx={190} ry={150} fill="none" stroke={C.red} strokeWidth={12}
              strokeDasharray={1100} strokeDashoffset={1100 * (1 - ramp(f, W(2, 2, 5), 10))} transform="rotate(-8 500 850)" />
          )}
        </g>
      )}
      {score > 0 && (
        <g opacity={score} transform={`translate(0 ${(1 - score) * 60})`}>
          <HealthBar x={60} label="YOU" v={0.08} col={C.bone} />
          <HealthBar x={600} label="BEAR (MEDIUM)" v={0.06} right col={C.red} />
          <rect x={140} y={460} width={800} height={300} rx={20} fill={C.bg2} stroke={C.bone} strokeWidth={6} />
          <Mono x={540} y={530} size={34} color={C.grey} ls={8}>OFFICIAL SCORE</Mono>
          <Big x={330} y={700} size={150} stroke={false}>{f >= W(2, 3, 2) ? "10" : "9"}</Big>
          <Big x={540} y={690} size={110} color={C.grey} stroke={false}>:</Big>
          <Big x={750} y={700} size={150} color={C.red} stroke={false}>9</Big>
          <Stamp x={540} y={890} text="WIN ON POINTS" s={f >= W(2, 3, 1) ? slam(f, W(2, 3, 1)) : 0} rot={-6} size={80} />
        </g>
      )}
    </g>
  );
};

/* ---------------- step 3: thirty raw eggs ---------------- */
export const Step3: React.FC<{ f: number }> = ({ f }) => {
  const a = S(3, 1) - 3, z = beatEnd(3) + 14;
  if (f < a || f > z) return null;
  const o = win(f, a, z, 6, 10);
  const e0 = W(3, 1, 0), e1 = E(3, 1) + 4;
  const count = Math.round(clamp01((f - e0) / (e1 - e0)) * 30);
  const fill = count / 30;
  const glassX = 540, top = 470, bot = 960, w0 = 300, w1 = 230;
  const label = ramp(f, S(3, 3) - 3, 8, Easing.out(Easing.back(1.2)));
  return (
    <g opacity={o}>
      <g transform={`translate(${-label * 230} 0)`}>
        {/* glass */}
        <clipPath id="glass3"><polygon points={`${glassX - w0 / 2},${top} ${glassX + w0 / 2},${top} ${glassX + w1 / 2},${bot} ${glassX - w1 / 2},${bot}`} /></clipPath>
        <g clipPath="url(#glass3)">
          <rect x={300} y={bot - (bot - top - 30) * fill} width={480} height={600} fill="#f2b705" />
          <rect x={300} y={bot - (bot - top - 30) * fill - 8} width={480} height={26} fill="#fff6d0" opacity={0.85} />
          {Array.from({ length: count }).map((_, i) => (
            <circle key={i} cx={glassX - 90 + rnd(i) * 180} cy={bot - 30 - rnd(i + 50) * (bot - top - 60) * fill} r={20} fill="#ff9d00" />
          ))}
          {f >= S(3, 2) &&
            Array.from({ length: 22 }).map((_, i) => {
              const t0 = S(3, 2) + i * 1.2, d = f - t0;
              if (d < 0) return null;
              const y = Math.min(bot - 40 - rnd(i + 3) * 200, top - 60 + d * 40);
              return <path key={i} transform={`translate(${glassX - 100 + rnd(i + 7) * 200} ${y}) rotate(${rnd(i) * 360})`} d="M0 0 L24 6 L8 22 Z" fill={C.bone} />;
            })}
        </g>
        <polygon points={`${glassX - w0 / 2},${top} ${glassX + w0 / 2},${top} ${glassX + w1 / 2},${bot} ${glassX - w1 / 2},${bot}`} fill="none" stroke={C.bone} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M${glassX - w0 / 2 + 26} ${top + 30} L${glassX - w1 / 2 + 24} ${bot - 30}`} stroke="#fff" strokeWidth={8} opacity={0.25} />
        {/* falling eggs */}
        {Array.from({ length: 30 }).map((_, i) => {
          const t0 = e0 - 8 + ((e1 - e0) * i) / 30, d = f - t0;
          if (d < 0 || d > 8) return null;
          return <Egg key={i} x={glassX - 60 + rnd(i + 20) * 120} y={240 + d * 32} rot={d * 30 * (rnd(i) - 0.5)} s={0.9} />;
        })}
        <Mono x={glassX} y={410} size={44} color={C.bone} ls={4}>{`RAW EGGS ×${String(count).padStart(2, "0")}`}</Mono>
        <Stamp x={glassX} y={700} text="SHELLS: INCLUDED" s={f >= W(3, 2, 1) ? slam(f, W(3, 2, 1)) : 0} rot={-12} size={74} />
      </g>
      {label > 0 && (
        <g transform={`translate(${lerp(1100, 690, label)} 380)`}>
          <rect x={0} y={0} width={360} height={560} fill={C.bone} />
          <text x={18} y={58} fontFamily={DISPLAY} fontSize={54} fill={C.bg}>NUTRITION</text>
          <text x={18} y={112} fontFamily={DISPLAY} fontSize={54} fill={C.bg}>FACTS</text>
          <rect x={18} y={128} width={324} height={14} fill={C.bg} />
          {[
            ["Serving", "30 eggs"],
            ["Protein", "190 g"],
            ["CALCIUM", "9000%"],
            ["Feelings", "0 g"],
            ["Regrets", "0 g"],
            ["Aura", "MAX"],
          ].map(([k, v], i) => {
            const hot = k === "CALCIUM";
            return (
              <g key={k} opacity={ramp(f, S(3, 3) + 2 + i * 2, 4)}>
                {hot && <rect x={10} y={150 + i * 66} width={340} height={58} fill={C.red} />}
                <text x={20} y={192 + i * 66} fontFamily={COND} fontWeight={700} fontSize={34} fill={hot ? C.bone : C.bg}>{k}</text>
                <text x={340} y={192 + i * 66} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={30} fill={hot ? C.bone : C.bg}>{v}</text>
                <rect x={18} y={206 + i * 66} width={324} height={3} fill={C.bg} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/* ---------------- step 4: jawline license ---------------- */
const PROFILE = "M380 980 L380 820 C 360 780, 330 740, 330 690 C 330 620, 340 560, 360 520 C 380 430, 470 380, 560 380 C 660 380, 720 440, 735 520 C 742 560, 745 590, 770 630 C 780 645, 772 655, 755 660 L 750 690 C 760 700, 752 712, 745 716 C 752 730, 744 760, 720 770 C 700 776, 680 776, 668 790 L 560 830 L 540 980 Z";
export const Step4: React.FC<{ f: number }> = ({ f }) => {
  const a = S(4, 1) - 3, z = S(4, 2) + 4;
  if (f < a || f > z) return null;
  const o = win(f, a, z, 6, 6);
  const jaw = ramp(f, W(4, 1, 4) - 4, 10);
  const card = ramp(f, W(4, 1, 7) - 2, 9, Easing.out(Easing.back(1.4)));
  return (
    <g opacity={o}>
      <g opacity={1 - card * 0.75}>
        <path d={PROFILE} fill={C.dim} />
        <path d="M 745 716 C 752 730, 744 760, 720 770 C 700 776, 680 776, 668 790 L 560 830" fill="none" stroke={C.red} strokeWidth={14}
          strokeLinecap="round" strokeDasharray={360} strokeDashoffset={360 * (1 - jaw)} />
        {jaw > 0 && (
          <g opacity={jaw}>
            <path d="M 560 830 L 860 830 M 560 830 L 690 640" stroke={C.bone} strokeWidth={4} />
            <path d="M 660 830 A 100 100 0 0 0 617 748" fill="none" stroke={C.bone} strokeWidth={4} />
            <Mono x={800} y={780} size={48} color={C.red} anchor="start">90.0°</Mono>
            <Mono x={800} y={830} size={24} color={C.grey} anchor="start">LEGALLY A WEAPON</Mono>
          </g>
        )}
      </g>
      {card > 0 && (
        <g transform={`translate(540 640) rotate(${lerp(-25, -4, card)}) scale(${card})`}>
          <rect x={-410} y={-250} width={820} height={500} rx={28} fill={C.bone} />
          <rect x={-410} y={-250} width={820} height={96} rx={28} fill={C.red} />
          <rect x={-410} y={-180} width={820} height={26} fill={C.red} />
          <text x={-380} y={-184} fontFamily={DISPLAY} fontSize={60} fill={C.bone} letterSpacing={3}>JAWLINE LICENSE</text>
          <text x={370} y={-186} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={24} fill={C.bone}>CLASS A</text>
          <foreignObject x={-380} y={-130} width={250} height={300}>
            <Img src={staticFile(`${DIR}/avatar.png`)} style={{ width: 250, height: 300, objectFit: "cover", filter: "grayscale(1) contrast(1.3)" }} />
          </foreignObject>
          {[
            ["HOLDER", "THE ALPHA"],
            ["ANGLE", "90.0°"],
            ["RESTRICTIONS", "CANNOT SMILE"],
            ["EXPIRES", "NEVER"],
          ].map(([k, v], i) => (
            <g key={k}>
              <text x={-100} y={-96 + i * 76} fontFamily={MONO} fontWeight={700} fontSize={20} fill={C.grey}>{k}</text>
              <text x={-100} y={-62 + i * 76} fontFamily={COND} fontWeight={700} fontSize={40} fill={C.bg}>{v}</text>
            </g>
          ))}
          {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-100 + i * 12} y={200} width={rnd(i) > 0.5 ? 7 : 3} height={36} fill={C.bg} />)}
          <Stamp x={250} y={120} text="APPROVED" s={f >= W(4, 1, 7) + 8 ? slam(f, W(4, 1, 7) + 8) : 0} rot={-14} size={64} />
        </g>
      )}
    </g>
  );
};

/** "*nods*" over the close-up. */
export const NodText: React.FC<{ f: number }> = ({ f }) => {
  const a = W(4, 2, 3) + 2; // "nods"
  if (!on(f, a, beatEnd(4) + 22)) return null;
  return (
    <g opacity={win(f, a, beatEnd(4) + 22, 4, 6)}>
      <text x={540} y={1560} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontStyle="italic" fontSize={64} fill={C.bone} letterSpacing={6}>*nods*</text>
    </g>
  );
};

/* ---------------- step 5: the mogging ---------------- */
export const Step5: React.FC<{ f: number }> = ({ f }) => {
  const a = S(5, 1) - 3, z = S(5, 4) + 4;
  if (f < a || f > z) return null;
  const o = win(f, a, z, 6, 6);
  const door = win(f, a, S(5, 2), 5, 4);
  const open = ramp(f, a + 2, 12);
  const crowd = win(f, S(5, 2) - 2, S(5, 3), 4, 4);
  const mirror = ramp(f, S(5, 3) - 2, 6);
  const crack = W(5, 3, 3);
  const walk = ramp(f, W(5, 1, 0) + 6, 22, Easing.linear);
  return (
    <g opacity={o}>
      {door > 0 && (
        <g opacity={door}>
          <polygon points={`400,960 680,960 ${680 + 260 * open},1010 ${400 - 260 * open},1010`} fill={C.bone} opacity={0.35 * open} />
          <rect x={390} y={420} width={300} height={540} fill={C.bone} />
          <Figure x={540} y={900 - 40 * walk} s={lerp(0.55, 0.95, walk)} pose={Math.floor(f / 5) % 2 ? POSES.walk : POSES.stand} color={C.bg} />
          <polygon points={`390,420 ${390 + 300 * (1 - open * 0.85)},${420 - 40 * open} ${390 + 300 * (1 - open * 0.85)},${960 + 40 * open} 390,960`} fill="#26262c" stroke={C.dim} strokeWidth={6} />
          <rect x={370} y={400} width={340} height={20} fill={C.dim} />
          <Mono x={540} y={370} size={30} color={C.grey} ls={6}>ANY ROOM</Mono>
        </g>
      )}
      {crowd > 0 && (
        <g opacity={crowd}>
          {[150, 345, 540, 735, 930].map((x, i) => {
            const t = W(5, 2, 2) - 4 + i * 4;
            const m = f >= t;
            return (
              <g key={i}>
                <Figure x={x} y={920 + (m ? 26 : 0)} s={m ? 0.62 : 0.8} pose={POSES.stand} color={m ? C.dim : C.grey} rot={m ? (i % 2 ? 6 : -6) : 0} />
                <Stamp x={x} y={650} text="MOGGED" s={m ? slam(f, t, 7) * 0.62 : 0} rot={i % 2 ? 10 : -10} size={70} />
              </g>
            );
          })}
        </g>
      )}
      {mirror > 0 && (
        <g opacity={mirror}>
          <ellipse cx={540} cy={680} rx={230} ry={310} fill="#1d2228" stroke={C.grey} strokeWidth={16} />
          <Figure x={540} y={830} s={0.95} pose={f >= crack ? POSES.stand : POSES.flex} color={f >= crack ? C.dim : "#5d6670"} />
          {f >= crack &&
            [[0, -1], [0.8, -0.6], [1, 0.3], [0.4, 1], [-0.5, 0.9], [-1, 0.1], [-0.7, -0.7]].map(([dx, dy], i) => {
              const L = 320 * ramp(f, crack, 5);
              return <path key={i} d={`M540 680 l${dx * L * 0.4 + (rnd(i) - 0.5) * 30} ${dy * L * 0.4} l${dx * L * 0.6} ${dy * L * 0.6}`} stroke={C.bone} strokeWidth={5} fill="none" />;
            })}
          <Stamp x={540} y={1020} text="MOGGED" s={f >= crack + 2 ? slam(f, crack + 2) : 0} rot={-8} size={90} />
        </g>
      )}
    </g>
  );
};

/** Gold rays + "ALPHA" over the coronation close-up. */
export const Coronation: React.FC<{ f: number }> = ({ f }) => {
  const a = S(5, 4), z = 1113;
  if (!on(f, a - 2, z)) return null;
  const t = W(5, 4, 4);
  return (
    <g>
      {f >= t && <Big x={540} y={1700} size={230} color={C.gold} s={slam(f, t)}>ALPHA</Big>}
      {f >= t && <Mono x={540} y={1765} size={30} color={C.bone} ls={10} opacity={ramp(f, t + 6, 6)}>CERTIFIED · UNDISPUTED</Mono>}
    </g>
  );
};

/* ---------------- the twist ---------------- */
export const Twist: React.FC<{ f: number; handle: string }> = ({ f, handle }) => {
  const w0 = S(6, 0);
  if (f < w0 - 1) return null;
  const wrong = win(f, w0, S(6, 1) - 2, 2, 8);
  const title = win(f, S(6, 1) - 2, S(6, 2) - 2, 4, 6);
  const cta = ramp(f, S(6, 2) - 4, 10, Easing.out(Easing.back(1.3)));
  const click = W(6, 2, 1) + 6;
  const followed = f >= click + 3;
  const paw = interpolate(f, [S(6, 2) + 4, click, click + 3, click + 12], [0, 1, 1, 1], cl);
  return (
    <g>
      {wrong > 0 && <Big x={540} y={720} size={300} color={C.red} s={slam(f, w0, 8)} rot={-5} opacity={wrong}>WRONG.</Big>}
      {title > 0 && (
        <g opacity={title}>
          <Big x={540} y={560} size={190} s={f >= W(6, 1, 1) ? slam(f, W(6, 1, 1)) : 0}>THE BEAR</Big>
          <Big x={540} y={760} size={150} color={C.gold} s={f >= W(6, 1, 3) ? slam(f, W(6, 1, 3)) : 0}>IS THE ALPHA</Big>
        </g>
      )}
      {cta > 0 && (
        <g transform={`translate(540 640) scale(${cta})`}>
          <rect x={-460} y={-210} width={920} height={420} rx={36} fill={C.bg2} stroke={C.red} strokeWidth={8} />
          <Mono x={0} y={-140} size={30} color={C.grey} ls={8}>MORE ALPHA CONTENT</Mono>
          <text x={0} y={-50} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill={C.bone}>{handle}</text>
          <g transform={`scale(${f >= click && f < click + 4 ? 0.92 : 1})`}>
            <rect x={-290} y={10} width={580} height={130} rx={65} fill={followed ? C.dim : C.red} />
            <text x={followed ? -30 : 0} y={100} textAnchor="middle" fontFamily={DISPLAY} fontSize={74} fill={C.bone} letterSpacing={4}>{followed ? "FOLLOWING" : "FOLLOW"}</text>
            {followed && <path d="M168 72 l22 24 l40 -46" fill="none" stroke={C.bone} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
          {paw > 0 && (
            <g transform={`translate(${lerp(520, 330, paw)} ${lerp(460, 150, paw)}) scale(${f >= click && f < click + 4 ? 0.85 : 1})`}>
              <ellipse cx={0} cy={30} rx={56} ry={48} fill={C.bear} stroke="#140b05" strokeWidth={6} />
              {[-40, -14, 14, 40].map((x, i) => <ellipse key={i} cx={x} cy={-26 - (i === 1 || i === 2 ? 8 : 0)} rx={17} ry={20} fill={C.bear} stroke="#140b05" strokeWidth={6} />)}
              <ellipse cx={0} cy={36} rx={28} ry={22} fill={C.bearL} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Gold crown: drops on the alpha in the coronation, then flies to the bear on "Wrong." */
export const crownPos = (f: number, alpha: { x: number; y: number; s: number }) => {
  const land = W(5, 4, 4);
  const knock = S(6, 0) + 2;
  if (f < W(5, 4, 1)) return null;
  if (f < knock) {
    const d = ramp(f, W(5, 4, 1), land - W(5, 4, 1), Easing.in(Easing.quad));
    return { x: alpha.x, y: lerp(alpha.y - 700, alpha.y, d), s: alpha.s, rot: lerp(-20, -6, d) };
  }
  const u = ramp(f, knock, 22, Easing.inOut(Easing.quad));
  const from = { x: 540, y: 1268 }, to = { x: 540, y: 1405 };
  return { x: lerp(from.x - 40, to.x, u), y: lerp(from.y, to.y, u) - Math.sin(u * Math.PI) * 420, s: lerp(0.55, 1.1, u), rot: lerp(-6, 360 - 8, u) };
};
export { Crown };
