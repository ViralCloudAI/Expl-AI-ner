# How to become an alpha male and mog everybody (45 s, 9:16 parody)

"Sigma edit" noir: near-black, bone white and blood red, film grain, slam titles, impact frames and screen shakes,
pictogram people and bears, an AURA counter and step progress HUD, kinetic word-by-word captions. The new avatar
(close-up portrait) is a black-and-white cut-out at the bottom with a red rim light; the camera pushes into a
full-face close-up for "mog everybody" (red eye glints), "speak only in nods" and the gold coronation. Twist: a
record scratch freezes him, the bear knocks him out of frame, takes the crown and gives the CTA; he comes back
small and in colour for "yes sir."

```bash
python3 src/videos/alpha-male/prep-character.py <portrait.jpg>        # rembg cut-out, faded edges, grain tiles
python3 src/videos/alpha-male/make-voice.py <kokoro models dir>      # narrator / bear / meek voices -> narration.wav, timing.json
python3 src/videos/alpha-male/align-words.py <sense-voice model dir> # word times for the captions (sherpa-onnx)
python3 src/videos/alpha-male/make-audio.py                          # phonk score + SFX -> mix.wav, cues.json
npm run render:alpha-male -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium   # one frame at a time
python3 scripts/glitch-check.py out/alpha-male/alpha-male-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/alpha-male/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/alpha-male/alpha-male-raw.mp4 public/videos/alpha-male/mix.wav out/alpha-male/alpha-male.mp4 /tmp/cues.json
```

Voices (Kokoro, CPU): narrator = am_fenrir/am_michael blend pitched down 1.5 semitones; bear = am_onyx/am_fenrir
pitched down with shifted formants plus a growl; meek = am_michael pitched up 4 semitones. `node scripts/stills.mjs
AlphaMale /tmp/out 100 500 ...` renders QA stills from one bundle.

Mix notes: the phonk bed (cowbell riff, distorted 808, claps, hat rolls) is ducked under the voice, with an extra dip
in the 0.7-4 kHz band while he talks; slam booms are low-passed so they do not mask words.
