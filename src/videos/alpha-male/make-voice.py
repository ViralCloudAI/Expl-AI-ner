"""Narration with Kokoro TTS (CPU, Apache-2.0) from script-segments.json; writes narration.wav and timing.json.

Three voices from Kokoro + ffmpeg rubberband:
  narrator  am_fenrir/am_michael blend, -1.5 semitones (formants kept) for weight
  bear      am_onyx/am_fenrir blend, -6 semitones with shifted formants, plus a growl
  meek      am_michael +4 semitones (the alpha, after meeting the bear)

  pip install kokoro-onnx soundfile scipy
  # model files: github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  python3 make-voice.py <models dir>
"""
import json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
models = sys.argv[1]
out_wav = os.path.join(HERE, "../../../public/videos/alpha-male/narration.wav")
out_json = os.path.join(HERE, "timing.json")
k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
V = np.load(os.path.join(models, "voices-v1.0.bin"))
VOICES = {
    "narrator": (0.65 * V["am_fenrir"] + 0.35 * V["am_michael"], "rubberband=pitch=0.917:formant=preserved"),
    "bear": (0.5 * V["am_onyx"] + 0.5 * V["am_fenrir"], "rubberband=pitch=0.76:formant=shifted"),
    "meek": (V["am_michael"], "rubberband=pitch=1.26:formant=preserved"),
}
segs = json.load(open(os.path.join(HERE, "script-segments.json")))
SR = 48000; FPS = 30

def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 480] if len(idx) else a

def fx(a, sr, af):
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, "i.wav"), os.path.join(d, "o.wav")
        sf.write(i, a.astype(np.float32), sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"{af},aresample={SR}", o], check=True)
        return sf.read(o)[0]

def growl(a):
    # amplitude roughness at ~32 Hz + soft saturation = a throaty bear
    t = np.arange(len(a)) / SR
    a = a * (1 + 0.18 * np.sin(2 * np.pi * 30 * t))
    return np.tanh(a * 1.6) / np.tanh(1.6)

pieces = [np.zeros(int(0.3 * SR))]; t = 0.3; timing = []
for b, beat in enumerate(segs):
    for s, seg in enumerate(beat):
        who = seg.get("voice", "narrator")
        style, af = VOICES[who]
        a, sr = k.create(seg["text"], voice=style, speed=seg.get("speed", 1.0), lang="en-us")
        a = fx(a, sr, af)
        if who == "bear": a = growl(a / np.max(np.abs(a)) * 0.8)
        a = trim(a)
        timing.append({"beat": b, "seg": s, "voice": who, "text": seg["text"], "fx": seg.get("fx"),
                       "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
        pieces.append(a / np.max(np.abs(a))); t += len(a) / SR
        gap = seg.get("gap", 0.12 if s < len(beat) - 1 else 0.55)
        pieces.append(np.zeros(int(gap * SR))); t += gap
pieces.append(np.zeros(int(1.8 * SR))); t += 1.8
v = np.concatenate(pieces)
# per-segment loudness match (RMS), then normalise
for x in timing:
    a, e = int(x["start"] * SR), int(x["end"] * SR)
    r = np.sqrt(np.mean(v[a:e] ** 2)) + 1e-9
    v[a:e] *= 0.16 / r * (1.15 if x["voice"] == "bear" else 1.0)
v = v / np.max(np.abs(v)) * 0.8
sf.write(out_wav, v.astype(np.float32), SR)
hop = SR // FPS; n = int(np.ceil(t * FPS))
rms = np.array([np.sqrt(np.mean(v[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(v) else 0 for i in range(n)])
env = np.clip(rms / np.percentile(rms[rms > 0.01], 90), 0, 1.2)
json.dump({"fps": FPS, "duration": round(t, 3), "segments": timing, "envelope": [round(float(x), 3) for x in env]}, open(out_json, "w"))
print(round(t, 2), len(timing))
