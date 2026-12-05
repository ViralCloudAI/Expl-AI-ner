import { interpolate, Easing, staticFile } from "remotion";
import { C, FONT, seg, beatStart, ramp, pop, lerp, clamp01 } from "./lib";
import { Bunker, Ball, BALL_REST, SideClub, headAt, Splash, Label, fade, FLAG } from "./parts";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const P = { x: 540, y: 330 }; // hands / swing pivot in the side view

/** Beat 1: the wrong way, picking the ball clean into the lip. */
export const Beat1: React.FC<{ f: number }> = ({ f }) => {
  const end = beatStart(1) + 4;
  const op = fade(f, 0, end);
  if (op <= 0) return null;
  const s1 = seg(0, 1).start;
  const impact = s1 + 22;
  const theta = interpolate(f, [s1, impact, impact + 12], [-1.9, 0, 1.3], { ...cl, easing: Easing.inOut(Easing.quad) });
  const clubOp = fade(f, s1, impact + 24, 6);
  // ball: rest -> thin shot into the lip -> drops back into the sand
  let bx = BALL_REST.x, by = BALL_REST.y;
  if (f >= impact) {
    const t1 = clamp01((f - impact) / 9);
    const t2 = clamp01((f - impact - 9) / 14);
    if (t2 <= 0) { bx = lerp(520, 784, t1); by = lerp(677, 600, t1) - Math.sin(t1 * Math.PI) * 40; }
    else { bx = lerp(784, 640, t2); by = lerp(600, 677, t2 * t2); }
  }
  const xOp = ramp(f, impact + 26, 6);
  const shake = f > seg(0, 2).start && f < seg(0, 2).start + 12 ? Math.sin(f * 2.2) * 6 : 0;
  return (
    <g opacity={op}>
      <Bunker color={0} />
      <Label f={f} at={6} x={540} y={150} text="GREENSIDE BUNKER" size={48} color="#bdbdc4" />
      <SideClub px={P.x} py={P.y} len={345} theta={theta} opacity={clubOp} color="#9a9aa3" />
      <Ball x={bx} y={by} />
      {f >= impact && f < impact + 9 && <line x1={520} y1={677} x2={bx} y2={by} stroke="#fff" strokeWidth={3} strokeDasharray="6 8" opacity={0.6} />}
      <g opacity={xOp} transform={`translate(${shake} 0)`}>
        <g transform={`translate(640 640) scale(${pop(f, impact + 26, 10)})`}>
          <line x1={-34} y1={-34} x2={34} y2={34} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
          <line x1={34} y1={-34} x2={-34} y2={34} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </g>
        <Label f={f} at={impact + 28} x={540} y={250} text="PICKED IT CLEAN" color={C.red} size={60} />
      </g>
    </g>
  );
};

/** Beat 2: open the face, then grip; the bounce skids. */
export const Beat2: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(1), end = beatStart(2) + 4;
  const op = fade(f, a - 4, end);
  if (op <= 0) return null;
  const sOpen = seg(1, 0).start, sGrip = seg(1, 1).start, sBounce = seg(1, 2).start;
  const topView = f < sBounce;
  const ang = interpolate(f, [sOpen + 14, sOpen + 34], [0, 30], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const hands = pop(f, sGrip + 2, 10);
  const cx = 470, cy = 560; // clubhead centre, behind the ball
  return (
    <g opacity={op}>
      {topView ? (
        <g opacity={fade(f, a - 4, sBounce + 4, 6)}>
          <rect x={90} y={300} width={900} height={560} rx={260} fill="#2b2519" stroke={C.sandDark} strokeWidth={4} />
          <Label f={f} at={a} x={540} y={170} text="OPEN THE FACE" size={60} color={C.orange} />
          {/* target line */}
          <line x1={560} y1={560} x2={960} y2={560} stroke="#fff" strokeWidth={4} strokeDasharray="14 12" opacity={0.5} />
          <polygon points="960,540 1000,560 960,580" fill="#fff" opacity={0.7} />
          <text x={950} y={520} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" opacity={0.7}>TARGET</text>
          <Ball x={560} y={560} r={18} />
          <g transform={`rotate(${ang} ${cx} ${cy})`}>
            {/* shaft runs up to the golfer's hands */}
            <line x1={cx} y1={cy - 70} x2={cx - 10} y2={330} stroke="#cfd2d8" strokeWidth={8} strokeLinecap="round" />
            <rect x={cx - 14} y={cy - 80} width={34} height={160} rx={16} fill="#c9ccd2" stroke="#fff" strokeWidth={3} />
            <line x1={cx + 20} y1={cy - 70} x2={cx + 20} y2={cy + 70} stroke={C.orange} strokeWidth={6} />
            {/* face direction */}
            <line x1={cx + 26} y1={cy} x2={cx + 200} y2={cy} stroke={C.orange} strokeWidth={5} strokeDasharray="10 8" opacity={ramp(f, sOpen + 10, 8)} />
            {hands > 0 && (
              <g transform={`translate(${cx - 10} 350) rotate(${-ang}) scale(${hands})`}>
                <ellipse cx={0} cy={10} rx={46} ry={30} fill="#c98f6f" stroke="#fff" strokeWidth={3} />
                <ellipse cx={6} cy={-24} rx={42} ry={26} fill="#b77d5e" stroke="#fff" strokeWidth={3} />
              </g>
            )}
          </g>
          {ang > 1 && (
            <g opacity={ramp(f, sOpen + 16, 8)}>
              <path d={`M ${cx + 180} ${cy} A 180 180 0 0 1 ${cx + 180 * Math.cos((ang * Math.PI) / 180)} ${cy + 180 * Math.sin((ang * Math.PI) / 180)}`} fill="none" stroke={C.orange} strokeWidth={4} />
              <text x={cx + 220} y={cy + 70} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.orange}>{Math.round(ang)}°</text>
            </g>
          )}
          <Label f={f} at={sGrip + 4} x={760} y={370} text="THEN GRIP" size={46} color="#fff" />
        </g>
      ) : (
        <g opacity={fade(f, sBounce - 2, end, 6)}>
          <Label f={f} at={sBounce} x={540} y={170} text="LET THE BOUNCE SKID" size={56} color={C.orange} />
          {/* side view of the sole skidding along the sand */}
          <rect x={60} y={600} width={960} height={200} rx={30} fill="#2b2519" />
          <line x1={60} y1={600} x2={1020} y2={600} stroke={C.sand} strokeWidth={6} />
          {(() => {
            const t = interpolate(f, [sBounce + 4, sBounce + 40], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
            const x = lerp(160, 860, t);
            return (
              <g>
                <Splash t={(f - sBounce - 18) / 30} x0={x - 40} y0={600} n={40} />
                <g transform={`translate(${x} 588)`}>
                  <line x1={-40} y1={-20} x2={-140} y2={-260} stroke="#cfd2d8" strokeWidth={8} strokeLinecap="round" />
                  <path d="M-70 -30 L 40 -50 Q 70 -40 66 -8 L 60 10 Q 0 22 -60 14 Q -80 0 -70 -30 Z" fill="#c9ccd2" stroke="#fff" strokeWidth={3} />
                  <path d="M-60 14 Q 0 24 60 10" fill="none" stroke={C.orange} strokeWidth={7} />
                </g>
                <g opacity={ramp(f, sBounce + 10, 8)}>
                  <line x1={x} y1={640} x2={x} y2={700} stroke={C.orange} strokeWidth={4} />
                  <text x={x} y={745} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.orange}>BOUNCE</text>
                </g>
              </g>
            );
          })()}
        </g>
      )}
    </g>
  );
};

/** Beat 3: stance from above. Golfer stands north of the ball, target to the right. */
export const Beat3: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(2), end = beatStart(3) + 4;
  const op = fade(f, a - 4, end);
  if (op <= 0) return null;
  const sWide = seg(2, 0).start, sDig = seg(2, 1).start, sBall = seg(2, 2).start, sWeight = seg(2, 3).start;
  const spread = interpolate(f, [sWide + 6, sWide + 24], [90, 190], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const wiggle = f > sDig && f < sDig + 36 ? Math.sin((f - sDig) * 1.4) * 5 : 0;
  const dug = ramp(f, sDig + 10, 14);
  const ballX = interpolate(f, [sBall + 2, sBall + 18], [540, 620], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const weight = ramp(f, sWeight + 6, 24);
  const feet = [
    { x: 540 - spread, lead: false },
    { x: 540 + spread, lead: true },
  ];
  return (
    <g opacity={op}>
      <rect x={90} y={250} width={900} height={600} rx={260} fill="#2b2519" stroke={C.sandDark} strokeWidth={4} />
      <Label f={f} at={a} x={540} y={170} text="SET UP" size={60} color={C.yellow} />
      <line x1={140} y1={640} x2={940} y2={640} stroke="#fff" strokeWidth={3} strokeDasharray="12 12" opacity={0.35} />
      <polygon points="940,624 972,640 940,656" fill="#fff" opacity={0.5} />
      {feet.map((ft, i) => (
        <g key={i} transform={`translate(${ft.x + wiggle} 450)`}>
          {dug > 0 && <ellipse cx={0} cy={6} rx={62 + 10 * dug} ry={92 + 10 * dug} fill="none" stroke={C.sand} strokeWidth={4} strokeDasharray="8 8" opacity={dug} />}
          <path d="M-34 -70 Q 0 -96 34 -70 L 40 40 Q 30 92 0 94 Q -30 92 -40 40 Z" fill="#3b3b44" stroke="#bdbdc4" strokeWidth={3} />
          <text x={0} y={-118} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#9a9aa3">{ft.lead ? "FRONT" : "BACK"}</text>
        </g>
      ))}
      <Ball x={ballX} y={640} r={18} />
      <Label f={f} at={sWide + 8} x={540} y={300} text="WIDE" size={40} color="#fff" />
      <Label f={f} at={sDig + 12} x={200} y={300} text="DIG IN" size={36} color={C.sand} />
      {f >= sBall && (
        <g opacity={ramp(f, sBall + 4, 8)}>
          <Label f={f} at={sBall + 4} x={620} y={720} text="BALL FORWARD" size={38} color={C.yellow} />
        </g>
      )}
      {weight > 0 && (
        <g>
          <rect x={300} y={770} width={480} height={34} rx={17} fill="#1a1a1f" stroke="#555" strokeWidth={2} />
          <rect x={300} y={770} width={480 * 0.4} height={34} rx={17} fill="#666" opacity={weight} />
          <rect x={300 + 480 * 0.4} y={770} width={480 * 0.6 * weight} height={34} rx={17} fill={C.yellow} />
          <text x={290} y={798} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#aaa">40%</text>
          <text x={790} y={798} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.yellow}>60%</text>
        </g>
      )}
    </g>
  );
};

const ARC = { len: 375 }; // bottoms out under the ball: enters the sand ~85 px behind it
const entryX = 435;

/** Beat 4: hit the sand two inches behind, the sand throws the ball out. Then a slow-motion replay. */
export const Beat4: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(3), end = beatStart(4) + 4;
  const op = fade(f, a - 4, end);
  if (op <= 0) return null;
  const sArc = seg(3, 0).start, sThrow = seg(3, 1).start, sSlow = seg(3, 2).start;
  const color = ramp(f, a, 20);
  const swing = (t0: number, speed: number) => {
    const u = (f - t0) / speed;
    const theta = interpolate(u, [0, 14, 22], [-1.9, 0, 1.5], { ...cl, easing: Easing.inOut(Easing.quad) });
    const splashT = (u - 11) / 30;
    let bx = BALL_REST.x, by = BALL_REST.y;
    if (u > 12) {
      const t = clamp01((u - 12) / 34);
      bx = lerp(BALL_REST.x, FLAG.x - 70, t);
      by = lerp(BALL_REST.y, FLAG.y - 14, t) - Math.sin(t * Math.PI) * 340;
    }
    return { theta, splashT, bx, by, u };
  };
  const slow = f >= sSlow;
  const s = slow ? swing(sSlow, 2) : swing(sThrow, 1);
  const showSwing = f >= sThrow;
  const head = headAt(540, P.y, ARC.len, s.theta);
  return (
    <g opacity={op}>
      <Bunker color={color} />
      <Label f={f} at={a} x={540} y={150} text="HIT THE SAND, NOT THE BALL" size={50} color={C.green} />
      {/* swing arc guide */}
      <g opacity={ramp(f, sArc + 6, 14)}>
        <path d={`M ${540 - ARC.len * Math.sin(1.9)} ${P.y + ARC.len * Math.cos(1.9)} A ${ARC.len} ${ARC.len} 0 0 0 ${540 + ARC.len * Math.sin(1.5)} ${P.y + ARC.len * Math.cos(1.5)}`} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="10 12" opacity={0.45} />
        <line x1={entryX} y1={660} x2={entryX} y2={720} stroke={C.green} strokeWidth={5} />
        <line x1={entryX} y1={735} x2={BALL_REST.x} y2={735} stroke={C.green} strokeWidth={4} />
        <text x={(entryX + BALL_REST.x) / 2} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.green}>2 IN</text>
      </g>
      {showSwing && <SideClub px={540} py={P.y} len={ARC.len} theta={s.theta} opacity={s.u < 30 ? 1 : clamp01(1 - (s.u - 30) / 8)} />}
      {showSwing && <Splash t={s.splashT} x0={entryX} y0={690} n={80} />}
      <Ball x={showSwing ? s.bx : BALL_REST.x} y={showSwing ? s.by : BALL_REST.y} />
      {slow && (
        <g>
          <rect x={40} y={40} width={210} height={58} rx={12} fill={C.red} opacity={0.9} />
          <text x={145} y={81} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#fff">SLOW-MO</text>
          {s.u > 10 && s.u < 18 && (
            <g>
              <line x1={540} y1={head.y} x2={540} y2={BALL_REST.y + 14} stroke="#fff" strokeWidth={3} />
              <text x={600} y={610} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">NO CONTACT</text>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Beat 5: accelerate through and hold a full finish. */
export const Beat5: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(4), end = beatStart(5) + 4;
  const op = fade(f, a - 4, end);
  if (op <= 0) return null;
  const sAcc = seg(4, 1).start, sFin = seg(4, 2).start;
  const theta = interpolate(f, [a + 4, sAcc + 10, sFin + 6, sFin + 20], [-1.9, 0.2, 2.2, 2.45], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const speed = interpolate(f, [a, sAcc, sAcc + 24, sFin + 10], [0.15, 0.35, 0.95, 0.9], cl);
  const trail = [0.18, 0.36, 0.54].map((k) => interpolate(f - k * 10, [a + 4, sAcc + 10, sFin + 6, sFin + 20], [-1.9, 0.2, 2.2, 2.45], { ...cl, easing: Easing.inOut(Easing.cubic) }));
  const decel = f < sAcc;
  return (
    <g opacity={op}>
      <Bunker color={1} opacity={0.55} />
      <Label f={f} at={a} x={300} y={120} text={decel ? "DON'T SLOW DOWN" : "ACCELERATE"} size={56} color={C.blue} />
      {trail.map((t, i) => (
        <SideClub key={i} px={540} py={P.y} len={ARC.len} theta={t} opacity={0.12 + i * 0.08} color={C.blue} />
      ))}
      <SideClub px={540} py={P.y} len={ARC.len} theta={theta} />
      {/* speed gauge */}
      <g transform="translate(190 760)">
        <path d="M -120 0 A 120 120 0 0 1 120 0" fill="none" stroke="#2a2a30" strokeWidth={22} />
        <path d="M -120 0 A 120 120 0 0 1 120 0" fill="none" stroke={C.blue} strokeWidth={22} strokeDasharray={`${Math.PI * 120 * speed} 999`} style={{ filter: `drop-shadow(0 0 10px ${C.blue})` }} />
        <line x1={0} y1={0} x2={-100 * Math.cos(Math.PI * speed)} y2={-100 * Math.sin(Math.PI * speed)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        <circle r={10} fill="#fff" />
        <text y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#aaa">CLUB SPEED</text>
      </g>
      <g opacity={ramp(f, sFin + 8, 8)}>
        <Label f={f} at={sFin + 8} x={260} y={330} text="FULL FINISH" size={48} color="#fff" />
        <path d="M 230 370 l 18 18 l 34 -40" fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Beat 6: the payoff. Rainbow pyramid, star, TOP 1%, then the follow card. */
export const Beat6: React.FC<{ f: number; handle: string; name: string }> = ({ f, handle, name }) => {
  const a = beatStart(5);
  const sFollow = seg(5, 1).start;
  if (f < a - 4) return null;
  const titleS = pop(f, a + 44, 12);
  const cardIn = ramp(f, sFollow - 6, 14, Easing.out(Easing.back(1.4)));
  const clickAt = sFollow + 22;
  const cursorT = interpolate(f, [sFollow + 4, clickAt], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pressed = f >= clickAt;
  const press = f >= clickAt && f < clickAt + 5 ? 0.92 : 1;
  return (
    <g>
      {titleS > 0 && (
        <g opacity={1 - ramp(f, sFollow - 10, 10)}>
          <text x={540} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#5fd0ff"
            style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${titleS})`, filter: "drop-shadow(0 0 16px #2fa8ff) drop-shadow(0 0 40px #2fa8ff)" }}>
            TOP 1%
          </text>
        </g>
      )}
      {cardIn > 0 && (
        <g transform={`translate(0 ${lerp(120, 0, cardIn)})`} opacity={clamp01(cardIn * 1.5)}>
          <rect x={150} y={300} width={780} height={330} rx={36} fill="#18181d" stroke="#34343c" strokeWidth={3} style={{ filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.6))" }} />
          <circle cx={290} cy={420} r={84} fill="none" stroke="url(#ring)" strokeWidth={8} />
          <defs>
            <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#feda75" /><stop offset="0.5" stopColor="#d62976" /><stop offset="1" stopColor="#4f5bd5" />
            </linearGradient>
            <clipPath id="av"><circle cx={290} cy={420} r={74} /></clipPath>
          </defs>
          <image href={staticFile("videos/golf-bunker/avatar.png")} x={216} y={346} width={148} height={148} clipPath="url(#av)" />
          <text x={410} y={385} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">{name}</text>
          <text x={410} y={430} fontFamily={FONT} fontWeight={600} fontSize={30} fill="#9a9aa3">{handle}</text>
          <text x={410} y={480} fontFamily={FONT} fontWeight={700} fontSize={26} fill="#cfcfd6">Bunker shots · short game · 45-sec tips</text>
          <g transform={`translate(540 560) scale(${press})`}>
            <rect x={-360} y={-38} width={720} height={76} rx={18} fill={pressed ? "#2c2c33" : "#0095f6"} />
            <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#fff">{pressed ? "Following" : "Follow"}</text>
          </g>
          {/* cursor */}
          <g transform={`translate(${lerp(900, 560, cursorT)} ${lerp(820, 572, cursorT)})`} opacity={ramp(f, sFollow + 2, 6)}>
            {pressed && f < clickAt + 12 && <circle r={10 + (f - clickAt) * 4} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - (f - clickAt) / 12} />}
            <path d="M0 0 L0 46 L12 34 L22 56 L30 52 L20 31 L38 31 Z" fill="#fff" stroke="#000" strokeWidth={2} />
          </g>
        </g>
      )}
    </g>
  );
};
