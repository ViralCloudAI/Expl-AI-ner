"""Word start times for the kinetic captions: SenseVoice (sherpa-onnx, CPU) token timestamps per segment.

  python3 align-words.py <sense-voice model dir>     # adds "words" to every segment in timing.json
Falls back to spreading words by length when the recogniser hears a different number of words.
"""
import json, os, re, sys, numpy as np, soundfile as sf, sherpa_onnx
HERE = os.path.dirname(os.path.abspath(__file__))
d = sys.argv[1].rstrip("/") + "/"
r = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=d + "model.int8.onnx", tokens=d + "tokens.txt", language="en", use_itn=False)
T = json.load(open(os.path.join(HERE, "timing.json")))
a, sr = sf.read(os.path.join(HERE, "../../../public/videos/prompt-and-pray/narration.wav"))
a16 = a[::3] if sr == 48000 else a
for s in T["segments"]:
    words = s["text"].split()
    x = a16[int(s["start"] * 16000): int(s["end"] * 16000) + 800]
    st = r.create_stream(); st.accept_waveform(16000, x.astype(np.float32)); r.decode_stream(st)
    starts = []
    for tok, ts in zip(st.result.tokens, st.result.timestamps):
        if not re.search(r"[A-Za-z0-9']", tok): continue
        if tok.startswith(" ") or not starts: starts.append(ts)
    dur = s["end"] - s["start"]
    parts = [len([q for q in re.split(r"-", w) if q]) for w in words]  # "game-changer" is heard as two words
    if len(starts) == sum(parts) and sum(parts) != len(words):
        idx = np.concatenate([[0], np.cumsum(parts)[:-1]]).astype(int); starts = [starts[i] for i in idx]
    if len(starts) != len(words):
        w = np.array([len(x) + 2 for x in words], float); starts = list(np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum() * dur * 0.92)
        print("fallback:", s["text"])
    s["words"] = [{"w": w, "t": round(s["start"] + max(0, t - 0.04), 3)} for w, t in zip(words, starts)]
json.dump(T, open(os.path.join(HERE, "timing.json"), "w"))
