# Pipeline: file contracts

Each stage reads the files before it and writes one file. A later session can resume from `projects/<slug>/status.md` alone.

| Stage | Skill | Input | Output | Gate |
|---|---|---|---|---|
| 0 | `studio` | request | `projects/<slug>/status.md` (`scripts/new-project.sh`) | slug and brand chosen |
| 1 | `brief` | product material, character image, brand file | `brief.md` | promise, audience, length, CTA, character, voice |
| 2a | `ideate` | brief, `library/formats/`, `library/swipe/`, `docs/catalogue.md` | `ideas.md` | one idea picked, reason written |
| 2b | `scout` | uploaded or linked reference videos | `library/swipe/<date>-<name>.md`, `INDEX.md` row | pattern to reuse named |
| 2c | `remix` | reference video + rea-video breakdown | `remix.md` | transformation test passes |
| 3 | `hooks` | brief, idea or remix | `hooks.md` | top hook < 2 s spoken, works muted |
| 4 | `script` | brief, hook, format | `script.md`, `src/videos/<slug>/script-segments.json` | word budget |
| 5 | `comedy` | script draft | `jokes.md`, updated script | laugh or reveal every 3-5 s (comedy briefs only) |
| 6 | `unslop` | script, hooks, caption | lint result in `status.md` | `slop-check.py` exit 0 |
| 7 | `produce` | approved script, character image | `public/videos/<slug>/` media, `out/<slug>/<slug>.mp4` | glitch-check 0, finish.sh passes |
| 8 | `review` | script, MP4 | `review.md`, `caption.md` | no red items |
| 9 | `publish` (planned) | MP4, `caption.md` | Postiz draft | the user schedules |

## `script-segments.json`

A list of beats; each beat a list of segments. One segment = one TTS clip = one caption group.

```json
[[{"text": "Line one.", "speed": 1.0, "gap": 0.3, "voice": "narrator", "fx": null, "slop_ok": []}]]
```

Only `text` is required. Older reels (golf-bunker, breakup-boys) use plain strings per segment; both shapes are accepted by `slop-check.py`. Details: `.claude/skills/script/SKILL.md`.

## `timing.json` (written by `make-voice.py`)

`{"fps": 30, "duration": 45.0, "segments": [{"beat", "seg", "voice", "text", "fx", "start", "end", "words": [{"w", "t"}]}]}`. Remotion scenes and `make-audio.py` cue SFX from it; `align-words.py` adds `words`.

## Plug-in points

- **Sourcing (planned, other thread):** a `fetch-reference` skill (yt-dlp) will place `inbox/<id>/video.mp4` and `info.json` (metadata, top comments). `scout` and `remix` read from `inbox/`. Needs a cloud environment that allows YouTube, Instagram and TikTok domains.
- **Publishing (planned, other thread):** a `publish` skill will read `out/<slug>/<slug>.mp4` and `projects/<slug>/caption.md` and create a Postiz draft. Drafts only.
- **Paid providers (later):** TTS or avatar APIs would replace the voice or character step behind the same files (`narration.wav`, `timing.json`, cut-out PNGs).
