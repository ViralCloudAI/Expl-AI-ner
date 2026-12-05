---
name: studio-skills
description: Index of the on-demand production skills library in skills-library/ (Remotion best practices, captions, FFmpeg editing/loudness/export checks, shaders and Three.js, particles, kinetic text, short-form retention and hooks, code-made music with A/V sync check, Whisper alignment, Use whenever planning, building, editing, rendering or QA-ing any video, animation, audio, captions or visual style in this repo, then read only the specific skill files needed.
---

# Studio skills (on demand)

This is the craft index for building. The writing pipeline (brief, ideas, hooks, script, comedy, un-slop, review) is run by the `studio` skill; see `docs/skills.md`.

The full library lives in `skills-library/`. It is **not auto-loaded**, so it costs no context until you read a file from it. When a task matches a row below, **read that `SKILL.md` first** (and only the extra reference files it points to), then work.

## Which skill for which job

| Job | Read |
|---|---|
| Building or restructuring any Remotion composition (timing, sequencing, transitions, 3D, audio, fonts, effects) | `skills-library/remotion/remotion-markup/SKILL.md` (+ its topic `.md` files); router: `remotion-best-practices` |
| Rendering, stills, OpenTimelineIO export | `skills-library/remotion/remotion-render/SKILL.md` |
| Studio preview / editable timelines / reusable elements | `remotion-studio`, `remotion-interactivity`, `remotion-elements` |
| Captions: transcribe, import SRT, display/animate | `skills-library/remotion/remotion-captions/SKILL.md` |
| Media decoding, mediabunny | `skills-library/remotion/remotion-multimedia/SKILL.md` |
| Remotion docs search, upgrades, licensing | `remotion-docs`, `remotion-upgrade`, `remotion-license` |
| Trim/join/resize/loudness/platform export checks, probing media | `skills-library/ffmpeg/ffmpeg-skill/SKILL.md` |
| Hooks, retention arc, pattern interrupts, loops, safe zones (Shorts/Reels/TikTok) | `skills-library/iart/short-form-video/SKILL.md` |
| Animated word-by-word / karaoke captions | `skills-library/iart/caption-animation/SKILL.md` |
| Countdowns, lower thirds | `skills-library/iart/countdown-video`, `lower-thirds` |
| Zero-asset code-drawn animation | `skills-library/iart/javascript-animation/SKILL.md` |
| Music/SFX synthesized in code, beat-locked cuts, **A/V sync check** | `skills-library/iart/soundtrack/SKILL.md` |
| GLSL fragment shaders (fractals, gradients, transitions, post) | `skills-library/iart/shader-glsl/SKILL.md` |
| Three.js scenes, GLTF, camera | `skills-library/iart/threejs-animation/SKILL.md` |
| Particles (confetti, sparks, smoke, snow) | `skills-library/iart/particle-system/SKILL.md` |
| Word-accurate caption timing from audio (Whisper) | `skills-library/ours/whisper-align/SKILL.md` |
| Hooks, scripts, ideas, captions/CTAs, Reels strategy (writing craft) | `skills-library/content/` (used by the `hooks`, `script`, `ideate`, `review` skills) |
| AI-writing patterns to remove | `skills-library/writing/stop-slop`, `writing/humanizer` (used by `unslop`) |
| Joke diagnosis, brainstorming | `skills-library/creative/joke-engineering`, `creative/brainstorming` (used by `comedy`, `ideate`) |

## Rules (always)

1. **Style precedence:** the video's own design (its scene code and plan) overrides visual advice in a vendored skill. Skills teach craft; they do not choose the look.
2. **Load lean:** read only the files the task needs. Do not read the whole library.
3. **Timing in frames:** drive every animation from `useCurrentFrame()`; never CSS animation/transition (see remotion-markup).
4. **Third-party code:** skills are pinned and logged in `skills-library/SOURCES.md`. Review a script before running it for the first time; prefer `--dry-run` where offered.
5. **Rights:** only use footage, music and voices we own or are licensed to use. Never clone a real person's voice. No downloading other people's videos for reuse.
6. **Sandbox:** this cloud container has no GPU and blocks Hugging Face. GitHub release downloads work (Kokoro TTS, rembg models). Render with `--gl=swangle --browser-executable=/opt/pw-browsers/chromium`.
