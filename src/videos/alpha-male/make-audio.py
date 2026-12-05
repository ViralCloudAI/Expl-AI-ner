"""Phonk score + sound effects synthesized in code, mixed under the narration.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/alpha-male/mix.wav and cues.json. Event times mirror scenes.tsx / Alpha.tsx and come from timing.json.
"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/alpha-male")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
N = len(voice)
rng = np.random.default_rng(7)
SEG = {(s["beat"], s["seg"]): s for s in T["segments"]}
S = lambda b, s: round(SEG[(b, s)]["start"] * FPS)
E = lambda b, s: round(SEG[(b, s)]["end"] * FPS)
Wd = lambda b, s, i: round(SEG[(b, s)]["words"][min(i, len(SEG[(b, s)]["words"]) - 1)]["t"] * FPS)
beat_start = lambda b: S(b, 0)
beat_end = lambda b: round(max(v["end"] for v in T["segments"] if v["beat"] == b) * FPS)
fr = lambda f: f / FPS
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
FREEZE = 1112

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
def add(buf, t, x, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(dur): return rng.standard_normal(int(dur * SR))
def sweep(f0, f1, dur, curve="exp"):
    n = int(dur * SR); u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u if curve == "exp" else f0 + (f1 - f0) * u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

# ================= music: drift phonk =================
def cowbell(m, dur=0.16):
    n = int(dur * SR); t = np.arange(n) / SR; f1 = hz(m); f2 = f1 * 1.48
    x = np.sign(np.sin(2 * np.pi * f1 * t)) + np.sign(np.sin(2 * np.pi * f2 * t))
    return bp(x, 600, 3500) * (0.85 * np.exp(-t / 0.035) + 0.15 * np.exp(-t / 0.18)) * np.minimum(1, t / 0.001)
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(50 + 160 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.16))
def b808(m, dur=0.7, glide=0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m) * (1 + glide * np.minimum(1, t / 0.12))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / (dur * 0.7))
    return np.tanh(x * 3.2) / np.tanh(3.2)
def clap():
    n = int(0.3 * SR); t = np.arange(n) / SR; x = bp(noise(0.3), 900, 6000)
    e = sum(np.exp(-np.maximum(0, t - d) / 0.008) * (t >= d) for d in (0, 0.012, 0.024)) * 0.5 + np.exp(-t / 0.09) * 0.6
    return x * e + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
def hat(open_=False):
    d = 0.12 if open_ else 0.03; n = int((d * 4) * SR); x = bp(noise(d * 4), 6500, 15000)
    return x * np.exp(-np.arange(n) / SR / d)

RIFF = [[73, None, 73, None, 76, 73, None, 78, None, 76, None, 73, 71, None, 73, None],
        [73, None, 73, None, 76, 73, None, 78, None, 80, 78, None, 76, None, 75, 71]]
ROOTS = [37, 37, 34, 35]

def phonk(buf, t0, t1, bpm=140, tr=0, full_from=None, cut=None, g=1.0, dark=False):
    """Lay phonk bars from t0 to t1. Drums from `full_from`. `cut` = list of (a, b) windows with no drums."""
    st = 60 / bpm / 4; bar = 16 * st
    nb = int(np.ceil((t1 - t0) / bar))
    for b in range(nb):
        for k in range(16):
            t = t0 + b * bar + k * st
            if t >= t1: break
            nocut = not any(a <= t < z for a, z in (cut or []))
            m = RIFF[b % 2][k]
            if m is not None: add(buf, t, cowbell(m + tr - (12 if dark else 0) * 0), 0.30 * g * (0.75 if dark else 1))
            if full_from is not None and t >= full_from and nocut:
                if k in (0, 6, 11):
                    add(buf, t, kick(), 0.55 * g)
                    root = ROOTS[b % 4] + tr
                    add(buf, t, b808(root + (3 if k == 11 else 0), 0.6 if k == 11 else 0.9, -0.08 if k == 0 else 0), 0.55 * g)
                if k in (4, 12): add(buf, t, clap(), 0.32 * g)
                vel = 0.10 if k % 4 == 0 else 0.06
                add(buf, t, hat(k == 14), vel * g)
                if b % 4 == 3 and k >= 12:  # hat roll into the next bar
                    for j in range(3): add(buf, t + j * st / 3, hat(), 0.05 * g)

music = np.zeros(N)
mog = fr(Wd(0, 1, 1))
bar = 60 / 140 * 4
t0 = mog - bar
mountain_slam = fr(Wd(1, 4, 2) + 8)
phonk(music, t0, fr(FREEZE), full_from=mog,
      cut=[(fr(S(1, 4)) - 0.05, mountain_slam), (fr(S(5, 4)) - 0.1, fr(FREEZE))])
# tape stop into the freeze
ts0, ts1 = int((fr(FREEZE) - 0.55) * SR), int(fr(FREEZE) * SR)
seg_ = music[ts0:ts1].copy(); n = len(seg_)
rate = np.linspace(1, 0.05, n); pos = np.cumsum(rate); pos = pos / pos[-1] * n * 0.5
music[ts0:ts1] = np.interp(pos, np.arange(n), seg_) * np.linspace(1, 0, n) ** 0.5
music[ts1:] = 0
# muffle the music while he "speaks only in nods"
m0, m1 = int(fr(S(4, 2) - 2) * SR), int(fr(beat_end(4) + 20) * SR)
muff = lp(lp(music[m0:m1], 500), 500); fade = int(0.08 * SR)
w = np.ones(m1 - m0); w[:fade] = np.linspace(0, 1, fade); w[-fade:] = np.linspace(1, 0, fade)
music[m0:m1] = music[m0:m1] * (1 - w) + muff * w * 1.4
# coronation: choir-ish major pad + riser (no drums)
c0, c1 = fr(S(5, 4)) - 0.1, fr(FREEZE)
def pad(ms, dur, g=0.12):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0, 0.12):
            f = hz(m + det); x += 2 * ((t * f) % 1) - 1
    x = lp(lp(x, 2200), 2200) * np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.2)
    return x * g / len(ms)
add(music, c0, pad([61, 65, 68, 73], c1 - c0, 0.5))
add(music, c0, sweep(200, 2400, c1 - c0) * np.linspace(0, 1, int((c1 - c0) * SR)) ** 2, 0.05)
# bear theme: slowed, darker, heavier
b0 = fr(S(6, 1)) - 0.25
phonk(music, b0, N / SR, bpm=105, tr=-3, full_from=b0, g=1.1, dark=True)
bt = np.arange(N) / SR >= b0
music[bt] = lp(music[bt], 2500) * 1.2
fo = int(1.6 * SR); music[-fo:] *= np.linspace(1, 0, fo)
# duck under the voice
venv = np.repeat(np.array(T["envelope"] + [0] * 10), SR // FPS)[:N]
if len(venv) < N: venv = np.pad(venv, (0, N - len(venv)))
venv = np.convolve(venv, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
music *= 1 - 0.6 * np.clip(venv, 0, 1)
# carve speech space: the cowbell/clap band dips further while the narrator talks
mid = bp(music, 700, 4000)
music -= mid * 0.6 * np.clip(venv * 1.5, 0, 1)
# ease the very first hits in (no startle at 0 s)
music[: int(t0 * SR)] = 0

# ================= sound effects =================
sfx = np.zeros(N); cues = []
def boom(t, g=1.0, cue=True):
    n = int(1.2 * SR); tt = np.arange(n) / SR
    x = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-tt / 0.06)) / SR)) * np.exp(-tt / 0.45)
    add(sfx, t, lp(lp(x, 160), 160) * 1.6, 0.5 * g); add(sfx, t, bp(noise(0.12), 150, 900) * env(int(0.12 * SR), 0.001, 0.03), 0.1 * g)
    if cue: cues.append(round(t, 3))
def whoosh(t, dur=0.32, lo=300, hi=5000, g=0.25, rise=True):
    n = int(dur * SR); tt = np.arange(n) / SR; x = bp(noise(dur), lo, hi)
    e = (tt / dur) ** 2 if rise else np.sin(np.pi * tt / dur) ** 2
    add(sfx, t - (dur if rise else 0), x * e, g)
def thump(t, g=0.4):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.06) + bp(noise(0.2), 200, 1500) * np.exp(-tt / 0.02) * 0.6, g)
def stamp(t, g=0.6):
    thump(t, g); add(sfx, t, bp(noise(0.1), 300, 4000) * env(int(0.1 * SR), 0.001, 0.02), 0.15 * g); cues.append(round(t, 3))
def ding(t, m=88, g=0.18, d=0.6):
    n = int(1.5 * SR); tt = np.arange(n) / SR; f = hz(m)
    add(sfx, t, (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt / 0.1)) * env(n, 0.002, d), g)
def clang(t, g=0.25):
    n = int(1.0 * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in ((523, 0.5), (1130, 0.3), (1710, 0.25), (2650, 0.15)))
    add(sfx, t, x * 0.3, g)
def shatter(t, g=0.35):
    add(sfx, t, bp(noise(0.5), 2500, 12000) * env(int(0.5 * SR), 0.001, 0.12), g)
    for i in range(14):
        tt = t + rng.uniform(0.02, 0.45); n = int(0.08 * SR)
        add(sfx, tt, np.sin(2 * np.pi * rng.uniform(3000, 7000) * np.arange(n) / SR) * env(n, 0.0005, 0.02), g * 0.25)
def aura(t, g=0.16):
    for j, m in enumerate([85, 88, 92, 97]): ding(t + j * 0.05, m, g, 0.35)
    add(sfx, t, bp(noise(0.9), 6000, 14000) * env(int(0.9 * SR), 0.1, 0.3), g * 0.5)
def click(t, g=0.3):
    add(sfx, t, bp(noise(0.02), 2000, 9000) * env(int(0.02 * SR), 0.0005, 0.004), g)
def zap(t, g=0.12):
    x = sweep(300, 3200, 0.35) * env(int(0.35 * SR), 0.005, 0.25); add(sfx, t, x, g)

# hook
boom(fr(Wd(0, 0, 3)), 0.7); boom(fr(Wd(0, 0, 5)), 0.9)
whoosh(fr(Wd(0, 1, 1)), 0.5, 200, 6000, 0.3); boom(fr(Wd(0, 1, 1)), 1.2); zap(fr(E(0, 1)) + 0.02)
boom(fr(Wd(0, 2, 0)), 0.7); boom(fr(Wd(0, 2, 2)), 0.7, cue=False)
shatter(fr(Wd(0, 2, 3) + 4), 0.4)
# step cards
for b in range(1, 6):
    whoosh(fr(beat_start(b) - 1), 0.3, 400, 7000, 0.28); boom(fr(beat_start(b) + 1), 0.8)
# step 1
for f in range(S(1, 1) + 4, E(1, 1), 2): add(sfx, fr(f), lp(bp(noise(0.02), 1500, 6000), 4000) * env(int(0.02 * SR), 0.0005, 0.004), 0.08)
for k in range(10):  # alarm bell
    t = fr(S(1, 2)) + k * 0.06; n = int(0.06 * SR); tt = np.arange(n) / SR
    add(sfx, t, (np.sign(np.sin(2 * np.pi * 1300 * tt)) + np.sign(np.sin(2 * np.pi * 1700 * tt))) * 0.5 * env(n, 0.002, 0.03), 0.05)
for f in range(Wd(1, 2, 4), E(1, 2) + 2, 5): thump(fr(f), 0.12)
for i, t in enumerate([Wd(1, 3, 0), Wd(1, 3, 2) + 2, Wd(1, 3, 5)]):
    ding(fr(t), 96, 0.06, 0.15); whoosh(fr(t + 8), 0.2, 500, 6000, 0.18); thump(fr(t + 8), 0.45)
L = Wd(1, 4, 2) - 2
add(sfx, fr(L - 8), lp(noise(0.5), 120) * np.sin(np.linspace(0, np.pi, int(0.5 * SR))), 0.5)
whoosh(fr(L + 10), 0.33, 150, 3000, 0.35); boom(fr(L + 10), 1.3)
add(sfx, fr(L + 12), lp(noise(1.2), 300) * env(int(1.2 * SR), 0.01, 0.4), 0.4)
aura(fr(E(1, 4) + 12))
# step 2
clang(fr(S(2, 1)) - 0.05, 0.12); boom(fr(S(2, 1)), 0.6, cue=False); thump(fr(Wd(2, 1, 2) + 4), 0.5)
for i in range(3): click(fr(S(2, 2) + i * 3), 0.2)
stamp(fr(Wd(2, 2, 2)), 0.6)
n = int(0.33 * SR); add(sfx, fr(Wd(2, 2, 5)), bp(noise(0.33), 1500, 4000) * np.sin(np.linspace(0, np.pi, n)) * (1 + 0.5 * np.sin(2 * np.pi * 30 * np.arange(n) / SR)), 0.12)
n = int(0.5 * SR); tt = np.arange(n) / SR  # referee whistle
add(sfx, fr(Wd(2, 3, 0)), np.sin(2 * np.pi * np.cumsum(2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * tt))) / SR) * env(n, 0.01, 0.4) * np.minimum(1, (0.5 - tt) / 0.05), 0.1)
stamp(fr(Wd(2, 3, 1))); ding(fr(Wd(2, 3, 2)), 84, 0.15)
aura(fr(E(2, 3) + 6))
# step 3
e0, e1 = Wd(3, 1, 0), E(3, 1) + 4
for i in range(30):
    t = fr(e0 - 8 + (e1 - e0) * i / 30 + 8)
    add(sfx, t, bp(noise(0.05), 800, 5000) * env(int(0.05 * SR), 0.0005, 0.008), 0.18); thump(t, 0.05)
for i in range(16): add(sfx, fr(S(3, 2)) + i * 0.04 + rng.uniform(0, 0.02), bp(noise(0.03), 1500, 9000) * env(int(0.03 * SR), 0.0005, 0.006), 0.2)
stamp(fr(Wd(3, 2, 1)))
whoosh(fr(S(3, 3) + 4), 0.3, 300, 5000, 0.25); ding(fr(S(3, 3) + 6), 90, 0.12)
aura(fr(E(3, 3) + 6))
# step 4
n = int(0.6 * SR); tt = np.arange(n) / SR  # blade "shing" along the jawline
add(sfx, fr(Wd(4, 1, 4) - 4), (sweep(2000, 5200, 0.6) * 0.6 + bp(noise(0.6), 4000, 12000) * 0.4) * env(n, 0.01, 0.25), 0.12)
whoosh(fr(Wd(4, 1, 7) + 4), 0.3, 300, 6000, 0.3); stamp(fr(Wd(4, 1, 7) + 8), 0.7)
nodA = Wd(4, 2, 3) - 4
boom(fr(nodA + 5), 0.6, cue=False); boom(fr(nodA + 25), 0.6, cue=False)
aura(fr(beat_end(4) + 14))
# step 5
n = int(0.7 * SR); tt = np.arange(n) / SR  # door creak
add(sfx, fr(S(5, 1) - 1), bp(np.sign(np.sin(2 * np.pi * np.cumsum(180 + 60 * np.sin(2 * np.pi * 3 * tt)) / SR)) * (np.sin(2 * np.pi * 37 * tt) > 0.3), 300, 2500) * np.sin(np.pi * tt / 0.7), 0.06)
add(sfx, fr(S(5, 1) + 4), pad([73, 77, 80], 0.9, 0.5), 0.8)
for f in range(Wd(5, 1, 0) + 6, Wd(5, 1, 0) + 28, 6): thump(fr(f), 0.12)
for i in range(5): stamp(fr(Wd(5, 2, 2) - 4 + i * 4), 0.45)
crack = Wd(5, 3, 3); shatter(fr(crack), 0.45); stamp(fr(crack + 2), 0.6)
whoosh(fr(Wd(5, 4, 4)), 0.5, 200, 4000, 0.25); ding(fr(Wd(5, 4, 4)), 85, 0.2, 1.0); boom(fr(Wd(5, 4, 4)), 0.9)
aura(fr(Wd(5, 4, 4)) + 0.1, 0.2)
# the twist
n = int(0.4 * SR); tt = np.arange(n) / SR  # record scratch
fsc = 1100 * np.exp(-tt / 0.07) + 140
add(sfx, fr(FREEZE) - 0.3, (np.sin(2 * np.pi * np.cumsum(fsc) / SR) * 0.5 + lp(noise(0.4), 4000) * 0.4) * env(n, 0.003, 0.12), 0.35)
boom(fr(S(6, 0)), 1.5)
# bear roar between "Wrong." and "The bear is the alpha."
r0 = fr(E(6, 0) + 1); rd = max(0.4, fr(S(6, 1) - 2) - r0)
n = int(rd * SR); tt = np.arange(n) / SR
fr0 = 95 * (1 + 0.15 * np.sin(2 * np.pi * 7 * tt)) * (1 - 0.25 * tt / rd)
saw = 2 * ((np.cumsum(fr0) / SR) % 1) - 1
roar = bp(saw * (1 + 0.6 * lp(noise(rd), 60) * 4) + 0.5 * noise(rd), 180, 1400) * np.sin(np.pi * tt / rd) ** 0.6
add(sfx, r0, np.tanh(roar * 2), 0.32)
# the alpha flies off: punch + slide whistle down; crown lands with a ding
k = S(6, 0) + 2; thump(fr(k), 0.6)
add(sfx, fr(k + 2), sweep(1800, 400, 0.55) * env(int(0.55 * SR), 0.01, 0.4), 0.09)
ding(fr(k + 22), 88, 0.16)
boom(fr(Wd(6, 1, 1)), 0.6, cue=False)
click_f = Wd(6, 2, 1) + 6
click(fr(click_f), 0.5); ding(fr(click_f + 3), 93, 0.12, 0.3); ding(fr(click_f + 6), 97, 0.12, 0.4)
# the meek alpha: little pop + sweat drop plip
n = int(0.12 * SR); tt = np.arange(n) / SR
add(sfx, fr(S(6, 3) - 10), np.sin(2 * np.pi * np.cumsum(400 + 900 * tt / 0.12) / SR) * env(n, 0.002, 0.05), 0.15)
add(sfx, fr(S(6, 3) + 22), np.sin(2 * np.pi * np.cumsum(1400 - 6000 * tt) / SR) * env(n, 0.001, 0.03), 0.08)

# ================= voice treatment =================
v = voice.copy()
def echo(x, a, b, delay=0.22, fb=0.35, taps=3):
    i0, i1 = int(a * SR), int(b * SR); src = x[i0:i1].copy()
    for k in range(1, taps + 1):
        add(x, a + k * delay, lp(src, 3000), fb ** k)
for s in T["segments"]:
    if s.get("fx") == "boom": echo(v, s["start"], s["end"], 0.24, 0.22, 2)

from scipy.ndimage import maximum_filter1d, uniform_filter1d
def limit(x, thr, win=0.03):
    pk = maximum_filter1d(np.abs(x), size=int(win * SR))
    return x * uniform_filter1d(np.minimum(1, thr / np.maximum(pk, 1e-9)), size=int(win * SR))
v = v / np.max(np.abs(v)) * 0.8
sfx *= 1 - 0.5 * np.clip(venv, 0, 1)  # effects sit under the words too
bed = limit(0.42 * music + 0.8 * sfx, 0.42)
mix = v + bed
mix = mix / np.max(np.abs(mix))
pk = maximum_filter1d(np.abs(mix), size=int(0.03 * SR))
gain = uniform_filter1d(np.minimum(1, 0.5 / np.maximum(pk, 1e-9)), size=int(0.03 * SR))
mix = lp(mix * gain, 15000)
mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": sorted(set(cues))}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(N / SR, 2), "s;", len(cues), "cues")
