"""Cute score (ukulele, glockenspiel, music box) + cartoon sound effects, synthesized in code and mixed under the narration.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/wiener-horse/mix.wav and cues.json. Event times mirror scenes.tsx and come from timing.json.
"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/wiener-horse")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
N = len(voice); DUR = N / SR
rng = np.random.default_rng(21)
SEG = {(s["beat"], s["seg"]): s for s in T["segments"]}
S = lambda b, s: SEG[(b, s)]["start"]
E = lambda b, s: SEG[(b, s)]["end"]
Wd = lambda b, s, i: SEG[(b, s)]["words"][min(i, len(SEG[(b, s)]["words"]) - 1)]["t"]
Sf = lambda b, s: round(S(b, s) * FPS) / FPS
beat_end = lambda b: max(v["end"] for v in T["segments"] if v["beat"] == b)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def hp(x, lo): return sosfilt(butter(2, lo, btype="high", fs=SR, output="sos"), x)
def add(buf, t, x, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf) or len(x) == 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f0, f1, d, kind="sin"):
    n = int(d * SR); u = np.linspace(0, 1, n); f = f0 * (f1 / f0) ** u
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if kind == "sin" else 2 * ((ph / (2 * np.pi)) % 1) - 1

# ---------------- instruments ----------------
def pluck(m, d=0.9, bright=0.5):
    """Karplus-Strong string (ukulele-ish)."""
    f = hz(m); L = int(SR / f); n = int(d * SR)
    exc = np.zeros(n); burst = rng.uniform(-1, 1, L); exc[:L] = lp(burst, 2000 + 5000 * bright)
    a = np.zeros(L + 2); a[0] = 1; a[L] = -0.497; a[L + 1] = -0.497
    y = lfilter([1], a, exc)
    return y * np.minimum(1, (d - np.arange(n) / SR) / 0.05).clip(0, 1)
def glock(m, d=1.2, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    return g * (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.5) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.12) + 0.15 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.05)) * np.minimum(1, t / 0.001)
def mbox(m):
    n = int(1.4 * SR); t = np.arange(n) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 3.9 * f * t) * np.exp(-t / 0.08)) * np.exp(-t / 0.55) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t)) * np.minimum(1, t / 0.001)
def shaker(): n = int(0.06 * SR); return hp(noise(0.06), 6000) * env(n, 0.01, 0.02)
def softkick():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.1)
def snap(): n = int(0.08 * SR); return bp(noise(0.08), 1500, 5000) * env(n, 0.0005, 0.015)
def tuba(m, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    x = sweep(hz(m), hz(m), d, "saw"); return lp(lp(x, 500), 700) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05).clip(0, 1)
def brass(m, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    x = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = 0.6 * lp(x, 3000) + 0.4 * lp(x, 1200)
    return x * np.minimum(1, t / 0.015) * np.minimum(1, (d - t) / 0.04).clip(0, 1)

CHORDS = {"C": [67, 60, 64, 72], "Am": [69, 60, 64, 69], "F": [69, 60, 65, 69], "G": [67, 62, 67, 71], "Dm": [69, 62, 65, 69], "E7": [68, 62, 64, 71]}
ROOT = {"C": 48, "Am": 45, "F": 41, "G": 43, "Dm": 50, "E7": 40}
PROG = ["C", "Am", "F", "G"]
MEL = [(0, 76), (1, 79), (1.5, 81), (2, 79), (3, 76), (4, 72), (4.5, 74), (6, 76), (8, 76), (9, 79), (9.5, 81), (10, 84), (11, 83), (12, 79), (12.5, 81), (14, 79)]

music = np.zeros(N)
def strum(t, ch, g=0.16, up=False, d=0.7):
    notes = CHORDS[ch][::-1] if up else CHORDS[ch]
    for i, m in enumerate(notes): add(music, t + i * 0.012, pluck(m, d, 0.45), g * (0.8 if up else 1))
def bed(t0, t1, bpm=112, melody=True, perc=True, uke=True, prog=PROG, mg=0.10, ug=0.16, tr=0, double=False):
    bt = 60 / bpm; bar = 4 * bt; nb = int(np.ceil((t1 - t0) / bar))
    for b in range(nb):
        ch = prog[b % len(prog)]
        for k in range(8):
            t = t0 + b * bar + k * bt / 2 + (0.04 * bt if k % 2 else 0)
            if t >= t1: break
            if uke and (k in (0, 3, 4, 6, 7) or double): strum(t, ch, ug * (1 if k % 4 == 0 else 0.7), up=k % 2 == 1, d=0.5)
            if perc:
                add(music, t, shaker(), 0.05)
                if k in (0, 4): add(music, t, softkick(), 0.18)
                if k in (2, 6): add(music, t, snap(), 0.12)
            if k == 0: add(music, t, pluck(ROOT[ch] - 12 + 12, 1.0, 0.2), 0.12)
        if melody:
            for (o, m) in MEL:
                bo = o - (b % 4) * 4
                if 0 <= bo < 4:
                    t = t0 + b * bar + bo * bt
                    if t < t1: add(music, t, glock(m + tr), mg)
    return t0 + nb * bar

# A: intro, stop for "but shorter?"
bed(0.15, Sf(0, 2) - 0.15, melody=False, perc=False, ug=0.12)
# B: dachs-horse reveal through "Add one dachshund"
bed(Wd(0, 3, 2), Sf(1, 2) - 0.05)
# C: "Don't ask how": dreamy harp + pad, no beat
c0, c1 = Sf(1, 2), E(1, 2) + 0.3
for i, m in enumerate([60, 64, 67, 71, 72, 76, 79, 83, 84]): add(music, c0 + i * 0.05, pluck(m, 1.2, 0.3), 0.12)
for t in np.arange(c0 + 0.6, c1, 0.9):
    for m in (65, 69, 72, 76): add(music, t, glock(m, 1.0, 0.5), 0.05)
# D: beat 2: soft uke under the calendar, music box lullaby for the miracle
bed(Sf(2, 0), Sf(2, 1), melody=False, perc=False, ug=0.10, prog=["C", "G"])
LULL = [(0, 84), (1, 88), (2, 91), (3, 88), (4, 86), (5, 84), (6, 79), (8, 81), (9, 84), (10, 88), (11, 86), (12, 84), (14, 84)]
lb = 60 / 96
for rep in range(4):
    for (o, m) in LULL:
        t = Sf(2, 1) + rep * 16 * lb + o * lb
        if t < beat_end(2) + 0.6: add(music, t, mbox(m), 0.09)
for t in np.arange(Sf(2, 1), beat_end(2) + 0.6, 4 * lb):
    for m in (60, 64, 67): add(music, t, pluck(m, 1.5, 0.2), 0.06)
# E: beat 3
s0, s1 = Sf(3, 0), Sf(3, 1)  # strain: pizz tremolo crescendo
for i, t in enumerate(np.arange(s0 + 0.3, s1, 0.09)): add(music, t, pluck(45 + (i // 8) % 3, 0.2, 0.2), 0.05 + 0.1 * (t - s0) / (s1 - s0))
w0, w1 = Sf(3, 2), Sf(3, 3)  # comic oompah walk
bt = 60 / 100
for i, t in enumerate(np.arange(w0, w1, bt)):
    add(music, t, tuba([36, 43, 41, 43][i % 4], 0.25), 0.35)
    strum(t + bt / 2, ["C", "G", "F", "G"][i % 4], 0.08, d=0.25)
r0 = Sf(3, 3)  # chase: double-time uke
bed(r0, beat_end(3) + 0.4, bpm=150, melody=True, perc=True, double=True, ug=0.11, mg=0.08)
# F: beat 4
bed(Sf(4, 0), beat_end(4) + 0.3, melody=True, ug=0.13)
# G: beat 5: fanfare, gallop, crickets, tired uke, outro
f0 = Sf(5, 0)
FAN = [(0, 67, 0.2), (0.22, 72, 0.2), (0.44, 76, 0.2), (0.66, 79, 0.45), (1.2, 76, 0.2), (1.42, 79, 0.6)]
for o, m, d in FAN: add(music, f0 + 0.1 + o, brass(m, d), 0.22); add(music, f0 + 0.1 + o, brass(m - 12, d), 0.1)
go = round(Wd(5, 0, 4) * FPS + 4) / FPS
bed(go, Sf(5, 1) - 0.05, bpm=160, melody=True, perc=True, double=True, ug=0.11, mg=0.09)
tired0 = Sf(5, 2) - 0.2
bed(tired0, Sf(5, 3), bpm=80, melody=False, perc=False, ug=0.11, prog=["C", "G"])
bed(Sf(5, 3), DUR - 0.8, bpm=112, melody=True, ug=0.13)
for i, m in enumerate([72, 76, 79, 84]): add(music, DUR - 1.5 + i * 0.09, glock(m, 1.4), 0.14)
strum(DUR - 1.5 + 0.27, "C", 0.2, d=1.2)
fo = int(0.6 * SR); music[-fo:] *= np.linspace(1, 0, fo)

venv = np.repeat(np.array(T["envelope"] + [0] * 10), SR // FPS)[:N]
if len(venv) < N: venv = np.pad(venv, (0, N - len(venv)))
venv = np.convolve(venv, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
music *= 1 - 0.5 * np.clip(venv, 0, 1)
music -= bp(music, 700, 4000) * 0.45 * np.clip(venv * 1.5, 0, 1)

# ---------------- sound effects ----------------
sfx = np.zeros(N); cues = []
def pop(t, g=0.2, f0=300, f1=1200, cue=False):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (1 - np.exp(-tt / 0.02))) / SR) * env(n, 0.001, 0.035), g)
    if cue: cues.append(round(t, 3))
def boing(t, g=0.2):
    n = int(0.5 * SR); tt = np.arange(n) / SR; f = 160 + 110 * np.sin(2 * np.pi * 10 * tt) * np.exp(-tt / 0.2)
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.18), g)
def whoosh(t, d=0.3, g=0.12, lo=500, hi=5000):
    n = int(d * SR); tt = np.arange(n) / SR; add(sfx, t, bp(noise(d), lo, hi) * np.sin(np.pi * tt / d) ** 2, g)
def squeak(t, g=0.07, f=900):
    n = int(0.08 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f + 700 * tt / 0.08) / SR) * np.sin(np.pi * tt / 0.08), g)
def clop(t, g=0.12):
    for k, fr_ in enumerate((900, 700)):
        n = int(0.04 * SR); add(sfx, t + k * 0.07, bp(noise(0.04), fr_, fr_ * 2.5) * env(n, 0.0005, 0.01), g)
def slide(t, f0, f1, d, g=0.08):
    n = int(d * SR); x = sweep(f0, f1, d); tt = np.arange(n) / SR
    add(sfx, t, x * (1 + 0.1 * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.05).clip(0, 1), g)
def twinkle(t, g=0.05):
    for i in range(5): add(sfx, t + i * 0.05, glock(96 + rng.integers(-3, 5), 0.5), g)
def flick(t, g=0.1): add(sfx, t, bp(noise(0.05), 1500, 7000) * env(int(0.05 * SR), 0.002, 0.015), g)
def thud(t, g=0.3):
    n = int(0.3 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(60 + 80 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.08) + lp(noise(0.3), 600) * np.exp(-tt / 0.04) * 0.6, g)
def ding(t, m=88, g=0.12): add(sfx, t, glock(m, 1.5), g)
def card(t):  # chapter banner drop
    whoosh(t, 0.25, 0.1); pop(t + 0.3, 0.16, 250, 900, cue=True); ding(t + 0.32, 91, 0.06)
def fr(f): return f / FPS

# hook
pop(0.05, 0.12)
for i in range(10): add(sfx, Wd(0, 0, 2) + i * 0.1, bp(noise(0.07), 2500, 7000) * env(int(0.07 * SR), 0.01, 0.03), 0.04)
for k in range(8): clop(S(0, 1) - 0.2 + k * 0.18, 0.12)
shr = Wd(0, 2, 1) - 2 / FPS
slide(shr, 1200, 250, 0.45, 0.12); boing(shr + 0.4, 0.22); twinkle(shr)
slide(Wd(0, 3, 2), 300, 1400, 0.7, 0.08)
for i in range(11): pop(Wd(0, 3, 2) + i * 2 / FPS, 0.05, 400 + i * 60, 1400 + i * 80)
cues.append(round(Wd(0, 3, 2), 3))
# chapter cards
for b in range(1, 6): card(Sf(b, 0) - 10 / FPS)
# beat 1
for k in range(6): clop(Sf(1, 0) - 0.2 + k * 0.17, 0.1)
pop(Wd(1, 0, 3), 0.14, cue=True)
for k in range(10): squeak(S(1, 1) - 0.2 + k * 0.07, 0.04, 1400)
pop(S(1, 1), 0.16); pop(Wd(1, 1, 2), 0.14)
thud(S(1, 2) - 0.05, 0.25); cues.append(round(S(1, 2) - 0.05, 3))
for i in range(7): pop(S(1, 2) + i * 7 / FPS + 0.1, 0.06, 600, 1500)
slide(Wd(1, 2, 3), 500, 900, 0.3, 0.05)
# beat 2
for i in range(11): flick(S(2, 0) + 2 / FPS + i * (E(2, 0) - S(2, 0) - 4 / FPS) / 11, 0.1)
for t in np.arange(S(2, 1) - 0.4, Wd(2, 1, 2) + 1.0, 0.45): whoosh(t, 0.25, 0.06, 200, 1500)
rel = Wd(2, 1, 2) - 2 / FPS
slide(rel, 1500, 400, 10 / FPS, 0.1); thud(rel + 10 / FPS, 0.18); twinkle(rel + 0.4, 0.07); cues.append(round(rel + 10 / FPS, 3))
pop(Wd(2, 2, 4), 0.14, cue=True); pop(Wd(2, 3, 4), 0.14, cue=True); squeak(Wd(2, 3, 4) + 0.15, 0.08)
pop(Wd(2, 4, 3) - 2 / FPS, 0.16, cue=True); twinkle(Wd(2, 4, 3)); ding(Wd(2, 4, 3), 96, 0.08)
# beat 3
for b_s in ((3, 0), (3, 2), (3, 3)): pop(S(*b_s) - 0.15, 0.08, 200, 600)
add(sfx, Wd(3, 0, 3), bp(noise(E(3, 0) - Wd(3, 0, 3)), 200, 900) * 0.3 * (1 + np.sin(2 * np.pi * 14 * np.arange(int((E(3, 0) - Wd(3, 0, 3)) * SR)) / SR)), 0.05)
ding(Wd(3, 1, 4), 84, 0.1); slide(S(3, 1) + 0.1, 600, 900, 0.18, 0.05)
w0f = round(Wd(3, 2, 2) * FPS); flop = fr(w0f + 16)
for f in range(w0f, round(S(3, 3) * FPS) - 4, 6):
    if not (flop - 0.1 <= fr(f) < flop + 0.5): squeak(fr(f), 0.07, 800 + (f % 12) * 20)
slide(flop - 0.25, 900, 300, 0.25, 0.07); thud(flop, 0.3); cues.append(round(flop, 3))
r0f = round(Wd(3, 3, 3) * FPS) - 2
for f in range(r0f, round((beat_end(3) + 0.4) * FPS), 2): squeak(fr(f), 0.035, 1100 + (f % 4) * 60)
for t in np.arange(fr(r0f), beat_end(3) + 0.4, 0.2): whoosh(t, 0.2, 0.04, 300, 2000)
slide(S(3, 4) + 0.1, 200, 260, 0.5, 0.04)
whoosh(S(3, 4) + 0.3, 0.5, 0.08, 1000, 6000); ding(Wd(3, 4, 3) + 0.4, 91, 0.06)
# beat 4
for i in range(12): flick(S(4, 0) + i * (E(4, 1) - S(4, 0)) / 12, 0.05)
st = Wd(4, 1, 2) - 4 / FPS
n = int((E(4, 2) - st) * SR); tt = np.arange(n) / SR
add(sfx, st, sweep(250, 1300, n / SR) * (1 + 0.3 * np.sin(2 * np.pi * 18 * tt)) * np.minimum(1, tt / 0.1) * np.minimum(1, (n / SR - tt) / 0.1).clip(0, 1), 0.05)
n = int(0.9 * SR); add(sfx, S(4, 2), bp(noise(0.9), 2000, 8000) * (np.sin(2 * np.pi * 40 * np.arange(n) / SR) > 0) * 0.5, 0.06)
pop(Wd(4, 2, 5), 0.12, cue=True)
thud(S(4, 3) - 0.1, 0.2)
add(sfx, Wd(4, 3, 3) + 0.15, tuba(36, 0.25), 0.3); add(sfx, Wd(4, 3, 3) + 0.42, tuba(30, 0.6), 0.3)
# beat 5
n = int(1.6 * SR); tt = np.arange(n) / SR
add(sfx, S(5, 0), bp(noise(1.6), 400, 3000) * np.sin(np.pi * tt / 1.6) ** 1.5, 0.05)
ding(go, 91, 0.2); ding(go + 0.02, 96, 0.12); cues.append(round(go, 3))
for t in np.arange(go + 0.1, Sf(5, 1), 0.11): clop(t, 0.05)
for t in np.arange(go, Sf(5, 1), 0.08): squeak(t, 0.03, 1300)
for i in range(7): flick(Wd(5, 1, 3) + 6 / FPS + i * (20 / FPS) / 7, 0.08)
for t in np.arange(S(5, 1), Sf(5, 2) - 0.1, 0.5):
    for j in range(3):
        n = int(0.025 * SR); add(sfx, t + j * 0.05, np.sin(2 * np.pi * 4600 * np.arange(n) / SR) * env(n, 0.002, 0.008), 0.05)
add(sfx, S(5, 1) + 0.1, bp(noise(1.0), 300, 2500) * 0.4 * env(int(SR), 0.2, 0.5), 0.06)
for t in np.arange(Sf(5, 2), DUR - 0.5, 0.33): squeak(t, 0.035, 900)
pop(Sf(5, 3) - 4 / FPS, 0.16, cue=True); twinkle(Sf(5, 3))

v = voice / np.max(np.abs(voice)) * 0.8
sfx *= 1 - 0.4 * np.clip(venv, 0, 1)
def limit(x, thr, win=0.03):
    pk = maximum_filter1d(np.abs(x), size=int(win * SR))
    return x * uniform_filter1d(np.minimum(1, thr / np.maximum(pk, 1e-9)), size=int(win * SR))
bed_ = limit(0.6 * music + 0.9 * sfx, 0.4)
mix = v + bed_
mix = mix / np.max(np.abs(mix))
mix = limit(mix, 0.5)
mix = lp(mix, 15000); mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": sorted(set(cues))}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(DUR, 2), "s;", len(cues), "cues")
