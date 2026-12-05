# Expl(AI)ner studio

A Claude Code studio for fast, professional short videos: product explainers with a talking avatar, parody reels, story reels, and remixes of formats that already work. Everything is built in code and runs on CPU in Claude Code on the web: Kokoro TTS, rembg cut-outs, a code jaw rig for lip sync, Remotion graphics, music and SFX synthesized in Python, ffmpeg delivery checks.

## Start here

- To make, plan or continue a video, use the **`studio`** skill. It runs the pipeline and keeps `projects/<slug>/status.md`.
- Skill index: `docs/skills.md`. File contracts between stages: `docs/pipeline.md`. Past videos: `docs/catalogue.md`.

## Pipeline

```
brief -> ideate | scout | remix -> hooks -> script -> comedy -> unslop (lint gate) -> produce -> review -> publish (planned)
```

| Stage | Skill | Writes |
|---|---|---|
| Brief | `brief` | `projects/<slug>/brief.md` |
| Ideas | `ideate` | `projects/<slug>/ideas.md` |
| Inspiration | `scout` | `library/swipe/*.md` |
| Reverse-engineer and remix | `remix` (wraps `rea-video`) | `projects/<slug>/remix.md` |
| Hooks | `hooks` | `projects/<slug>/hooks.md` |
| Script | `script` | `projects/<slug>/script.md`, `src/videos/<slug>/script-segments.json` |
| Comedy pass | `comedy` | `projects/<slug>/jokes.md` |
| Un-slop | `unslop` | lint must exit 0 |
| Build | `produce` (+ `studio-skills` craft index) | `src/videos/<slug>/`, `out/<slug>/` |
| QA and caption | `review` | `projects/<slug>/review.md`, `caption.md` |

## Commands

```bash
bash scripts/new-project.sh <slug> [brand]                          # start a project folder
python3 scripts/slop-check.py <script-segments.json|file.md> --seconds 45   # un-slop gate (exit 1 on errors)
bash scripts/swipe-grab.sh <video.mp4> <out-dir>                    # hook sheet, structure strip, cut rhythm
npm run render:<slug> -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium
python3 scripts/glitch-check.py out/<slug>/<slug>-raw.mp4           # every raw render
npm run finish -- <raw.mp4> <mix.wav> <out.mp4> [cues.json]         # -14 LUFS, platform checks, A/V sync
node scripts/stills.mjs <Composition> <out-dir> <frame> ...         # QA stills
npm run typecheck
```

## Hard rules

1. **No slop.** Every script, hook and caption passes `unslop` and `scripts/slop-check.py` before voice or publishing. Deliberate cliches need `slop_ok` plus a reason.
2. **Rights.** Use only assets we made, generated, licensed, or the user uploaded as their own. Never clone a real person's voice or likeness. Remixes keep structure and pacing, never another creator's footage, audio, lines, characters or look. Reference videos stay in git-ignored `inbox/`.
3. **No invented facts.** Product claims come from the brief's sources. No made-up stats, reviews, quotes or metrics.
4. **Code only, CPU only.** No GPU, RunPod, Blender or paid APIs unless the user changes this. Hugging Face, Instagram, YouTube and TikTok are blocked in this sandbox; GitHub releases, PyPI and npm work.
5. **Render safely.** `--concurrency=1` with heavy SVG filters, `glitch-check.py` on every raw render, one lossy encode (render muted, mux in `finish.sh`).
6. **Mix for words.** Duck music ~60 % plus a 0.7-4 kHz dip under speech; 30 ms limiter + 15 kHz low-pass on transient SFX; twist SFX in a scripted pause.
7. **Brand rules** come from `brands/<brand>.md` (default `make-believe-media`). Example: "dachshund", never "wiener dog".
8. **Never publish.** We prepare captions and drafts; the user posts or schedules.
9. **Generated media is not committed** (`public/videos/*/*.png|wav`, `out/`). Finished MP4s go to the project files folder.

## Layout

```
.claude/skills/       studio, brief, ideate, scout, remix, hooks, script, comedy, unslop, produce, review,
                      studio-skills (craft index), rea-video (reverse engineering)
brands/               one file per brand or client (+ _template.md)
library/formats/      beat skeletons with measured timings
library/styles/       visual styles built so far, with source pointers
library/voices.md     Kokoro voice blends and pitch recipes
library/swipe/        reference videos studied (scout), INDEX.md, reports/
projects/<slug>/      brief, ideas, hooks, script, jokes, review, caption, status per video
src/videos/<slug>/    Remotion code, voice/audio/prep scripts per video; src/shared/ shared parts
scripts/              finish.sh, glitch-check.py, stills.mjs, slop-check.py, swipe-grab.sh, new-project.sh
skills-library/       vendored craft and writing skills, on demand (SOURCES.md has licences and commits)
vendor/               rea-video CLI (Apache-2.0)
```

## Working style

- Momentum over interviews: default what the brief does not say, write the decision down, keep going.
- Show the user decision points (top ideas, top hooks, final script, final MP4), not intermediate files.
- Each new reel should look different from the last and be a step up in craft.
