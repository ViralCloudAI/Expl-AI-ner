"""Comedic score + sound effects synthesized in code, mixed under the narration.

  python3 make-audio.py   (needs numpy, scipy, soundfile)
Writes public/videos/breakup-boys/mix.wav and cues.json. Event times mirror scenes.tsx and come from timing.json.
"""
import json, os
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/breakup-boys")
SR, FPS = 48000, 30
T = json.load(open(os.path.join(HERE, "timing.json")))
voice, vsr = sf.read(os.path.join(PUB, "narration.wav")); assert vsr == SR
N = len(voice)
rng = np.random.default_rng(11)

def seg(b, s):
    x = next(v for v in T["segments"] if v["beat"] == b and v["seg"] == s); return round(x["start"] * FPS)
def seg_end(b, s):
    x = next(v for v in T["segments"] if v["beat"] == b and v["seg"] == s); return round(x["end"] * FPS)
beat_start = lambda b: seg(b, 0)
fr = lambda f: f / FPS
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, cut):
    from scipy.signal import lfilter  # noqa
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def tone(m, dur, kind="sine", d=0.25):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    if kind == "saw": x = 2 * ((t * f) % 1) - 1
    elif kind == "square": x = np.sign(np.sin(2 * np.pi * f * t))
    else: x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return x * env(n, 0.004, d)
def noise(dur, lo, hi, a=0.002, d=0.05):
    n = int(dur * SR); x = rng.standard_normal(n); return (lp(x, hi) - lp(x, lo)) * env(n, a, d)

# ---------- music: sneaky pizzicato + marimba, 116 BPM, swung ----------
music = np.zeros(N)
BPM = 116; bt = 60 / BPM; bar = 4 * bt; swing = 0.18 * bt
sad_from, sad_to = fr(beat_start(5)), fr(beat_start(6))
fan_at = fr(beat_start(6)); scratch_at = fr(seg(6, 1)); back_at = fr(seg(6, 2))
def marimba(m, g=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.18) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.02)) * np.minimum(1, t / 0.002) * g
def pizz(m):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = hz(m)
    tri = 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    return lp(tri, 1400) * np.minimum(1, t / 0.003) * np.exp(-t / 0.09)
def woodblock():
    n = int(0.08 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 1250 * t) * np.exp(-t / 0.012)
def tick():
    n = int(0.03 * SR); x = rng.standard_normal(n); return (x - lp(x, 5000)) * np.exp(-np.arange(n) / SR / 0.006)
# A minor "tiptoe": bass walks on the beat, marimba answers on the off-beats
bass = [45, 48, 52, 48, 41, 45, 48, 45, 43, 47, 50, 47, 40, 44, 47, 44]
mel = [76, None, 72, None, 74, 71, None, 69, 72, None, 69, None, 71, 68, None, 64]
nb = int(N / SR / bar) + 1
for b in range(nb):
    for k in range(8):  # eighths
        t = b * bar + k * bt / 2 + (swing if k % 2 else 0)
        if sad_from - 0.05 <= t < sad_to or fan_at - 0.05 <= t < back_at: continue
        step = (b % 4) * 4 + k // 2
        if k % 2 == 0: add(music, t, pizz(bass[step]), 0.55 if b else 0.3)
        if b >= 1 and k % 2 == 1 and mel[(b * 8 + k) % 16] is not None:
            add(music, t, marimba(mel[(b * 8 + k) % 16]), 0.16)
        if b >= 2: add(music, t, tick(), 0.05 if k % 2 else 0.03)
        if b >= 2 and k in (2, 6): add(music, t, woodblock(), 0.1)
# sad piano for step 5
sad = [(57, [57, 60, 64]), (53, [57, 60, 65]), (48, [55, 60, 64]), (52, [56, 59, 64])]
t = sad_from + 0.1; i = 0
while t < sad_to - 0.3:
    root, ch = sad[i % 4]
    add(music, t, tone(root - 12, 1.6, "sine", 0.9), 0.25)
    for j, m in enumerate(ch): add(music, t + j * 0.12, tone(m, 1.4, "sine", 0.7), 0.12)
    t += 1.7; i += 1
# fanfare on "Congratulations"
for j, m in enumerate([60, 64, 67, 72]):
    add(music, fan_at + j * 0.09, tone(m, 0.9 if j == 3 else 0.25, "saw", 0.5 if j == 3 else 0.1) * 0.5, 0.3)
add(music, fan_at + 0.27, noise(1.4, 4000, 12000, 0.3, 0.5), 0.25)
# fade out at the very end
m = int(2.0 * SR); music[-m:] *= np.linspace(1, 0, m)
venv = np.repeat(np.array(T["envelope"] + [0] * 5), SR // FPS)[:N]
venv = np.convolve(venv, np.ones(int(0.15 * SR)) / int(0.15 * SR), mode="same")
music *= 1 - 0.5 * np.clip(venv, 0, 1)

# ---------- sound effects ----------
sfx = np.zeros(N); cues = []
def whomp():
    n = int(0.35 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (60 + 90 * np.exp(-t / 0.04)) * t) * env(n, 0.002, 0.12)
def stamp(t, g=1.0):
    add(sfx, t, whomp(), 0.6 * g); add(sfx, t, noise(0.12, 200, 3000, 0.001, 0.03), 0.5 * g); cues.append(round(t, 3))
def popx(t, g=0.35):
    n = int(0.09 * SR); tt = np.arange(n) / SR; add(sfx, t, np.sin(2 * np.pi * (300 + 900 * np.exp(-tt / 0.012)) * tt) * env(n, 0.001, 0.03), g)
def whoosh(t, dur=0.35, lo=400, hi=4000, g=0.2):
    n = int(dur * SR); x = rng.standard_normal(n); tt = np.arange(n) / SR; add(sfx, t, (lp(x, hi) - lp(x, lo)) * np.sin(np.pi * tt / dur) ** 2 * 1.5, g)
def bell(t, m, g=0.2, d=0.4): add(sfx, t, tone(m, 1.0, "sine", d), g)
def boing(t, g=0.3):
    n = int(0.5 * SR); tt = np.arange(n) / SR; f = 180 + 120 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt / 0.2)
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.18), g)

# hook
s1 = seg(0, 1); add(sfx, fr(s1 + 6), noise(0.25, 800, 8000, 0.001, 0.06), 0.6); add(sfx, fr(s1 + 6), whomp(), 0.3)
stamp(fr(seg(0, 2)))
# step bursts
for b in range(1, 6): boing(fr(beat_start(b))); popx(fr(beat_start(b) + 4), 0.3)
# step 1: ringing, can clinks, stamp
for k in range(3):
    t = fr(seg(1, 1)) + k * 0.33
    n = int(0.25 * SR); tt = np.arange(n) / SR; add(sfx, t, (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * 0.5 * env(n, 0.01, 0.2), 0.1)
sB, sE = seg(1, 2) + 4, seg_end(1, 2) + 4
prev = 0
for f in range(sB, sE + 1):
    u = (f - sB) / (sE - sB); c = round(75 * u * u)
    if c > prev:
        add(sfx, fr(f), tone(96 + (c % 5), 0.15, "sine", 0.03), 0.12); prev = c
add(sfx, fr(sB), noise(0.3, 1500, 9000, 0.005, 0.12), 0.25)  # psst
stamp(fr(seg(1, 3)))
# step 2: DM blips, bubble, clock ding, replies
for i in range(7): popx(fr(seg(2, 1) + 4 + 4 * i), 0.18)
popx(fr(seg(2, 2)), 0.45); whoosh(fr(seg(2, 2)) - 0.1, 0.3, 600, 6000, 0.2)
bell(fr(seg(2, 3)), 84, 0.3)
for i in range(7): add(sfx, fr(seg(2, 3) + 6 + 3 * i), tone(76 - i, 0.12, "square", 0.04), 0.05)
# step 3: ka-ching, calendar, shutters
bell(fr(seg(3, 1)), 88, 0.22, 0.25); bell(fr(seg(3, 1)) + 0.08, 93, 0.22, 0.5)
bell(fr(seg(3, 2) + 2), 84, 0.2)
for i in range(1, 7): add(sfx, fr(seg(3, 2) + 2 + 2 * i + 6), tone(40, 0.12, "square", 0.05), 0.08)
sS, sSE = seg(3, 3), seg_end(3, 3)
for i in range(14):
    t = fr(sS + 4 + round(i * (sSE - sS - 30) / 14))
    add(sfx, t, noise(0.03, 1000, 5000, 0.001, 0.008), 0.35); add(sfx, t + 0.05, noise(0.04, 800, 4000, 0.001, 0.01), 0.25)
# step 4: into the trash, back out, zoom riser, stamp
for i in range(5): whoosh(fr(seg(4, 1) + 2 + 3 * i), 0.25, 500, 5000, 0.12)
add(sfx, fr(seg(4, 1) + 14), noise(0.2, 300, 3000, 0.001, 0.05), 0.4)
stamp(fr(seg(4, 1) + 18), 0.7)
for i in range(5): whoosh(fr(seg(4, 2) + 2 + 2 * i), 0.2, 800, 7000, 0.12)
stamp(fr(seg(4, 2) + 6), 0.7)
z0, z1 = seg(4, 3) + 6, seg_end(4, 3) - 18
n = int(fr(z1 - z0) * SR); tt = np.arange(n) / SR; fz = 200 * (12 ** (tt / tt[-1]))
add(sfx, fr(z0), np.sin(2 * np.pi * np.cumsum(fz) / SR) * np.minimum(1, tt / 0.3) * 0.5, 0.08)
stamp(fr(seg_end(4, 3) - 16), 0.75)
# step 5: like pop
popx(fr(seg(5, 3)), 0.4); bell(fr(seg(5, 3)), 81, 0.15)
# outro: confetti pops, record scratch, sad trombone, click
for i in range(6): popx(fr(beat_start(6)) + 0.05 * i, 0.15)
sc = fr(seg(6, 1)) - 0.25
n = int(0.35 * SR); tt = np.arange(n) / SR; fs = 900 * np.exp(-tt / 0.08) + 120
add(sfx, sc, (np.sin(2 * np.pi * np.cumsum(fs) / SR) * 0.5 + lp(rng.standard_normal(n), 4000) * 0.4) * env(n, 0.003, 0.12), 0.4)
stamp(fr(seg(6, 1)) + 0.07)
for j, m in enumerate([58, 57, 56]): add(sfx, fr(seg(6, 1)) + 0.45 + j * 0.32, tone(m - 12, 0.3, "saw", 0.25) * 0.4, 0.22)
n = int(1.0 * SR); tt = np.arange(n) / SR; ff = hz(43) * (1 + 0.03 * np.sin(2 * np.pi * 6 * tt))
add(sfx, fr(seg(6, 1)) + 1.41, (2 * ((np.cumsum(ff) / SR) % 1) - 1) * env(n, 0.02, 0.5) * 0.4, 0.22)
add(sfx, fr(seg(6, 2) + 34), noise(0.03, 2500, 9000, 0.0005, 0.006), 0.7); popx(fr(seg(6, 2) + 35), 0.3)

mix = voice + 0.6 * music + sfx
# gentle peak limiter (30 ms) + 15 kHz low-pass: stamps and clicks would otherwise overshoot true peak after AAC
from scipy.ndimage import maximum_filter1d, uniform_filter1d
mix = mix / np.max(np.abs(mix))
pk = maximum_filter1d(np.abs(mix), size=int(0.03 * SR))
gain = uniform_filter1d(np.minimum(1, 0.45 / np.maximum(pk, 1e-9)), size=int(0.03 * SR))
mix = lp(mix * gain, 15000)
mix = mix / np.max(np.abs(mix)) * 0.8
sf.write(os.path.join(PUB, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
json.dump({"cues": sorted(cues)}, open(os.path.join(PUB, "cues.json"), "w"))
print("mix", round(N / SR, 2), "s; cues", sorted(cues))
