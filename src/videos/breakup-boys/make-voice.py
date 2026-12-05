"""Narration with Kokoro TTS (CPU, Apache-2.0) from script-segments.json; writes narration.wav and timing.json.

  pip install kokoro-onnx soundfile
  # model files: github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 (kokoro-v1.0.onnx, voices-v1.0.bin)
  python3 make-voice.py <models dir>
"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
models = sys.argv[1]
out_wav = os.path.join(HERE, "../../../public/videos/breakup-boys/narration.wav")
out_json = os.path.join(HERE, "timing.json")
k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
segs = json.load(open(os.path.join(HERE, "script-segments.json")))
SR = 48000; FPS = 30
def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0]-240): idx[-1]+480] if len(idx) else a
pieces = []; t = 0.35; timing = []
pieces.append(np.zeros(int(t*SR)))
for b, beat in enumerate(segs):
    for s, text in enumerate(beat):
        a, sr = k.create(text, voice="am_michael", speed=1.18, lang="en-us")
        a = trim(a.astype(np.float64))
        a = np.interp(np.arange(0, len(a), sr/SR), np.arange(len(a)), a)  # 24k -> 48k
        timing.append({"beat": b, "seg": s, "text": text, "start": round(t, 3), "end": round(t+len(a)/SR, 3)})
        pieces.append(a); t += len(a)/SR
        gap = 0.1 if s < len(beat)-1 else 0.32
        if text.endswith("..."): gap = 0.28
        if text.startswith("Congratulations"): gap = 0.75  # deadpan beat before "You're not."
        pieces.append(np.zeros(int(gap*SR))); t += gap
pieces.append(np.zeros(int(0.8*SR))); t += 0.8
v = np.concatenate(pieces); v = v / np.max(np.abs(v)) * 0.8
sf.write(out_wav, v.astype(np.float32), SR)
# mouth envelope per frame
hop = SR // FPS; n = len(v)//hop
rms = np.array([np.sqrt(np.mean(v[i*hop:(i+1)*hop]**2)) for i in range(n)])
env = np.clip(rms / np.percentile(rms[rms > 0.01], 90), 0, 1.2)
json.dump({"fps": FPS, "duration": round(t, 3), "segments": timing, "envelope": [round(float(x), 3) for x in env]}, open(out_json, "w"))
print(round(t, 2), len(timing))
