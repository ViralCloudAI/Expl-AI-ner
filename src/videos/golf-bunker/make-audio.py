"""Music bed + sound effects synthesized in code, mixed under the narration.

  python3 make-audio.py   (needs numpy + soundfile)
Writes public/videos/golf-bunker/mix.wav and cues.json (tier-light times, for the A/V sync check).
Event times mirror the Remotion scene code (lib.ts / scenes.tsx), all derived from timing.json.
"""
import json, os
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/golf-bunker")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav"))
assert vsr == SR
N = len(voice)
rng = np.random.default_rng(7)

def seg(b, s):
    x = next(v for v in T["segments"] if v["beat"] == b and v["seg"] == s)
    return round(x["start"] * FPS)
def last_start(b):
    return round([v for v in T["segments"] if v["beat"] == b][-1]["start"] * FPS)
fr = lambda f: f / FPS

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]

# ---------- music: 112 BPM, C - Am - F - G, layers enter one per bar ----------
BPM = 112; beat = 60 / BPM; bar = 4 * beat
music = np.zeros(N)
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
roots = [36, 33, 29, 31]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick():
    n = int(0.3 * SR); t = np.arange(n) / SR
    f = 45 + 75 * np.exp(-t / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)
def hat():
    n = int(0.05 * SR); x = rng.standard_normal(n); x = x - lowpass(x, 6000); return x * env(n, 0.001, 0.015)
def clap():
    n = int(0.18 * SR); x = rng.standard_normal(n); x = lowpass(x, 3000) - lowpass(x, 900); return x * env(n, 0.002, 0.06)
def pluck(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    saw = 2 * ((t * hz(m)) % 1) - 1; return lowpass(saw, 700) * env(n, 0.004, 0.18)
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t) for m in ms) / len(ms)
    a = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.3); return x * a
K, H, CL = kick(), hat(), clap()
nbars = int(N / SR / bar) + 1
for b in range(nbars):
    t0 = b * bar; c = b % 4
    add(music, t0, pad(chords[c], bar), 0.16)
    for k in range(8):
        add(music, t0 + k * beat / 2, H, 0.05 if k % 2 else 0.035)
    if b >= 1:
        for k in (0, 2): add(music, t0 + k * beat, K, 0.55 if b > 1 else 0.3)
    if b >= 2:
        for k in (1, 3): add(music, t0 + k * beat, CL, 0.18)
        for k in range(8):
            add(music, t0 + k * beat / 2, pluck(roots[c] + (12 if k in (3, 7) else 0), beat / 2), 0.22)
# fade out over the last 2.5 s
fade = np.ones(N); m = int(2.5 * SR); fade[-m:] = np.linspace(1, 0, m); music *= fade
# duck under the voice
venv = np.repeat(np.array(T["envelope"] + [0] * 5), SR // FPS)[:N]
venv = np.convolve(venv, np.ones(int(0.15 * SR)) / int(0.15 * SR), mode="same")
music *= 1 - 0.55 * np.clip(venv, 0, 1)

# ---------- sound effects ----------
sfx = np.zeros(N)
def chime(base=880):
    n = int(0.9 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * base * t) + 0.5 * np.sin(2 * np.pi * base * 1.5 * t) + 0.25 * np.sin(2 * np.pi * base * 2.01 * t)
    return x * env(n, 0.003, 0.35) / 1.75
def whomp():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.05)) * t) * env(n, 0.004, 0.12)
def pop_():
    n = int(0.09 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (300 + 900 * np.exp(-t / 0.012)) * t) * env(n, 0.001, 0.03)
def whoosh(dur=0.45, lo=300, hi=2500):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR
    y = lowpass(x, hi) - lowpass(x, lo); return y * np.sin(np.pi * t / dur) ** 2 * 1.4
def splash(dur=0.6):
    n = int(dur * SR); x = rng.standard_normal(n); return (lowpass(x, 2200) - lowpass(x, 250)) * env(n, 0.004, 0.18) * 2
def thud():
    n = int(0.2 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 110 * t) * env(n, 0.002, 0.05)
def click():
    n = int(0.03 * SR); x = rng.standard_normal(n); return (x - lowpass(x, 2500)) * env(n, 0.0005, 0.006)

cues = []
tier_notes = [523, 587, 659, 784, 880, 1047]
for i in range(5):
    t = fr(last_start(i) + 2); add(sfx, t, chime(tier_notes[i]), 0.32); add(sfx, t, whomp(), 0.35); cues.append(round(t, 3))
payoff = seg(5, 0)
for i in range(6):
    f = payoff + 4 + i * 6 + (18 if i == 5 else 0); add(sfx, fr(f), chime(tier_notes[i] * (1.5 if i == 5 else 1)), 0.22 if i < 5 else 0.36)
add(sfx, fr(payoff + 44), whomp(), 0.4); add(sfx, fr(payoff + 44), pop_(), 0.4)
# beat 1: swing, thin contact, ball hits the lip, the X
s1 = seg(0, 1); impact = s1 + 22
add(sfx, fr(s1 + 8), whoosh(0.5), 0.18); add(sfx, fr(impact), click(), 0.6); add(sfx, fr(impact + 9), thud(), 0.5); add(sfx, fr(impact + 26), pop_(), 0.35)
# beat 2: rotate, grip, skid
add(sfx, fr(seg(1, 0) + 14), whoosh(0.4, 600, 3000), 0.08); add(sfx, fr(seg(1, 1) + 2), pop_(), 0.3); add(sfx, fr(seg(1, 2) + 18), splash(0.5), 0.12)
# beat 3: wide, dig, ball forward, weight
for f in (seg(2, 0) + 8, seg(2, 1) + 12, seg(2, 2) + 4, seg(2, 3) + 6): add(sfx, fr(f), pop_(), 0.28)
for k in range(4): add(sfx, fr(seg(2, 1) + 4 + 8 * k), splash(0.12), 0.05)
# beat 4: real speed then slow-mo
for t0, sp in ((seg(3, 1), 1), (seg(3, 2), 2)):
    add(sfx, fr(t0 + 4 * sp), whoosh(0.35 * sp, 200 / sp, 2500 / sp), 0.2); add(sfx, fr(t0 + 11 * sp), splash(0.6 * sp), 0.22 / sp ** 0.5)
# beat 5: accelerate and finish
add(sfx, fr(seg(4, 1)), whoosh(0.8, 300, 4000), 0.22); add(sfx, fr(seg(4, 2) + 8), pop_(), 0.3)
# beat 6: card in, click
add(sfx, fr(seg(5, 1) - 6), whoosh(0.35, 800, 5000), 0.12); add(sfx, fr(seg(5, 1) + 22), click(), 0.7)

mix = voice + 0.55 * music + sfx
mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": cues}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(N / SR, 2), "s; cues", cues)
