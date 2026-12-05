import { interpolate, Easing, staticFile } from "remotion";
import { C, TITLE, BODY, HAND, DIR, seg, beatStart, beatEnd, ramp, pop, lerp, clamp01 } from "./lib";
import { Ink, Stamp, Pop, Panel, burstPoints } from "./Comic";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const vis = (f: number, a: number, b: number, d = 6) => Math.min(ramp(f, a, d), 1 - ramp(f, b - d, d));
const AV = staticFile(`${DIR}/avatar.png`);
const PRESENTER = staticFile(`${DIR}/presenter.png`);

const HEART = "M0 60 C -40 20, -120 0, -120 -60 C -120 -110, -70 -140, -30 -130 C -10 -125, 0 -110, 0 -95 C 0 -110, 10 -125, 30 -130 C 70 -140, 120 -110, 120 -60 C 120 0, 40 20, 0 60 Z";

/** Hook: just got dumped, the heart breaks, title + BOYS EDITION. */
export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const end = beatStart(1) + 2;
  if (f > end) return null;
  const s1 = seg(0, 1).start, s2 = seg(0, 2).start;
  const crack = f >= s1 + 6;
  const split = interpolate(f, [s1 + 10, s1 + 22], [0, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  const fall = interpolate(f, [s2 + 8, end], [0, 260], { ...cl, easing: Easing.in(Easing.quad) });
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      {f < s1 ? (
        <Pop f={f} at={8} x={540} y={420} rotate={-4}><Ink x={0} y={0} size={140} fill={C.yellow}>JUST GOT</Ink><Ink x={0} y={150} size={170} fill={C.pink}>DUMPED?</Ink></Pop>
      ) : (
        <Pop f={f} at={s1} x={540} y={330} rotate={-3}>
          <Ink x={0} y={0} size={92} fill="#fff">HOW TO GET OVER</Ink>
          <Ink x={0} y={110} size={120} fill={C.yellow}>A BREAKUP</Ink>
        </Pop>
      )}
      <g transform={`translate(540 ${860 + fall})`} filter="url(#boil)">
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 60 * split} 0) rotate(${side * 14 * split})`}>
            <clipPath id={`half${side}`}>
              <path d={side < 0 ? "M-200 -200 L 10 -200 L -15 -110 L 20 -60 L -18 -10 L 12 40 L 0 200 L -200 200 Z" : "M200 -200 L 10 -200 L -15 -110 L 20 -60 L -18 -10 L 12 40 L 0 200 L 200 200 Z"} />
            </clipPath>
            <g clipPath={crack ? `url(#half${side})` : undefined} transform="scale(2.1)">
              <path d={HEART} fill={C.red} stroke={C.ink} strokeWidth={5} />
              <path d="M -70 -90 Q -90 -60 -80 -30" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
            </g>
          </g>
        ))}
        {crack && <path d="M 10 -230 L -15 -110 L 20 -60 L -18 -10 L 12 40 L 0 130" fill="none" stroke={C.ink} strokeWidth={8} opacity={1 - split} />}
      </g>
      <Stamp f={f} at={s2} x={540} y={1150} text="BOYS EDITION" color={C.ink} size={96} rotate={-6} />
    </g>
  );
};

/** Step 1: call the boys, 75 beers in 2 hours. */
export const Step1: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(1), end = beatStart(2) + 2;
  if (f < a || f > end) return null;
  const sCall = seg(1, 1).start, sBeer = seg(1, 2).start, sBeerEnd = seg(1, 2).end, sHyd = seg(1, 3).start;
  const count = Math.round(interpolate(f, [sBeer + 4, sBeerEnd + 4], [0, 75], { ...cl, easing: Easing.in(Easing.quad) }));
  const secs = Math.round(interpolate(f, [sBeer + 4, sBeerEnd + 4], [7200, 3], cl));
  const timer = `${Math.floor(secs / 3600)}:${String(Math.floor((secs % 3600) / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const callOut = ramp(f, sBeer, 8);
  const rows = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
  let k = 0;
  const wob = Math.sin(f / 3) * clamp01((f - sBeerEnd) / 10) * 2.5;
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      {/* group call */}
      <g opacity={1 - callOut} transform={`translate(540 ${700 - callOut * 200}) scale(${pop(f, sCall, 10)})`}>
        <rect x={-300} y={-230} width={600} height={420} rx={40} fill={C.paper} stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
        <text y={-150} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={C.ink}>THE BOYS (4)</text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${-195 + i * 130} -20)`}>
            <circle r={50 + Math.sin((f + i * 7) / 3) * 4} fill={[C.cyan, C.lime, C.orange, C.purple][i]} stroke={C.ink} strokeWidth={6} />
            <circle cy={-10} r={16} fill={C.ink} /><path d="M -28 30 Q 0 0 28 30" fill={C.ink} />
          </g>
        ))}
        <text y={120} textAnchor="middle" fontFamily={BODY} fontWeight={800} fontSize={40} fill={C.ink}>calling{".".repeat(1 + (Math.floor(f / 8) % 3))}</text>
      </g>
      {/* beer tower */}
      {f >= sBeer && (
        <g transform={`rotate(${wob} 540 1230)`}>
          {rows.map((n, r) =>
            Array.from({ length: n }).map((_, i) => {
              const idx = k++;
              if (idx >= count) return null;
              const x = 540 - (n * 62) / 2 + i * 62 + 31, y = 1230 - r * 82 - 40;
              const drop = interpolate(count - idx, [0, 3], [-60, 0], cl);
              return (
                <g key={idx} transform={`translate(${x} ${y + drop})`}>
                  <rect x={-27} y={-38} width={54} height={76} rx={10} fill={C.orange} stroke={C.ink} strokeWidth={4} />
                  <rect x={-27} y={-10} width={54} height={20} fill="#fff" stroke={C.ink} strokeWidth={3} />
                  <rect x={-18} y={-44} width={36} height={8} rx={3} fill="#bbb" stroke={C.ink} strokeWidth={3} />
                </g>
              );
            })
          )}
        </g>
      )}
      {f >= sBeer && (
        <g>
          <Panel x={60} y={190} w={460} h={170} fill={C.paper} />
          <text x={290} y={250} textAnchor="middle" fontFamily={TITLE} fontSize={48} fill={C.ink}>BEERS</text>
          <text x={290} y={340} textAnchor="middle" fontFamily={TITLE} fontSize={96} fill={C.pink}>{count}/75</text>
          <Panel x={560} y={190} w={460} h={170} fill={C.ink} />
          <text x={790} y={250} textAnchor="middle" fontFamily={TITLE} fontSize={48} fill="#fff">TIME LEFT</text>
          <text x={790} y={340} textAnchor="middle" fontFamily={BODY} fontWeight={900} fontSize={80} fill={C.red}>{timer}</text>
        </g>
      )}
      <Stamp f={f} at={sHyd} x={540} y={560} text="HYDRATION: KEY" color={C.ink} size={100} rotate={-10} />
    </g>
  );
};

const DMS = ["Jess", "Ashley", "Mia", "Sarah", "Your ex's sister", "Your dentist", "Grandma's neighbor"];
const REPLIES = ["Seen", "Blocked", "who is this??", "new phone who dis", "Blocked", "I'm married", "This is your cousin"];

/** Step 2: DM every girl "hey girl, you up?" at 11 AM on a Tuesday. */
export const Step2: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(2), end = beatStart(3) + 2;
  if (f < a || f > end) return null;
  const sDm = seg(2, 1).start, sHey = seg(2, 2).start, sTime = seg(2, 3).start;
  const sent = Math.round(interpolate(f, [sDm, sTime], [0, 312], cl));
  const phoneIn = ramp(f, sDm - 4, 10, Easing.out(Easing.back(1.4)));
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      <g transform={`translate(0 ${lerp(900, 0, phoneIn)})`}>
        <rect x={250} y={250} width={580} height={980} rx={70} fill={C.ink} filter="url(#shadow)" />
        <rect x={275} y={300} width={530} height={900} rx={40} fill="#fff" />
        <text x={540} y={365} textAnchor="middle" fontFamily={BODY} fontWeight={900} fontSize={38} fill={C.ink}>Messages</text>
        {DMS.map((name, i) => {
          const t = sDm + 4 + i * 4;
          const sentNow = f >= t;
          const y = 420 + i * 112;
          const reply = f >= sTime + 6 + i * 3;
          return (
            <g key={i} opacity={ramp(f, t - 6, 4)}>
              <line x1={295} y1={y + 92} x2={785} y2={y + 92} stroke="#eee" strokeWidth={2} />
              <circle cx={340} cy={y + 45} r={38} fill={[C.pink, C.cyan, C.lime, C.purple, C.orange, C.yellow, C.red][i]} stroke={C.ink} strokeWidth={4} />
              <text x={395} y={y + 35} fontFamily={BODY} fontWeight={800} fontSize={30} fill={C.ink}>{name}</text>
              <text x={395} y={y + 75} fontFamily={BODY} fontWeight={600} fontSize={26} fill={reply ? C.red : "#777"}>{reply ? REPLIES[i] : sentNow ? "You: Hey girl, you up?" : ""}</text>
            </g>
          );
        })}
      </g>
      <Pop f={f} at={sDm + 6} x={540} y={215} rotate={-3}><Ink x={0} y={0} size={72} fill={C.yellow}>{`SENT: ${sent}`}</Ink></Pop>
      {/* the line itself */}
      {f >= sHey && f < sTime + 4 && (
        <Pop f={f} at={sHey} x={560} y={760} rotate={-6} d={8}>
          <polygon points={burstPoints(0, 0, 330, 12, 0.8)} fill="#fff" stroke={C.ink} strokeWidth={10} filter="url(#shadow)" />
          <Ink x={0} y={-20} size={96} fill={C.pink}>HEY GIRL...</Ink>
          <Ink x={0} y={90} size={110} fill={C.ink} stroke={0}>YOU UP?</Ink>
        </Pop>
      )}
      {f >= sTime && (
        <Pop f={f} at={sTime} x={540} y={1110} rotate={4}>
          <rect x={-330} y={-80} width={660} height={130} rx={24} fill={C.cyan} stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
          <text y={15} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={C.ink}>11:04 AM · TUESDAY</text>
        </Pop>
      )}
    </g>
  );
};

/** Step 3: gym membership, go once, 14 mirror selfies. */
export const Step3: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(3), end = beatStart(4) + 2;
  if (f < a || f > end) return null;
  const sBuy = seg(3, 1).start, sOnce = seg(3, 2).start, sSelfie = seg(3, 3).start, sEnd = seg(3, 3).end;
  const cardOut = ramp(f, sSelfie - 2, 8);
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const flashes = Array.from({ length: 14 }).map((_, i) => sSelfie + 4 + Math.round((i * (sEnd - sSelfie - 30)) / 14));
  const lastFlash = flashes.filter((t) => t <= f).pop();
  const flash = lastFlash !== undefined ? clamp01(1 - (f - lastFlash) / 4) : 0;
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      <g opacity={1 - cardOut}>
        <Pop f={f} at={sBuy} x={540} y={480} rotate={-5}>
          <rect x={-340} y={-200} width={680} height={400} rx={36} fill={C.purple} stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
          <rect x={-340} y={-110} width={680} height={60} fill={C.ink} />
          <text x={-300} y={-130} fontFamily={TITLE} fontSize={60} fill="#fff">IRON TEMPLE GYM</text>
          <text x={-300} y={60} fontFamily={BODY} fontWeight={900} fontSize={46} fill="#fff">ANNUAL PLAN</text>
          <text x={-300} y={140} fontFamily={TITLE} fontSize={90} fill={C.yellow}>$59.99/MO</text>
        </Pop>
        {f >= sOnce && (
          <g>
            {days.map((d, i) => {
              const x = 135 + i * 135, t = sOnce + 2 + i * 2;
              return (
                <g key={i} opacity={ramp(f, t, 3)}>
                  <rect x={x - 58} y={800} width={116} height={150} rx={16} fill={C.paper} stroke={C.ink} strokeWidth={6} />
                  <text x={x} y={850} textAnchor="middle" fontFamily={TITLE} fontSize={44} fill={C.ink}>{d}</text>
                  {i === 0 ? (
                    <path d={`M ${x - 32} ${900} l 22 22 l 44 -50`} stroke={C.lime} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    f >= t + 6 && <g stroke={C.red} strokeWidth={12} strokeLinecap="round"><line x1={x - 30} y1={870} x2={x + 30} y2={930} /><line x1={x + 30} y1={870} x2={x - 30} y2={930} /></g>
                  )}
                </g>
              );
            })}
          </g>
        )}
      </g>
      {/* 14 mirror selfies */}
      {flashes.map((t, i) => {
        if (f < t) return null;
        const col = i % 4, row = Math.floor(i / 4);
        const x = 160 + col * 253 + (row % 2) * 20, y = 330 + row * 245;
        const rot = ((i * 37) % 17) - 8;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${pop(f, t, 8)})`}>
            <rect x={-100} y={-115} width={200} height={235} fill="#fff" stroke={C.ink} strokeWidth={5} filter="url(#shadow)" />
            <image href={AV} x={-85} y={-100} width={170} height={170} style={{ filter: i % 3 === 1 ? "saturate(1.6) contrast(1.1)" : "none" }} />
            <text y={100} textAnchor="middle" fontFamily={HAND} fontSize={24} fill={C.ink}>{`selfie #${i + 1}`}</text>
          </g>
        );
      })}
      {f >= sSelfie + 40 && (
        <Pop f={f} at={sEnd - 6} x={540} y={1180} rotate={-3}>
          <rect x={-380} y={-75} width={760} height={120} rx={20} fill="#fff" stroke={C.ink} strokeWidth={7} filter="url(#shadow)" />
          <text y={8} textAnchor="middle" fontFamily={HAND} fontSize={56} fill={C.ink}>"focused on me." #grindset</text>
        </Pop>
      )}
      {flash > 0 && <rect x={0} y={0} width={1080} height={1300} fill="#fff" opacity={flash * 0.75} />}
    </g>
  );
};

/** Step 4: delete, un-delete, zoom until you know his blood type. */
export const Step4: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(4), end = beatStart(5) + 2;
  if (f < a || f > end) return null;
  const sDel = seg(4, 1).start, sUn = seg(4, 2).start, sZoom = seg(4, 3).start, sZEnd = seg(4, 3).end;
  const photos = [0, 1, 2, 3, 4];
  const zoomPhase = f >= sZoom - 2;
  const zoom = interpolate(f, [sZoom + 6, sZEnd - 18], [1, 12000], { ...cl, easing: Easing.in(Easing.exp) });
  const zScale = interpolate(f, [sZoom + 6, sZEnd - 18], [1, 14], { ...cl, easing: Easing.in(Easing.cubic) });
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      {!zoomPhase && (
        <g>
          {/* trash can */}
          <g transform="translate(540 1060)" filter="url(#boil)">
            <rect x={-140} y={-150} width={280} height={260} rx={20} fill="#c9ccd2" stroke={C.ink} strokeWidth={8} />
            <rect x={-170} y={-190} width={340} height={46} rx={14} fill="#aeb2ba" stroke={C.ink} strokeWidth={8} transform={`rotate(${f >= sDel && f < sUn + 14 ? -18 : 0} -170 -190)`} />
            {[-70, 0, 70].map((x) => <line key={x} x1={x} y1={-110} x2={x} y2={70} stroke={C.ink} strokeWidth={6} />)}
          </g>
          {photos.map((i) => {
            const into = interpolate(f, [sDel + 2 + i * 3, sDel + 12 + i * 3], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
            const out = interpolate(f, [sUn + 2 + i * 2, sUn + 12 + i * 2], [0, 1], { ...cl, easing: Easing.out(Easing.quad) });
            const t = into * (1 - out);
            const x0 = 160 + i * 190, y0 = 480 + (i % 2) * 70;
            const x = lerp(x0, 540, t), y = lerp(y0, 960, t) - Math.sin(t * Math.PI) * 220;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 2) * 9 + t * 200}) scale(${1 - t * 0.6})`}>
                <rect x={-85} y={-100} width={170} height={200} fill="#fff" stroke={C.ink} strokeWidth={5} />
                <rect x={-70} y={-85} width={140} height={130} fill={[C.pink, C.cyan, C.lime, C.purple, C.orange][i]} />
                <g transform="translate(0 -20) scale(0.32)"><path d={HEART} fill={C.red} stroke={C.ink} strokeWidth={8} /></g>
              </g>
            );
          })}
          {f < sUn + 6 && <Stamp f={f} at={sDel + 18} x={540} y={300} text="DELETED" color={C.red} size={110} rotate={-8} />}
          {f >= sUn + 6 && <Stamp f={f} at={sUn + 6} x={540} y={300} text="UN-DELETED" color={C.ink} size={110} rotate={6} />}
        </g>
      )}
      {zoomPhase && (
        <g>
          <clipPath id="stage"><rect x={0} y={170} width={1080} height={1110} /></clipPath>
          <g clipPath="url(#stage)"><g transform={`translate(522 526) scale(${zScale}) translate(-522 -526)`}>
            <Panel x={190} y={380} w={700} h={640} fill="#fff" />
            <circle cx={540} cy={560} r={120} fill={C.cyan} stroke={C.ink} strokeWidth={6} />
            <circle cx={540} cy={530} r={48} fill={C.ink} /><path d="M 455 640 Q 540 560 625 640" fill={C.ink} />
            <circle cx={522} cy={526} r={6} fill="#fff" />
            <text x={540} y={745} textAnchor="middle" fontFamily={BODY} fontWeight={900} fontSize={46} fill={C.ink}>chad_lifts_44</text>
            <text x={540} y={800} textAnchor="middle" fontFamily={BODY} fontWeight={600} fontSize={30} fill="#666">her new guy · 6'4" · owns a boat</text>
            <rect x={300} y={850} width={480} height={80} rx={16} fill="#eee" />
            <text x={540} y={902} textAnchor="middle" fontFamily={BODY} fontWeight={800} fontSize={32} fill="#888">Following</text>
          </g></g>
          {/* magnifier */}
          <g transform={`translate(700 860) rotate(-30)`} opacity={1 - ramp(f, sZEnd - 18, 6)}>
            <circle r={140} fill="none" stroke={C.ink} strokeWidth={22} />
            <circle r={140} fill="#fff" opacity={0.15} />
            <rect x={-20} y={150} width={40} height={210} rx={14} fill={C.ink} />
          </g>
          <Pop f={f} at={sZoom + 8} x={540} y={240} rotate={-3}><Ink x={0} y={0} size={84} fill={C.yellow}>{`ZOOM ${Math.round(zoom).toLocaleString("en-US")}%`}</Ink></Pop>
          {f >= sZEnd - 16 && (
            <g>
              <rect x={0} y={0} width={1080} height={1300} fill={C.red} opacity={0.25} />
              <Stamp f={f} at={sZEnd - 16} x={540} y={720} text="BLOOD TYPE: O+" color={C.yellow} size={110} rotate={-7} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Step 5: black and white ocean photo, "some people are seasons", your mom liked it. */
export const Step5: React.FC<{ f: number }> = ({ f }) => {
  const a = beatStart(5), end = beatStart(6) + 2;
  if (f < a || f > end) return null;
  const sPost = seg(5, 1).start, sCap = seg(5, 2).start, sMom = seg(5, 3).start;
  const inP = ramp(f, sPost - 2, 12, Easing.out(Easing.back(1.3)));
  const typed = "some people are seasons.".slice(0, Math.max(0, Math.floor((f - sCap) / 1.6)));
  const heart = pop(f, sMom, 10);
  return (
    <g opacity={1 - ramp(f, end - 6, 6)}>
      <g transform={`translate(0 ${lerp(1000, 0, inP)}) rotate(${lerp(10, -2, inP)} 540 700)`}>
        <rect x={150} y={230} width={780} height={1000} rx={24} fill="#fff" stroke={C.ink} strokeWidth={8} filter="url(#shadow)" />
        <circle cx={215} cy={295} r={34} fill={C.ink} />
        <text x={265} y={308} fontFamily={BODY} fontWeight={800} fontSize={34} fill={C.ink}>you · 4:12 AM</text>
        {/* the photo: grey sea, grey sky, grey man */}
        <clipPath id="photo"><rect x={180} y={350} width={720} height={620} /></clipPath>
        <g clipPath="url(#photo)" style={{ filter: "grayscale(1) contrast(1.15)" }}>
          <rect x={180} y={350} width={720} height={330} fill="#9aa7b4" />
          <rect x={180} y={680} width={720} height={290} fill="#4f6b85" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M 180 ${720 + i * 50 + Math.sin((f + i * 9) / 6) * 6} q 45 -18 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0 t 90 0`} stroke="#dfe6ec" strokeWidth={5} fill="none" opacity={0.7} />
          ))}
          <circle cx={760} cy={470} r={50} fill="#e9eef2" opacity={0.8} />
          <image href={PRESENTER} x={265} y={420} width={560} height={448} />
        </g>
        <rect x={180} y={350} width={720} height={620} fill="none" stroke={C.ink} strokeWidth={5} />
        <g transform={`translate(225 1030) scale(${0.32 + heart * 0.1})`}><path d={HEART} fill={heart > 0 ? C.red : "none"} stroke={C.ink} strokeWidth={14} /></g>
        <text x={290} y={1043} fontFamily={BODY} fontWeight={800} fontSize={34} fill={C.ink}>{heart > 0 ? "1 like" : "0 likes"}</text>
        <text x={190} y={1110} fontFamily="Georgia, serif" fontStyle="italic" fontSize={42} fill={C.ink}>{typed}</text>
        {f >= sCap + 20 && <text x={190} y={1170} fontFamily={BODY} fontWeight={700} fontSize={30} fill="#3a7bd5">#deep #healing #alpha</text>}
      </g>
      {f >= sMom && (
        <Pop f={f} at={sMom} x={720} y={1000} rotate={8}>
          <rect x={-250} y={-70} width={500} height={110} rx={55} fill={C.pink} stroke={C.ink} strokeWidth={7} filter="url(#shadow)" />
          <text y={8} textAnchor="middle" fontFamily={TITLE} fontSize={62} fill="#fff">LIKED BY: MOM</text>
        </Pop>
      )}
    </g>
  );
};

/** Outro: healed, record scratch, not healed, follow. */
export const Outro: React.FC<{ f: number; handle: string }> = ({ f, handle }) => {
  const a = beatStart(6), sNot = seg(6, 1).start, sCta = seg(6, 2).start;
  if (f < a) return null;
  const scratch = f >= sNot;
  const clickAt = sCta + 34;
  const cursor = interpolate(f, [sCta + 10, clickAt], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pressed = f >= clickAt;
  return (
    <g>
      {!scratch && (
        <g>
          {Array.from({ length: 40 }).map((_, i) => {
            const t = (f - a) / 30;
            const x = 540 + Math.cos(i * 2.4) * (200 + i * 9) * Math.min(1, t * 2);
            const y = 400 + Math.sin(i * 2.4) * 120 + 600 * t * t - 200 * t;
            return <rect key={i} x={x} y={y} width={18} height={30} fill={[C.pink, C.cyan, C.lime, C.yellow, C.purple][i % 5]} stroke={C.ink} strokeWidth={3} transform={`rotate(${i * 40 + f * 8} ${x} ${y})`} />;
          })}
          <Pop f={f} at={a} x={540} y={600} rotate={-4}>
            <Ink x={0} y={0} size={100} fill={C.yellow}>CONGRATULATIONS!</Ink>
            <Ink x={0} y={140} size={150} fill={C.lime}>YOU'RE HEALED</Ink>
          </Pop>
        </g>
      )}
      {scratch && f < sCta + 4 && (
        <g>
          <rect x={0} y={0} width={1080} height={1300} fill={C.ink} opacity={0.82} />
          <Stamp f={f} at={sNot} x={540} y={680} text="YOU'RE NOT." color={C.red} size={170} rotate={-9} />
        </g>
      )}
      {f >= sCta && (
        <g>
          <Pop f={f} at={sCta} x={540} y={700} d={12}>
            <rect x={-420} y={-300} width={840} height={600} rx={44} fill="#fff" stroke={C.ink} strokeWidth={9} filter="url(#shadow)" />
            <circle cx={-260} cy={-140} r={100} fill={C.ink} stroke={C.pink} strokeWidth={10} />
            <text x={-260} y={-118} textAnchor="middle" fontFamily={TITLE} fontSize={64} fill={C.yellow}>MBM</text>
            <text x={-130} y={-160} fontFamily={BODY} fontWeight={900} fontSize={40} fill={C.ink}>{handle}</text>
            <text x={-130} y={-105} fontFamily={BODY} fontWeight={600} fontSize={30} fill="#666">terrible advice, daily</text>
            <text x={0} y={40} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={C.pink}>FOR MORE TERRIBLE ADVICE</text>
            <g transform={`translate(0 170) scale(${f >= clickAt && f < clickAt + 5 ? 0.92 : 1})`}>
              <rect x={-340} y={-60} width={680} height={120} rx={26} fill={pressed ? "#ddd" : "#0095f6"} stroke={C.ink} strokeWidth={7} />
              <text y={24} textAnchor="middle" fontFamily={TITLE} fontSize={76} fill={pressed ? C.ink : "#fff"}>{pressed ? "FOLLOWING" : "FOLLOW"}</text>
            </g>
          </Pop>
          <g transform={`translate(${lerp(980, 600, cursor)} ${lerp(1250, 880, cursor)})`} opacity={ramp(f, sCta + 8, 6)}>
            {pressed && f < clickAt + 12 && <circle r={12 + (f - clickAt) * 5} fill="none" stroke={C.ink} strokeWidth={4} opacity={1 - (f - clickAt) / 12} />}
            <path d="M0 0 L0 60 L16 45 L28 72 L39 67 L27 40 L50 40 Z" fill="#fff" stroke={C.ink} strokeWidth={4} />
          </g>
          <text x={540} y={1110} textAnchor="middle" fontFamily={BODY} fontWeight={800} fontSize={30} fill={C.ink} opacity={ramp(f, sCta + 20, 8)}>PARODY. PLEASE DON'T ACTUALLY DO ANY OF THIS.</text>
        </g>
      )}
    </g>
  );
};

export const outroTimes = () => ({ a: beatStart(6), sNot: seg(6, 1).start, sCta: seg(6, 2).start, end: beatEnd(6) });
