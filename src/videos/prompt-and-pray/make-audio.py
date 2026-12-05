"""Score + sound effects synthesized in code, mixed under the narration.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/prompt-and-pray/mix.wav and cues.json. Event frames mirror casino.tsx / blueprint.tsx (from timing.json).

Act 1 (casino): a cheesy square-wave slot-machine jingle, reel ratchet, lever clunk, reel stops, finger-count blips,
a wrong-answer buzzer and the POSTED stamp. The act switch (CRT power-off) sits in the scripted 0.6 s pause after
"Post it anyway." Act 2 (blueprint): a clean 120 bpm pulse in A minor (kick, sub, hats, pluck arpeggio) whose
filter opens step by step, plus UI sounds: whooshes on shot changes, typing, lock clicks, error buzz, PASS chime.
"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/prompt-and-pray")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
N = len(voice)
rng = np.random.default_rng(11)
SEG = {(s["beat"], s["seg"]): s for s in T["segments"]}
S = lambda b, s=0: round(SEG[(b, s)]["start"] * FPS)
E = lambda b, s=0: round(SEG[(b, s)]["end"] * FPS)
W = lambda b, s, i: round(SEG[(b, s)]["words"][min(i, len(SEG[(b, s)]["words"]) - 1)]["t"] * FPS)
fr = lambda f: f / FPS
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CUT = E(1, 3) + 3
BLUE = CUT + 10

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, cut):
    return sosfilt(butter(2, cut, btype="high", fs=SR, output="sos"), x)
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)
def add(buf, t, x, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(dur): return rng.standard_normal(int(dur * SR))
def sweep(f0, f1, dur):
    n = int(dur * SR); u = np.linspace(0, 1, n); f = f0 * (f1 / f0) ** u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def sq(f, dur, duty=0.5):
    t = np.arange(int(dur * SR)) / SR; return np.where((t * f) % 1 < duty, 1.0, -1.0)

music = np.zeros(N); sfx = np.zeros(N); cues = []

# ================= act 1: slot-machine jingle (C major, 150 bpm, square waves) =================
bpm = 150; st = 60 / bpm / 4
MEL = [72, 76, 79, 84, 79, 76, 72, 76, 74, 77, 81, 86, 81, 77, 74, 77]
BASS = [48, 48, 55, 55, 50, 50, 55, 55]
t = 0.0; k = 0
while t < fr(CUT):
    m = MEL[k % 16] + (2 if (k // 32) % 2 else 0)
    add(music, t, lp(sq(hz(m), st * 0.9, 0.25), 2500) * env(int(st * 0.9 * SR), 0.002, 0.08), 0.05)
    if k % 2 == 0: add(music, t, lp(sq(hz(BASS[(k // 2) % 8] - 12), st * 1.8, 0.5), 700) * env(int(st * 1.8 * SR), 0.003, 0.12), 0.08)
    if k % 4 == 0: add(music, t, bp(noise(0.05), 5000, 12000) * env(int(0.05 * SR), 0.001, 0.015), 0.05)
    t += st; k += 1
c0, c1 = int(fr(CUT - 2) * SR), int(fr(CUT + 10) * SR)
music[c0:c1] *= np.linspace(1, 0, c1 - c0) ** 2; music[c1:int(fr(BLUE + 2) * SR)] = 0

# ================= act 2: 120 bpm pulse in A minor =================
bpm2 = 120; beat = 60 / bpm2; s16 = beat / 4
def kick():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(48 + 140 * np.exp(-tt / 0.025)) / SR) * np.exp(-tt / 0.14))
def hat(o=False):
    d = 0.09 if o else 0.025; return bp(noise(d * 4), 7000, 15000) * np.exp(-np.arange(int(d * 4 * SR)) / SR / d)
def pluck(m, d=0.22):
    n = int(d * SR); tt = np.arange(n) / SR; f = hz(m)
    x = (2 * ((tt * f) % 1) - 1) + 0.5 * (2 * ((tt * f * 1.005) % 1) - 1)
    return x * env(n, 0.002, 0.09)
def sub(m, d):
    n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * hz(m) * tt) * np.minimum(1, tt / 0.01) * np.minimum(1, (d - tt) / 0.03)
ARP = [57, 60, 64, 67, 64, 60, 69, 64]
CH = [45, 45, 41, 43]  # Am F G
a2 = fr(BLUE)
end = N / SR - 0.4
pl = np.zeros(N); drums = np.zeros(N)
i = 0; t = a2
step_starts = [fr(S(b) - 6) for b in range(3, 8)]
while t < end:
    bar = i // 16; pos = i % 16
    root = CH[bar % 4]
    full = t >= fr(S(3) - 8)
    if pos % 4 == 0 and full: add(drums, t, kick(), 0.5)
    if pos % 4 == 2 and full: add(drums, t, hat(True), 0.07)
    if pos % 2 == 1: add(drums, t, hat(), 0.04)
    if pos % 8 == 0: add(music, t, sub(root, s16 * 7.5), 0.22 if full else 0.12)
    add(pl, t, pluck(ARP[pos % 8] + (root - 45)), 0.06)
    t += s16; i += 1
# the pluck's filter opens a little with each checkpoint (via cross-fading lp versions)
cuts = [700, 1100, 1600, 2300, 3200, 4500]
lvl = np.zeros(N); tt = np.arange(N) / SR
for j, s0 in enumerate(step_starts):
    lvl += (tt >= s0).astype(float)
versions = [lp(lp(pl, c), c) for c in cuts]
plf = np.zeros(N)
for j, v in enumerate(versions):
    w = np.clip(1 - np.abs(lvl - j), 0, 1); plf += v * w
music += plf + drums
# drop out the drums under the CONDITION FIRST slam, back in on the first step
# risers into the slam and into the five-reel payoff
def riser(t1, dur, g):
    n = int(dur * SR); x = bp(noise(dur), 800, 9000) * np.linspace(0, 1, n) ** 2 + sweep(200, 1600, dur) * np.linspace(0, 1, n) ** 3 * 0.3
    add(music, t1 - dur, x, g)
riser(fr(W(2, 2, 9) + 6), 1.2, 0.08)
riser(fr(S(8) - 6), 1.0, 0.07)
fo = int(1.2 * SR); music[-fo:] *= np.linspace(1, 0, fo)

# ================= sound effects =================
def click(t, g=0.2, lo=2000, hi=9000):
    add(sfx, t, bp(noise(0.02), lo, hi) * env(int(0.02 * SR), 0.0005, 0.004), g)
def thump(t, g=0.4):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.06) + bp(noise(0.2), 200, 1500) * np.exp(-tt / 0.02) * 0.6, g)
def stamp(t, g=0.5):
    thump(t, g); add(sfx, t, bp(noise(0.1), 300, 4000) * env(int(0.1 * SR), 0.001, 0.02), 0.15 * g); cues.append(round(t, 3))
def ding(t, m=88, g=0.15, d=0.5):
    n = int(1.4 * SR); tt = np.arange(n) / SR; f = hz(m)
    add(sfx, t, (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt / 0.1)) * env(n, 0.002, d), g)
def whoosh(t, dur=0.28, g=0.16):
    n = int(dur * SR); tt = np.arange(n) / SR
    add(sfx, t - dur * 0.6, bp(noise(dur), 400, 6000) * np.sin(np.pi * tt / dur) ** 2, g)
def blip(t, m, g=0.12, d=0.06):
    add(sfx, t, sq(hz(m), d, 0.5) * env(int(d * SR), 0.001, d / 2), g)
def buzz(t, dur=0.35, g=0.12):
    n = int(dur * SR); x = sq(110, dur) + sq(116, dur); add(sfx, t, lp(x, 2500) * env(n, 0.003, dur), g)
def key(t, g=0.07):
    add(sfx, t, bp(noise(0.03), 1500, 7000) * env(int(0.03 * SR), 0.0005, 0.006), g); add(sfx, t, np.sin(2 * np.pi * 180 * np.arange(int(0.02 * SR)) / SR) * env(int(0.02 * SR), 0.0005, 0.006), g * 0.6)
def typing(t0, t1, rate=16, g=0.035):
    n = int((t1 - t0) * rate)
    for j in range(n): key(t0 + j / rate + rng.uniform(0, 0.02), g * rng.uniform(0.6, 1))

# --- act 1
# reels: ratchet ticks while spinning (first spin is already running at 0 s)
def ratchet(t0, t1, rate0=22, g=0.05):
    t = t0
    while t < t1:
        u = (t - t0) / max(1e-3, t1 - t0)
        click(t, g * (1 - 0.5 * u), 1500, 6000); t += 1 / (rate0 * (1 - 0.7 * u))
land1 = [W(0, 0, 5) + 2 + i * 4 for i in range(3)]
ratchet(0.05, fr(land1[2]), 26, 0.025)
for f_ in land1: thump(fr(f_), 0.3); click(fr(f_), 0.2)
ding(fr(land1[2]) + 0.05, 91, 0.08)
typing(fr(W(1, 0, 2)) + 0.1, fr(W(1, 0, 2)) + 0.6, 22, 0.035)
pull = W(1, 1, 0)
add(sfx, fr(pull + 5), bp(noise(0.25), 200, 2500) * env(int(0.25 * SR), 0.01, 0.1), 0.08)  # lever creak
thump(fr(pull + 10), 0.4)
land2 = [W(1, 2, 2) + 2, W(1, 2, 4) + 2, W(1, 2, 5) + 4]
ratchet(fr(pull + 8), fr(land2[2]), 30, 0.025)
for f_ in land2: thump(fr(f_), 0.32)
countAt = W(1, 2, 4) + 7
for i in range(6): blip(fr(countAt + i * 2), 72 + [0, 2, 4, 5, 7, 13][i], 0.08 if i < 5 else 0.12)
buzz(fr(countAt + 13), 0.3, 0.1)
for j in range(6): ding(fr(W(1, 2, 5) + 8) + j * 0.07, [84, 88, 91, 96, 91, 96][j], 0.05, 0.2)  # cheap jackpot bells
thump(fr(W(1, 3, 2) + 3), 0.4); cues.append(round(fr(W(1, 3, 2) + 3), 3))
# CRT power-off in the scripted pause
n = int(0.32 * SR); add(sfx, fr(CUT), sweep(4000, 60, 0.32) * env(n, 0.002, 0.2), 0.08)
add(sfx, fr(CUT), lp(noise(0.12), 3000) * env(int(0.12 * SR), 0.001, 0.03), 0.12); cues.append(round(fr(CUT), 3))
click(fr(CUT + 9), 0.3)
# --- act 2
add(sfx, fr(BLUE), sweep(80, 400, 0.6) * env(int(0.6 * SR), 0.2, 0.3), 0.08)  # grid powers up
for i in range(6): thump(fr(W(2, 0, 3) - 6 + i * 2), 0.18)  # HYBRID letters
thump(fr(S(2, 1) - 4), 0.2); whoosh(fr(S(2, 1)), 0.3, 0.12)
for t_ in (W(2, 1, 3), W(2, 1, 6)): blip(fr(t_), 84, 0.05, 0.05)
for i in range(10): click(fr(W(2, 1, 7) + i * 2), 0.09, 3000, 9000)
for i in range(6): whoosh(fr(S(2, 2) + i * 3) + 0.05, 0.18, 0.05)
lockA = W(2, 2, 3)
for i in range(6): click(fr(lockA - 4 + i * 3), 0.22, 1200, 5000); thump(fr(lockA - 4 + i * 3), 0.08)
ra = W(2, 2, 9)
add(sfx, fr(ra), sweep(300, 1200, 0.25) * env(int(0.25 * SR), 0.01, 0.2), 0.06)
stamp(fr(ra + 6), 0.6); stamp(fr(ra + 12), 0.5)
# shot changes
for f_ in [S(3) - 8, S(4) - 6, S(5) - 6, S(6) - 6, S(7) - 6, S(8) - 6, S(9) - 8]:
    whoosh(fr(f_ + 3), 0.3, 0.14)
# rail checkpoints locking
for f_ in [S(4) - 6, S(5) - 6, S(6) - 6, S(7) - 6, W(7, 0, 10) + 4]:
    click(fr(f_), 0.2, 1200, 5000); ding(fr(f_) + 0.02, 93, 0.04, 0.15)
# slop filter
a3 = S(3) - 8
typing(fr(a3 + 8), fr(a3 + 8) + 0.4, 22)
typing(fr(W(3, 0, 2)), fr(W(3, 0, 2)) + 0.45, 20)
blip(fr(W(3, 1, 1) + 6), 60, 0.04, 0.12)
fail = W(3, 1, 5); add(sfx, fr(fail), lp(lp(noise(0.25), 200), 200) * env(int(0.25 * SR), 0.002, 0.08), 0.5)
buzz(fr(E(3, 1) + 1), 0.3, 0.12); stamp(fr(E(3, 1) + 1), 0.6)
fix = E(3, 1) + 9
add(sfx, fr(fix), bp(noise(0.2), 2000, 6000) * env(int(0.2 * SR), 0.005, 0.08), 0.06)  # marker strike
for j, m in enumerate([79, 84]): blip(fr(fix + 8) + j * 0.07, m, 0.06, 0.08)
# word chips
seg4 = SEG[(4, 0)]
for w in seg4["words"]: click(w["t"], 0.07, 3000, 10000)
# jaw: counter beeps on "Every frame."
for j in range(4): blip(fr(W(5, 0, 10)) + j * 0.04, 96, 0.025, 0.03)
# auto-duck code typing
typing(fr(W(6, 0, 3)), fr(W(6, 0, 3)) + 0.6, 20); typing(fr(W(6, 0, 7)), fr(W(6, 0, 7)) + 0.6, 20)
# glitch scan: soft scanner hum, PASS chime
a7, p7 = fr(S(7) - 6), fr(W(7, 0, 10))
n = int((p7 - a7) * SR); tt = np.arange(n) / SR
add(sfx, a7, np.sin(2 * np.pi * 220 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.2) * 0.4, 0.05)
add(sfx, p7, lp(lp(noise(0.25), 200), 200) * env(int(0.25 * SR), 0.002, 0.08), 0.5)
for j, m in enumerate([76, 81, 88]): ding(fr(E(7) + 1) + j * 0.06, m, 0.07, 0.4)
# five reels
for i in range(5): thump(fr(W(8, 0, 0) + i * 3), 0.16)
for i in range(5): blip(fr(W(8, 0, 2) + i * 2), 79 + i * 2, 0.03, 0.05)
one = W(8, 0, 5); stamp(fr(one + 4), 0.5); ding(fr(one + 4), 81, 0.08, 0.6)
# CTA
typing(fr(S(9) - 4), fr(S(9) - 4) + 0.45, 20)
press = W(9, 0, 3) + 6; click(fr(press), 0.35); ding(fr(press) + 0.03, 93, 0.08, 0.3); ding(fr(press) + 0.1, 100, 0.07, 0.4)

# ================= mix =================
venv = np.repeat(np.array(T["envelope"] + [0] * 10), SR // FPS)[:N]
if len(venv) < N: venv = np.pad(venv, (0, N - len(venv)))
venv = np.convolve(venv, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
vk = np.clip(venv, 0, 1)
music *= 1 - 0.6 * vk                       # duck ~60 % under the voice
music -= bp(music, 700, 4000) * 0.6 * np.clip(venv * 1.5, 0, 1)  # carve the speech band
sfx *= 1 - 0.7 * vk
sfx -= bp(sfx, 700, 4000) * 0.7 * np.clip(venv * 1.5, 0, 1)
music -= bp(music, 300, 5000) * 0.3 * np.clip(venv * 1.5, 0, 1) * (np.arange(N) < fr(CUT) * SR)  # act 1 jingle is brighter: carve wider                         # effects sit under the words too
def limit(x, thr, win=0.03):
    pk = maximum_filter1d(np.abs(x), size=int(win * SR))
    return x * uniform_filter1d(np.minimum(1, thr / np.maximum(pk, 1e-9)), size=int(win * SR))
sfx = lp(limit(sfx, 0.5), 15000)            # transient SFX: 30 ms limiter + 15 kHz low-pass
v = voice / np.max(np.abs(voice)) * 0.8
bed = limit(0.42 * music + 0.8 * sfx, 0.42)
mix = v + bed
mix = mix / np.max(np.abs(mix))
mix = lp(limit(mix, 0.5), 15000)
mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": sorted(set(cues))}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(N / SR, 2), "s;", len(cues), "cues")
