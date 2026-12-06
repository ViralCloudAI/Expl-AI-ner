# Same Model. Different Pipeline. (2:00, 9:16 studio intro)

One character, ten styles, zero identity drift: why a conditioned ComfyUI pipeline beats a one-click template for brand work.
Azat (the golf/breakup presenter) narrates as a jaw-rigged cut-out; in the money shot he keeps talking while a scan line
re-renders him into ten styles, and the eye/mouth crosshairs never move. No music: voice, room tone and SFX.

Style: "Infinite canvas" (dark node-editor canvas, typed sockets, bezier wires). Fonts: Unbounded, Inter, IBM Plex Mono.

| File | What |
|---|---|
| `open.tsx` | Hook (wall of identical outputs, SLOP stamp) and the generic template-app mock with drifting generations |
| `graph.tsx` | Recreated ComfyUI-style node graph with a flying camera (face ref, LoRA, ControlNet, fixed seed, rewire, save) |
| `styles.tsx` | Ten-style reveal (labels, crosshairs, grid with laser lines) and the variable/constant fan |
| `finale.tsx` | Hybrid exploded layers, five-reel proof + kinetic idea, comment CTA and guide card |
| `canvas.tsx` | Canvas, Node, Wire, Cursor, Stamp, Chip, Lock |
| `prep-character.py` | rembg cut-out at the golf crop (AZAT_RIG fits), the ten styles, three template drifts |

```bash
python3 src/videos/same-model/prep-character.py <azat.png>            # mk's Azat upload (736x1344)
bash src/videos/same-model/prep-footage.sh /mnt/project-files            # five reel clips + paddock photo
python3 src/videos/same-model/make-voice.py <kokoro models dir>          # narration.wav, timing.json (pads to 120 s)
python3 src/videos/same-model/align-words.py <sense-voice model dir>     # word times
python3 src/videos/same-model/make-audio.py                              # SFX -> mix.wav, cues.json
npm run render:same-model -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium --concurrency=4
python3 scripts/glitch-check.py out/same-model/same-model-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/same-model/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/same-model/same-model-raw.mp4 public/videos/same-model/mix.wav out/same-model/same-model.mp4 /tmp/cues.json
```

Notes
- The ten styles are image processing in code (no generative model). For the real ComfyUI proof, drop ten renders from a
  conditioned workflow into `public/videos/same-model/style-01..10.png` at the same 1440x1152 crop; the rig and grid reuse them.
- Script segments can carry `"say"` (what Kokoro reads) separate from `"text"` (the caption): "Comfy U.I.", "Laura", "Control net".
- "A Laura holds the look" was heard as "Lauraura" by SenseVoice; "A style Laura" reads cleanly.
