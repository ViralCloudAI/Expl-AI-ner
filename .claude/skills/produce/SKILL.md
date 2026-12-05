---
name: produce
description: Build a finished short video from an approved script on CPU in this cloud sandbox: Kokoro voice, word timing, character cut-out and jaw rig, Remotion scenes, synthesized music and SFX, render, glitch check and finish.sh delivery checks. Use after the script passes un-slop, or when the user asks to render, re-voice, re-mix, re-render or fix a video in src/videos/.
---

# Produce

Everything runs in code, on CPU, with free tools: no GPU, no paid APIs, no Blender. The five reels in `src/videos/` are the working reference; copy the closest one rather than starting blank.

## 0. Preconditions

- `projects/<slug>/script.md` approved and `python3 scripts/slop-check.py src/videos/<slug>/script-segments.json --seconds <len>` exits 0.
- Every asset passes the rights rule: ours, generated, licensed, or the user's own upload. No cloned real voices.
- Pick the closest existing video as a template from `library/styles/` and copy its folder: `cp -r src/videos/<template> src/videos/<slug>` (then rename the composition, `public/videos/<slug>/` paths and the `render:<slug>` npm script).

## 1. Setup (once per session)

```bash
npm ci
pip install kokoro-onnx soundfile scipy "rembg[cpu]" pymatting pillow sherpa-onnx numpy
# Kokoro models (GitHub releases, Hugging Face is blocked here):
#   github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 -> kokoro-v1.0.onnx, voices-v1.0.bin
# SenseVoice for word timing: sherpa-onnx GitHub releases, asr-models, sense-voice int8 -> model.int8.onnx, tokens.txt
```

Keep models outside the repo (e.g. `/tmp/models/`). Generated media under `public/videos/*/` (PNG, WAV) is git-ignored: the repo is the recipe, the MP4 goes to project files.

## 2. Build order

| Step | Command (pattern from `src/videos/napoleon/README.md`) | Output |
|---|---|---|
| Character | `python3 src/videos/<slug>/prep-character.py <image>` (rembg `u2net_human_seg`) | cut-out PNGs in `public/videos/<slug>/` |
| Voice | `python3 src/videos/<slug>/make-voice.py <kokoro dir>` | `narration.wav`, `timing.json` |
| Word timing | `python3 src/videos/<slug>/align-words.py <sense-voice dir>` | `words` in `timing.json` for kinetic captions |
| Score + SFX | `python3 src/videos/<slug>/make-audio.py` | `mix.wav`, `cues.json` |
| Stills QA | `node scripts/stills.mjs <Comp> /tmp/stills 0 90 600 1300` | half-size JPGs to look at |
| Render | `npm run render:<slug> -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium` | `out/<slug>/<slug>-raw.mp4` |
| Glitch check | `python3 scripts/glitch-check.py out/<slug>/<slug>-raw.mp4` | must say 0 glitch frames |
| Finish | `npm run finish -- out/<slug>/<slug>-raw.mp4 public/videos/<slug>/mix.wav out/<slug>/<slug>.mp4 /tmp/cues.json` | -14 LUFS, Reels/Shorts/TikTok checks, A/V sync |
| Deliver | copy the MP4 to `/mnt/project-files/<slug>/` | |

## 3. Character treatments

- **Talking head with jaw rig** (`src/shared/TalkingHead.tsx`): jaw moves from the voice loudness per frame, blinks, sways. Each face needs its own rig constants (mouth width, mask, eye positions): measure them on the cut-out. Examples: `AZAT_RIG`, `ALPHA_RIG`, `FARMER_RIG`.
- **Sticker cut-out** (breakup): the avatar at ~25 % of the frame with a white border.
- **Puppet** (napoleon horse): split the photo into clipped layers and animate parts.
- **Drawn in code** (dachs-horse Frank): no photo; a parametric SVG character.

## 4. Voice

Kokoro voices, blends and pitch tricks that worked are in `library/voices.md`. Blend style vectors (e.g. `0.65 * am_fenrir + 0.35 * am_michael`), pitch with ffmpeg `rubberband` (`formant=preserved` for the same person, `formant=shifted` for a creature). Kokoro has no Balkan or Middle Eastern accents; say so instead of faking one.

## 5. Hard-won rules (do not relearn these)

- **Render with `--concurrency=1`** when scenes use heavy SVG filters (feTurbulence line boil, chained drop shadows). At 4, swangle returned ~160 corrupted tiled frames. Run `glitch-check.py` on every raw render.
- **All animation from `useCurrentFrame()`**, never CSS transitions (see `skills-library/remotion/remotion-markup`).
- **Mix:** duck music ~60 % under the voice plus an extra 0.7-4 kHz dip while words play; low-pass slam booms; duck SFX under words. Check every line is still intelligible on the final mix (SenseVoice on `mix.wav`).
- **Transient SFX** (stamps, clicks, noise bursts) overshoot true peak after AAC: a gentle 30 ms limiter + 15 kHz low-pass on the SFX bus.
- **Twist SFX go in a scripted pause**, not on top of the twist line.
- **Captions:** 9:16 safe zone, clear of the top ~12 % and bottom ~20 % (UI), highlight only the key word.
- One lossy encode only: render muted, mux once in `finish.sh`.

## 6. Craft references (read on demand)

`studio-skills` is the index: Remotion (`skills-library/remotion/`), ffmpeg editing and checks, caption animation, soundtrack synthesis and A/V sync, particles, shaders, Three.js.

## 7. Hand off

Update `projects/<slug>/status.md` with the render command, the checks' output and the MP4 path, then run `review`.
