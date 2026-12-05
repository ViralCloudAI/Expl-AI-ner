"""Armenian-folk-flavoured score (duduk, zurna, tar, dhol) + paper-collage sound effects, synthesized in code and mixed under the narration.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/napoleon/mix.wav and cues.json. Event frames mirror Napoleon.tsx and come from timing.json.
"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/napoleon")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
if voice.ndim > 1: voice = voice.mean(1)
N = len(voice); DUR = N / SR
rng = np.random.default_rng(7)
SEG = {(s["beat"], s["seg"]): s for s in T["segments"]}
# frame helpers, identical to lib.ts (S/E/W return frames)
S = lambda b, s: round(SEG[(b, s)]["start"] * FPS)
E = lambda b, s: round(SEG[(b, s)]["end"] * FPS)
W = lambda b, s, i: round(SEG[(b, s)]["words"][min(i, len(SEG[(b, s)]["words"]) - 1)]["t"] * FPS)
fr = lambda f: f / FPS
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T_SWAP = E(4, 1) + 3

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
def reed(m, d, bright=0.0, scoop=True, vib=1.0):
    """Duduk (bright=0) or zurna (bright=1): additive reed with vibrato, scoop into the note, breath noise and a nasal formant."""
    n = int(d * SR); t = np.arange(n) / SR
    f = hz(m) * (1 - (0.03 * np.exp(-t / 0.05) if scoop else 0)) * (1 + 0.006 * vib * np.minimum(1, t / 0.4) * np.sin(2 * np.pi * 5.2 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    amps = [1, 0.55, 0.42, 0.22, 0.16, 0.08, 0.05] if bright < 0.5 else [1, 0.8, 0.75, 0.6, 0.5, 0.4, 0.32, 0.25, 0.2]
    x = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(amps))
    x = x + 0.06 * bp(rng.standard_normal(n), 1000, 4000)
    x = 0.6 * x + 0.8 * bp(x, 500, 1400 if bright < 0.5 else 2600)
    a = 0.07 if bright < 0.5 else 0.02
    return x * np.minimum(1, t / a) * np.minimum(1, (d - t) / 0.08).clip(0, 1)
def tar(m, d=0.5, bright=0.85):
    """Karplus-Strong plucked string (tar / saz colour)."""
    f = hz(m); L = int(SR / f); n = int(d * SR)
    exc = np.zeros(n); exc[:L] = lp(rng.uniform(-1, 1, L), 2500 + 6000 * bright)
    a = np.zeros(L + 2); a[0] = 1; a[L] = -0.4985; a[L + 1] = -0.4985
    y = lfilter([1], a, exc)
    return y * np.minimum(1, (d - np.arange(n) / SR) / 0.04).clip(0, 1)
def dum(g=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(58 + 70 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.16)
    return g * (body + 0.25 * lp(np.random.default_rng(1).standard_normal(n), 900) * np.exp(-t / 0.02))
def tak(g=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return g * (0.6 * bp(rng.standard_normal(n), 900, 4000) * np.exp(-t / 0.025) + 0.5 * np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.04))
def drone(m, d, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    x = sweep(hz(m), hz(m), d, "saw") + 0.7 * sweep(hz(m + 7) * 1.002, hz(m + 7) * 1.002, d, "saw")
    return g * lp(lp(x, 700), 900) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6).clip(0, 1)
def brass(m, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    x = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = 0.6 * lp(x, 3000) + 0.4 * lp(x, 1200)
    return x * np.minimum(1, t / 0.015) * np.minimum(1, (d - t) / 0.04).clip(0, 1)
def pizz(m, g=1.0): return g * tar(m, 0.35, 0.3)

music = np.zeros(N)
D_ = 62  # D Phrygian dominant: D Eb F# G A Bb C
def tune(t0, notes, bpm, bright=0.0, g=0.12, t1=None, tr=0):
    """notes = [(beat, midi, beats)]; midi 0 = rest."""
    bt = 60 / bpm
    for (o, m, d) in notes:
        t = t0 + o * bt
        if m and (t1 is None or t < t1): add(music, t, reed(m + tr, min(d * bt, (t1 - t) if t1 else 99) * 0.97, bright), g)
def dance(t0, t1, bpm=132, mel=True, g=1.0, bright=1.0, tr=0, drums=True):
    """Kochari-style 2/4 dance: dhol DUM . tak tak | DUM tak . tak, tar off-beats, zurna motif."""
    e = 60 / bpm / 2  # eighth
    MOT = [69, 70, 69, 67, 66, 67, 69, 0, 72, 70, 69, 67, 66, 63, 62, 0, 62, 66, 67, 69, 70, 72, 70, 69, 67, 69, 67, 66, 62, 0, 62, 0]
    k = 0; t = t0
    while t < t1:
        pos = k % 4
        if drums:
            if pos == 0: add(music, t, dum(), 0.30 * g)
            if (k % 8) in (2, 3, 5, 7): add(music, t, tak(), 0.12 * g)
        if pos in (1, 3): add(music, t, tar(D_ - 12 + (0 if (k // 8) % 2 == 0 else 7), 0.25), 0.10 * g)
        if mel:
            m = MOT[k % len(MOT)]
            if m: add(music, t, reed(m + tr, e * 0.95, bright, scoop=False, vib=0.4), 0.075 * g)
        k += 1; t = t0 + k * e
    return t

# hook (0 .. beat 1): dhol hit, tar tremolo, duduk swell, rising zurna trill into "shock you"
add(music, 0.08, dum(0.6), 0.25)
for i, t in enumerate(np.arange(0.1, fr(S(0, 1)) - 0.1, 0.09)): add(music, t, tar(D_ - 12 if i % 2 else D_ - 5, 0.18, 0.6), 0.035 + 0.03 * t / 4)
add(music, 0.1, drone(D_ - 24, fr(S(1, 0)) - 0.2), 0.10)
tune(0.4, [(0, 69, 2), (2, 70, 0.5), (2.5, 69, 0.5), (3, 67, 1), (4, 66, 2.5)], 70, g=0.10)
t = fr(S(0, 1))
add(music, t, dum(), 0.28); add(music, t + 0.33, dum(0.8), 0.22)
for i, tt in enumerate(np.arange(fr(S(0, 2)), fr(E(0, 2)), 0.07)): add(music, tt, reed(69 + (i % 2), 0.065, 1, scoop=False, vib=0), 0.03 + 0.04 * i / 20)
for i in range(6): add(music, fr(S(0, 2)) + i * 0.2, tak(), 0.08 + 0.02 * i)
add(music, fr(W(0, 2, 4)), dum(), 0.32)
# beat 1: pastoral duduk over a drone and tar arpeggios; bugle call when the bicorne lands
b1, b1e = fr(S(1, 0)) - 0.2, fr(S(2, 0)) - 0.1
add(music, b1, drone(D_ - 24, b1e - b1), 0.08)
for i, t in enumerate(np.arange(b1, b1e, 60 / 84 / 2)): add(music, t, tar([50, 57, 62, 57, 51, 57, 62, 57][i % 8], 0.5, 0.5), 0.06)
tune(b1 + 0.1, [(0, 74, 1.5), (1.5, 75, 0.5), (2, 74, 1), (3, 72, 1), (4, 70, 1), (5, 69, 2)], 84, g=0.10, t1=fr(W(1, 1, 3)) - 0.1)
hat = fr(E(1, 1)) - 0.08  # bugle call in the pause after "Napoleon."
for o, m, d in [(0, 67, 0.12), (0.14, 67, 0.12), (0.28, 72, 0.12), (0.42, 76, 0.12), (0.56, 79, 0.45)]: add(music, hat + o, brass(m, d), 0.14)
tune(hat + 1.2, [(0, 69, 1), (1, 70, 0.5), (1.5, 72, 0.5), (2, 70, 1), (3, 69, 2)], 84, g=0.09, t1=b1e)
# beat 2: the village goes viral: kochari dance
dance(fr(S(2, 0)) - 0.15, fr(S(3, 0)) - 0.2)
# beat 3: the offers: pizzicato ostinato that climbs a step per offer; big dhol on every "No."
offers = [(S(3, 0) - 4, S(3, 2), 0), (E(3, 2) + 4, S(3, 4), 2), (E(3, 4) + 4, S(3, 6), 4)]
for a, b, up in offers:
    for i, t in enumerate(np.arange(fr(a), fr(b) - 0.05, 60 / 132 / 2)):
        add(music, t, pizz([50, 57, 53, 57][i % 4] + up), 0.06)
        if i % 4 == 0: add(music, t, dum(0.5), 0.08)
    add(music, fr(b) - 0.02, dum(), 0.38); add(music, fr(b) - 0.02, drone(D_ - 24 + up, 0.6), 0.10)
# third "No." in close-up: one huge hit, then a held duduk note
add(music, fr(S(3, 6)) + 0.15, dum(), 0.25)
add(music, fr(E(3, 6)) + 0.1, reed(63, fr(S(4, 0)) - fr(E(3, 6)) + 0.4, 0), 0.07)
# beat 4: "Why?" suspense; sneaky tiptoe pizzicato under "a tourist got a little too close"
b4 = fr(S(4, 0)) - 0.1
add(music, b4, drone(D_ - 24, fr(T_SWAP) - b4 + 0.05), 0.09)
for i, t in enumerate(np.arange(b4, fr(S(4, 1)), 0.5)): add(music, t, pizz([50, 51][i % 2]), 0.10)
tip0 = fr(S(4, 1) + 20)
for i, t in enumerate(np.arange(tip0, fr(T_SWAP) - 0.05, 0.25)):
    add(music, t, pizz([62, 66, 67, 69, 70, 69, 67, 66][i % 8] - 12, 0.9), 0.11)
# beat 5: the twist. Record scratch, a beat of silence, a sting, then the dance comes back double-proud
rs = fr(T_SWAP)
n = int(0.32 * SR); tt = np.arange(n) / SR
scratch = bp(noise(0.32), 300, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(14 + 30 * np.sin(np.pi * tt / 0.32)) / SR)) * np.sin(np.pi * tt / 0.32)
add(music, rs, scratch, 0.35)
sting = fr(T_SWAP + 11)
for m in (50, 57, 62, 66, 69): add(music, sting, brass(m, 0.3), 0.07)
add(music, sting, dum(), 0.4)
dance(fr(W(5, 0, 2)) - 0.05, fr(S(5, 2)) - 0.05, bpm=140, g=0.9)
# "seven years of digging": slow work song, shovel hits on the beat (in the SFX), duduk on top
wk0, wk1 = fr(S(5, 2)) - 0.05, fr(S(5, 3)) - 0.15
for i, t in enumerate(np.arange(wk0, wk1, 60 / 96)): add(music, t, dum(0.7), 0.16); add(music, t + 0.3, tar(50, 0.4, 0.5), 0.07)
tune(wk0, [(0, 69, 1), (1, 67, 1), (2, 66, 1), (3, 63, 1), (4, 62, 2)], 96, g=0.08, t1=wk1)
# CTA: the dance returns and lands on a final chord
end = DUR - 0.9
dance(fr(S(5, 3)) - 0.1, end - 0.35, bpm=132, g=0.85)
add(music, end - 0.3, dum(), 0.35)
for m in (50, 57, 62, 66, 69, 74): add(music, end - 0.3, tar(m, 1.2, 0.7), 0.09)
add(music, end - 0.3, reed(74, 1.0, 1), 0.08)
fo = int(0.5 * SR); music[-fo:] *= np.linspace(1, 0, fo)

venv = np.repeat(np.array(T["envelope"] + [0] * 10), SR // FPS)[:N]
if len(venv) < N: venv = np.pad(venv, (0, N - len(venv)))
venv = np.convolve(venv, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
music *= 1 - 0.55 * np.clip(venv, 0, 1)
music -= bp(music, 700, 4000) * 0.5 * np.clip(venv * 1.5, 0, 1)

# ---------------- sound effects ----------------
sfx = np.zeros(N); cues = []
def cue(t): cues.append(round(t, 3))
def slap(t, g=0.12):  # paper scrap slapped down
    n = int(0.08 * SR); add(sfx, t, lp(noise(0.08), 2500) * env(n, 0.001, 0.02) + 0.4 * np.sin(2 * np.pi * 120 * np.arange(n) / SR) * env(n, 0.001, 0.03), g)
def whoosh(t, d=0.3, g=0.1, lo=400, hi=4000):
    n = int(d * SR); tt = np.arange(n) / SR; add(sfx, t, bp(noise(d), lo, hi) * np.sin(np.pi * tt / d) ** 2, g)
def rip(t, d=0.45, g=0.16):
    n = int(d * SR); tt = np.arange(n) / SR
    crackle = np.repeat(rng.uniform(0.2, 1, n // 240 + 1), 240)[:n]
    add(sfx, t, bp(noise(d), 1200, 7000) * crackle * np.minimum(1, tt / 0.02) * np.exp(-tt / (d * 0.6)), g)
def marker(t, d=0.25, g=0.05):
    n = int(d * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(2300 + 400 * np.sin(2 * np.pi * 9 * tt)) / SR) * bp(noise(d), 1500, 5000) * 0.6 * np.sin(np.pi * tt / d), g)
def shutter(t, g=0.12):
    for k, dd in enumerate((0, 0.045)):
        n = int(0.03 * SR); add(sfx, t + dd, bp(noise(0.03), 1500, 7000) * env(n, 0.0005, 0.008), g * (1 if k == 0 else 0.7))
def kaching(t, g=0.12):
    for m, gg in ((96, 1), (100, 0.7)):
        nn = int(1.0 * SR); tt = np.arange(nn) / SR; add(sfx, t + 0.08, np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt / 0.35) + 0.3 * np.sin(2 * np.pi * 2.76 * hz(m) * tt) * np.exp(-tt / 0.1), g * 0.5 * gg)
    slap(t, g * 0.8)
    for i in range(5): add(sfx, t + 0.1 + i * 0.05, np.sin(2 * np.pi * hz(100 + rng.integers(0, 8)) * np.arange(int(0.08 * SR)) / SR) * env(int(0.08 * SR), 0.001, 0.03), g * 0.2)
def thud(t, g=0.3):
    n = int(0.3 * SR); tt = np.arange(n) / SR
    add(sfx, t, lp(np.sin(2 * np.pi * np.cumsum(60 + 80 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.08) + lp(noise(0.3), 600) * np.exp(-tt / 0.04) * 0.6, 2000), g)
def pop(t, g=0.14, f0=300, f1=1200):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (1 - np.exp(-tt / 0.02))) / SR) * env(n, 0.001, 0.035), g)
def slide(t, f0, f1, d, g=0.08):
    n = int(d * SR); x = sweep(f0, f1, d); tt = np.arange(n) / SR
    add(sfx, t, x * (1 + 0.1 * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.05).clip(0, 1), g)
def clop(t, g=0.1):
    for k, f_ in enumerate((900, 650)):
        n = int(0.04 * SR); add(sfx, t + k * 0.08, bp(noise(0.04), f_, f_ * 2.5) * env(n, 0.0005, 0.012), g)
def clank(t, g=0.1):
    n = int(0.5 * SR); tt = np.arange(n) / SR
    add(sfx, t, sum(a * np.sin(2 * np.pi * 820 * r * tt) * np.exp(-tt / dd) for r, a, dd in ((1, 1, 0.12), (2.71, 0.6, 0.07), (5.1, 0.4, 0.04))), g)
def dig(t, g=0.08):
    n = int(0.22 * SR); tt = np.arange(n) / SR
    add(sfx, t, lp(noise(0.22), 1800) * np.repeat(rng.uniform(0.3, 1, n // 400 + 1), 400)[:n] * np.sin(np.pi * tt / 0.22), g)
def wind(t0, t1, g=0.1, rise=True):
    d = t1 - t0; n = int(d * SR); tt = np.arange(n) / SR
    x = bp(noise(d), 250, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt + 1) * np.sin(2 * np.pi * 0.23 * tt))
    shape = (tt / d) ** 1.5 if rise else np.ones(n)
    add(sfx, t0, x * shape * np.minimum(1, (d - tt) / 0.3).clip(0, 1), g)

# hook
for i in range(5): slap(fr(W(0, 0, 5) + i), 0.07)          # NO TO
for i in range(10): slap(fr(W(0, 0, 8) + i), 0.05)         # $1,000,000
kaching(fr(W(0, 0, 8) + 4), 0.1); cue(fr(W(0, 0, 8) + 4))
rip(fr(E(0, 0) - 4), 0.5, 0.16)
whoosh(fr(W(0, 1, 0) - 2), 0.3, 0.12); clop(fr(W(0, 1, 0) + 8), 0.1)
marker(fr(S(0, 2)), 0.45, 0.06); pop(fr(W(0, 2, 4)), 0.14); cue(fr(W(0, 2, 4)))
# beat 1
whoosh(fr(W(0, 0, 1)) - 0.1, 0.25, 0.06)
for w in (W(1, 0, 1), W(1, 0, 6), W(1, 0, 9), W(1, 1, 3)): slap(fr(w), 0.12)
cue(fr(W(1, 0, 1)))
slide(fr(W(1, 1, 3)) - 0.05, 1500, 500, 0.25, 0.05); slap(fr(W(1, 1, 3) + 6), 0.1)
pop(fr(W(1, 2, 1)), 0.16, 400, 1500); cue(fr(W(1, 2, 1)))
for i in range(5): add(sfx, fr(W(1, 2, 1)) + 0.05 + i * 0.05, np.sin(2 * np.pi * hz(96 + i * 2) * np.arange(int(0.3 * SR)) / SR) * env(int(0.3 * SR), 0.001, 0.08), 0.03)
# beat 2: tourists, camera flashes, ruler, "30 cm"
for i in range(3): pop(fr(S(2, 0) - 4 + i * 4), 0.08, 250, 800)
for f in [S(2, 0) + 6, S(2, 0) + 18, S(2, 0) + 30, S(2, 1) + 10, S(2, 1) + 26]: shutter(fr(f), 0.12)
cue(fr(S(2, 0) + 6))
slap(fr(W(2, 0, 1)), 0.1)
whoosh(fr(S(2, 1) - 6), 0.25, 0.08)
slide(fr(W(2, 1, 2)), 500, 1400, 0.25, 0.05)
pop(fr(W(2, 1, 4)), 0.16, 600, 300); marker(fr(W(2, 1, 4)), 0.3, 0.05); cue(fr(W(2, 1, 4)))
# beat 3: THE OFFERS letters, doll entrances, cheques, NO stamps, rips
for i in range(10): slap(fr(S(3, 0) + i), 0.05)
for (a, no, z, amt) in [(S(3, 1) - 6, S(3, 2), E(3, 2) + 10, W(3, 1, 5)), (S(3, 3) - 6, S(3, 4), E(3, 4) + 10, W(3, 3, 3)), (S(3, 5) - 6, S(3, 6), E(3, 6) + 14, W(3, 5, 4))]:
    whoosh(fr(a) - 0.1, 0.2, 0.04)
    kaching(fr(amt - 2), 0.11); cue(fr(amt - 2))
    thud(fr(no), 0.22); marker(fr(no), 0.18, 0.05); cue(fr(no))
    rip(fr(no + 8), 0.45, 0.15)
    whoosh(fr(z), 0.3, 0.06)
whoosh(fr(W(3, 6, 0) - 8), 0.25, 0.12, 200, 2500)  # crash zoom on Aram
# beat 4
for i in range(4): slap(fr(W(4, 0, 0) + i * 2), 0.08)
for i in range(5): pop(fr(W(4, 0, 4) + i * 3), 0.07, 500 + i * 80, 1100 + i * 100)
wind(fr(S(4, 1)), fr(T_SWAP + 6), 0.16)
# beat 5: the field blows away, tourist faints, Napoleon steps out
whoosh(fr(T_SWAP), 0.55, 0.22, 200, 3000); cue(fr(T_SWAP))
for i in range(6): slap(fr(T_SWAP + 2 + i * 2), 0.04)
wind(fr(T_SWAP + 6), fr(T_SWAP + 40), 0.1, rise=False)
slide(fr(T_SWAP + 6), 1400, 300, 0.35, 0.06); thud(fr(T_SWAP + 14), 0.2)
st = fr(W(5, 0, 2))
slide(st, 300, 1200, 0.6, 0.07)
for k in range(4): clop(st + 0.2 + k * 0.14, 0.09)
cue(st)
slap(fr(W(5, 1, 4)), 0.1); marker(fr(W(5, 1, 5)), 0.35, 0.05)
clank(fr(W(5, 2, 3) - 4), 0.09)
for i, t in enumerate(np.arange(fr(S(5, 2)) - 0.05, fr(S(5, 3)) - 0.2, 60 / 96)):
    clank(t + 0.02, 0.035); dig(t + 0.1, 0.07)
slap(fr(W(5, 2, 5)), 0.1)
for i in range(7): marker(fr(W(5, 2, 6) + i * 2), 0.06, 0.04)
slide(fr(S(5, 3) + 4), 900, 250, 0.45, 0.06)  # back into his ditch
whoosh(fr(S(5, 3) - 4), 0.3, 0.1); slap(fr(S(5, 3) + 6), 0.12); cue(fr(S(5, 3) + 6))
for i in range(6): slap(fr(S(5, 3) + i), 0.04)
marker(fr(W(5, 3, 6) + 4), 0.18, 0.06); pop(fr(W(5, 3, 6) + 8), 0.1)

v = voice / np.max(np.abs(voice)) * 0.8
sfx *= 1 - 0.45 * np.clip(venv, 0, 1)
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
