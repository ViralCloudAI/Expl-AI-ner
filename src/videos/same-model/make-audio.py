"""Sound design for "Same Model. Different Pipeline." No music: voice, a faint room tone and UI/foley SFX, all synthesized.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/same-model/mix.wav and cues.json. Event frames mirror the .tsx scenes (all derived from timing.json).

Mix rules (CLAUDE.md): SFX duck ~70 % under speech plus a 0.7-4 kHz carve, 30 ms limiter + 15 kHz low-pass on transients,
loud hits (stamps, ZERO DRIFT slam) only in scripted pauses; hits that land on a word are sub-only (<200 Hz).
Every style swap in the ten-style reveal has its own signature sound (shutter, pow, printer drum, pen, 8-bit, typing,
glass, brush, engraving scrape) on top of a shared scan sweep and an ascending tonal hit.
"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/same-model")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
N = len(voice)
DUR = round(T["duration"] * FPS)
rng = np.random.default_rng(5)
SEG = {(s["beat"], s["seg"]): s for s in T["segments"]}
S = lambda b, s=0: round(SEG[(b, s)]["start"] * FPS)
E = lambda b, s=0: round(SEG[(b, s)]["end"] * FPS)
W = lambda b, s, i: round(SEG[(b, s)]["words"][min(i, len(SEG[(b, s)]["words"]) - 1)]["t"] * FPS)
SCENE = lambda b: 0 if b == 0 else S(b) - 8
fr = lambda f: f / FPS
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def swap_frames():  # mirrors lib.ts swapFrames()
    a, b, n, r = E(3, 1) + 6, S(3, 3) - 30, 9, 0.86
    total = (1 - r ** n) / (1 - r); t = a; out = []
    for i in range(n):
        out.append(round(t)); t += (b - a) * r ** i / total
    return out
GRID = S(3, 3) - 12

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, cut): return sosfilt(butter(2, cut, btype="high", fs=SR, output="sos"), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
sfx = np.zeros(N); low = np.zeros(N); cues = []
def add(t, x, g=1.0, buf=None):
    buf = sfx if buf is None else buf
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f0, f1, d):
    n = int(d * SR); u = np.linspace(0, 1, n); f = f0 * (f1 / f0) ** u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def sq(f, d, duty=0.5):
    t = np.arange(int(d * SR)) / SR; return np.where((t * f) % 1 < duty, 1.0, -1.0)

# ---------------- building blocks ----------------
def click(t, g=0.2, lo=2000, hi=9000):
    add(t, bp(noise(0.02), lo, hi) * env(int(0.02 * SR), 0.0005, 0.004), g)
def mouse(t, g=0.25):
    click(t, g, 2500, 8000); click(t + 0.045, g * 0.6, 2000, 7000)
def sub(t, g=0.5, f0=110, d=0.35):  # sub-only hit, safe on top of words
    n = int(d * SR); tt = np.arange(n) / SR
    add(t, np.sin(2 * np.pi * np.cumsum(f0 * 0.45 + f0 * np.exp(-tt / 0.04)) / SR) * np.exp(-tt / (d / 3)), g, low)
def thump(t, g=0.4):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    add(t, np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.06) + bp(noise(0.2), 200, 1500) * np.exp(-tt / 0.02) * 0.6, g)
def stamp(t, g=0.55):
    thump(t, g); sub(t, g * 0.6, 90); add(t, bp(noise(0.12), 300, 4000) * env(int(0.12 * SR), 0.001, 0.025), 0.18 * g); cues.append(round(t, 3))
def ding(t, m=88, g=0.12, d=0.5):
    n = int(1.4 * SR); tt = np.arange(n) / SR; f = hz(m)
    add(t, (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt / 0.1)) * env(n, 0.002, d), g)
def whoosh(t, d=0.32, g=0.14, lo=300, hi=6000):
    n = int(d * SR); tt = np.arange(n) / SR
    add(t - d * 0.6, bp(noise(d), lo, hi) * np.sin(np.pi * tt / d) ** 2, g)
def blip(t, m, g=0.1, d=0.06, duty=0.5):
    add(t, sq(hz(m), d, duty) * env(int(d * SR), 0.001, d / 2), g)
def pop(t, g=0.15, m=84):
    n = int(0.08 * SR); add(t, sweep(hz(m - 12), hz(m + 5), 0.08) * env(n, 0.001, 0.03), g)
def key(t, g=0.06):
    add(t, bp(noise(0.03), 1500, 7000) * env(int(0.03 * SR), 0.0005, 0.006), g)
def typing(t0, t1, rate=16, g=0.05):
    for j in range(int((t1 - t0) * rate)): key(t0 + j / rate + rng.uniform(0, 0.02), g * rng.uniform(0.6, 1))
def zip_(t, d=0.25, g=0.06, up=True):
    add(t, bp(sweep(400, 3000, d) if up else sweep(3000, 400, d), 300, 6000) * np.sin(np.pi * np.arange(int(d * SR)) / SR / d), g)
def snap(t, g=0.18):  # socket plug-in
    click(t, g, 1500, 6000); add(t, np.sin(2 * np.pi * 900 * np.arange(int(0.03 * SR)) / SR) * env(int(0.03 * SR), 0.0005, 0.008), g * 0.5)
def whir(t, d, g=0.05):
    n = int(d * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(300 + 900 * tt / d + 40 * np.sin(2 * np.pi * 9 * tt)) / SR) * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.05)
    add(t, lp(x, 3000), g)
def chime(t, ms=(84, 88, 91), g=0.06, gap=0.06):
    for j, m in enumerate(ms): ding(t + j * gap, m, g, 0.35)
def scan(t, g=0.07):
    d = 0.33; n = int(d * SR); tt = np.arange(n) / SR
    add(t, bp(noise(d), 1500, 9000) * np.exp(-tt / 0.12) * 0.6 + sweep(2400, 300, d) * np.exp(-tt / 0.1) * 0.4, g)
def zap(t, g=0.07):
    d = 0.4; n = int(d * SR); add(t, sweep(1800, 6000, d) * env(n, 0.002, 0.15), g)
def lock(t, g=0.18):
    click(t, g, 1200, 5000); thump(t, g * 0.25)

# ---------------- room tone (very quiet, keeps the silence alive) ----------------
room = lp(lp(rng.standard_normal(N), 900), 900)
room = room / np.max(np.abs(room)) * 0.010
room[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))

# ---------------- beat 0: hook ----------------
pop(0.02, 0.2, 76); sub(0.02, 0.4, 70)
split = W(0, 0, 1)
whoosh(fr(split), 0.3, 0.12)
for i in range(19): pop(fr(split + 2 + i * 0.6), 0.05, 80 + (i % 5) * 2)
for t_ in (W(0, 1, 1) - 2, W(0, 1, 3) - 2, W(0, 1, 5) - 2): sub(fr(t_), 0.5, 80)
for j in range(20): click(fr(W(0, 1, 3)) + rng.uniform(0, 0.03), 0.04)
typing(fr(W(0, 1, 5)), fr(W(0, 1, 5)) + 0.6, 30, 0.035)
few = W(0, 2, 3)
for t_ in (few, few + 4): whoosh(fr(t_ + 6), 0.22, 0.06, 1500, 8000)
chime(fr(few + 10), (91, 96), 0.04)
add(fr(W(0, 2, 11)), sweep(600, 120, 0.6) * env(int(0.6 * SR), 0.01, 0.3), 0.04)  # the rest power down
stamp(fr(E(0, 2) + 5))

# transitions between scenes
for b in range(1, 8): whoosh(fr(SCENE(b) + 4), 0.38, 0.13)

# ---------------- beat 1: template ----------------
a1 = SCENE(1); pop(fr(a1 + 2), 0.12, 79)
tPreset, tGen1, tGen2 = W(1, 1, 1) + 2, W(1, 1, 3) + 3, W(1, 2, 5) + 2
for t_ in (tPreset, tGen1, tGen2): mouse(fr(t_))
for t_ in (tGen1, tGen2): whir(fr(t_), 26 / FPS, 0.05); chime(fr(t_ + 26), (88, 93, 100), 0.05, 0.04)
pop(fr(W(1, 2, 0)), 0.1, 86)
for k in (1, 3, 5):  # marker circles (bright, quiet, a little after the word onset)
    add(fr(W(1, 3, k) + 5), hp(noise(0.25), 3500) * np.sin(np.pi * np.arange(int(0.25 * SR)) / SR / 0.25), 0.05)
dr = W(1, 4, 1) - 2; whoosh(fr(dr + 6), 0.3, 0.08)
for i in range(4): lock(fr(dr + 10 + i * 5 + 5), 0.12)
stamp(fr(E(1, 4) + 4))

# ---------------- beat 2: node graph ----------------
tAll, tFace, tLora, tPose, tSeed, tOut = S(2, 1) - 4, S(2, 2) - 4, S(2, 3) - 4, S(2, 4) - 4, S(2, 5) - 4, S(2, 6) - 4
pop(fr(SCENE(2) + 2), 0.1, 74)
for t_ in (tAll, tFace, tLora, tPose, tSeed, tOut): whoosh(fr(t_ + 8), 0.4, 0.07, 200, 3000)
for i in range(12): pop(fr(tAll + 2 + i), 0.03, 72 + (i % 4) * 3)
wires = [(tFace, 2), (tLora, 2), (tPose - 2, 5), (tSeed - 2, 4), (tOut + 2, 3)]
for t0, n_ in wires:
    for j in range(n_): zip_(fr(t0 + j * 2), 0.2, 0.035); snap(fr(t0 + j * 2 + 12), 0.1)
t_roll = fr(tSeed + 4)
t_fix = fr(W(2, 5, 1) + 2)
t = t_roll
while t < t_fix: click(t, 0.05, 3000, 9000); t += 1 / 22
lock(t_fix, 0.2)
tOpen, tRewire, tSave = W(2, 6, 8), W(2, 6, 10), W(2, 6, 12) + 4
mouse(fr(tOpen), 0.18); mouse(fr(tOpen + 9), 0.18); snap(fr(tRewire + 4), 0.2)
for j in range(16): add(fr(W(2, 6, 7)) + j * 0.05, np.sin(2 * np.pi * hz(96 + (j % 4) * 2) * np.arange(int(0.03 * SR)) / SR) * env(int(0.03 * SR), 0.001, 0.01), 0.015)
chime(fr(tSave), (91, 95, 98), 0.06)

# ---------------- beat 3: ten styles ----------------
fly = S(3, 0) - 10
whoosh(fr(fly + 8), 0.6, 0.11, 150, 4000); sub(fr(fly + 16), 0.38, 60, 0.6); cues.append(round(fr(fly + 16), 3))
for k in range(3): blip(fr(S(3, 0) + 6 + k * 2), 93 + k * 2, 0.05, 0.05)
lock(fr(E(3, 1)), 0.15)
SW = swap_frames()
PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91]
def sig(i, t):
    if i == 1:  # noir: shutter + projector flicker
        click(t, 0.25, 1500, 7000); click(t + 0.06, 0.18, 1500, 7000)
        for j in range(8): click(t + 0.12 + j * 0.042, 0.04, 800, 3000)
    elif i == 2:  # comic: pow
        thump(t, 0.35); add(t, sweep(300, 900, 0.18) * env(int(0.18 * SR), 0.002, 0.08), 0.06)
    elif i == 3:  # risograph drum
        for j in range(4): thump(t + j * 0.09, 0.12); click(t + j * 0.09, 0.06, 500, 2500)
    elif i == 4:  # blueprint pen
        for j in range(3): add(t + j * 0.11, hp(noise(0.09), 2500) * np.sin(np.pi * np.arange(int(0.09 * SR)) / SR / 0.09), 0.05)
    elif i == 5:  # pixel arpeggio
        for j, m in enumerate([72, 76, 79, 84, 88]): blip(t + j * 0.045, m, 0.05, 0.05, 0.25)
    elif i == 6:  # ascii typing burst
        typing(t, t + 0.35, 40, 0.06)
    elif i == 7:  # glass
        for j, m in enumerate([96, 100, 103, 108]): ding(t + j * 0.03, m, 0.035, 0.4)
    elif i == 8:  # brush
        add(t, lp(noise(0.35), 1800) * np.sin(np.pi * np.arange(int(0.35 * SR)) / SR / 0.35) ** 2, 0.08)
    elif i == 9:  # engraving scrape + ring
        add(t, bp(noise(0.3), 3000, 7000) * np.sin(np.pi * np.arange(int(0.3 * SR)) / SR / 0.3), 0.04); ding(t + 0.2, 98, 0.05, 0.8)
for i, f_ in enumerate(SW):
    scan(fr(f_), 0.08); blip(fr(f_ + 2), PENTA[i], 0.04, 0.12, 0.3); sub(fr(f_), 0.25, 70, 0.25); sig(i + 1, fr(f_ + 3))
for k in range(10): pop(fr(GRID + k * 2), 0.06, 79 + k)
zap(fr(W(3, 3, 3)), 0.06); zap(fr(W(3, 3, 7) - 4), 0.05); zap(fr(W(3, 3, 7)), 0.06)
stamp(fr(E(3, 4) + 2), 0.6); chime(fr(E(3, 4) + 4), (79, 84, 91), 0.05)

# ---------------- beat 4: idea ----------------
a4 = SCENE(4)
for k in range(10): click(fr(a4 + k * 2), 0.07, 1500, 6000)
t = fr(a4); t1 = fr(S(4, 2) + 4)
while t < t1: click(t, 0.025, 3000, 9000); t += 0.1
lock(fr(W(4, 1, 4) - 2), 0.18)
whoosh(fr(S(4, 2) + 14), 0.4, 0.08)

# ---------------- beat 5: hybrid ----------------
sub(fr(W(5, 0, 2)), 0.5, 70)
for t_ in (S(5, 1) - 2, S(5, 2) - 2, S(5, 3) - 2): sub(fr(t_), 0.35, 60, 0.3); whoosh(fr(t_ + 4), 0.25, 0.05, 200, 2500)
whoosh(fr(S(5, 4) + 12), 0.5, 0.08, 200, 3000)
add(fr(S(5, 4) + 20), hp(noise(0.05), 2500) * env(int(0.05 * SR), 0.0005, 0.01), 0.12)  # shutter
cues.append(round(fr(S(5, 4) + 20), 3))

# ---------------- beat 6: proof ----------------
tFive, tOne = W(6, 0, 0), W(6, 0, 4)
for i in range(5): pop(fr(tFive + i * 3), 0.08, 76 + i * 2)
for i in range(5): zip_(fr(tOne + i), 0.22, 0.03)
pop(fr(tOne + 8), 0.1, 84); chime(fr(tOne + 10), (79, 86), 0.04)
whoosh(fr(S(6, 1) - 4), 0.4, 0.1)
sub(fr(W(6, 2, 9)), 0.45, 70, 0.6)

# ---------------- beat 7: CTA ----------------
a7 = SCENE(7)
pop(fr(a7 + 8), 0.1, 79)
tType, tSend = W(7, 1, 1) - 2, E(7, 1) - 10
typing(fr(tType), fr(tType) + 12 / 22, 22, 0.05)
mouse(fr(tSend), 0.25); whoosh(fr(tSend + 2), 0.25, 0.08, 1000, 8000)
pop(fr(tSend + 3), 0.1, 88)
whoosh(fr(tSend + 12), 0.35, 0.08); chime(fr(tSend + 16), (84, 88, 91, 96), 0.06, 0.07); cues.append(round(fr(tSend + 16), 3))

# ---------------- mix ----------------
venv = np.repeat(np.array(T["envelope"] + [0] * 10), SR // FPS)[:N]
if len(venv) < N: venv = np.pad(venv, (0, N - len(venv)))
venv = np.convolve(venv, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
vk = np.clip(venv, 0, 1)
sfx *= 1 - 0.7 * vk
sfx -= bp(sfx, 700, 4000) * 0.7 * np.clip(venv * 1.5, 0, 1)
low = lp(lp(low, 220), 220)
def limit(x, thr, win=0.03):
    pk = maximum_filter1d(np.abs(x), size=int(win * SR))
    return x * uniform_filter1d(np.minimum(1, thr / np.maximum(pk, 1e-9)), size=int(win * SR))
sfx = lp(limit(sfx, 0.5), 15000)
v = voice / np.max(np.abs(voice)) * 0.8
bed = limit(0.85 * sfx + 0.55 * low + room, 0.45)
mix = v + bed
mix = mix / np.max(np.abs(mix))
mix = lp(limit(mix, 0.5), 15000)
mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": sorted(set(cues))}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(N / SR, 2), "s;", len(cues), "cues; swaps at", [round(fr(x), 2) for x in SW])
