# Skill index

Two kinds of skills live in this repo:

- **Studio skills** in `.claude/skills/`: loaded automatically by Claude Code when a task matches their description. They run the pipeline.
- **Library skills** in `skills-library/`: vendored craft references, never auto-loaded. A studio skill names the exact file to read when it needs one, so they cost no context until used.

## Studio skills (`.claude/skills/`)

| Skill | Fires when | Reads | Writes |
|---|---|---|---|
| `studio` | "make a video about X", "remix this", "next video", "where are we" | `projects/<slug>/status.md`, brand | `status.md`; calls the others |
| `brief` | Start of any video; the purpose changes | product page/photos, character image, brand | `brief.md` |
| `ideate` | Content ideas, angles, series plans | brief, `library/formats/`, `library/swipe/`, `docs/catalogue.md` | `ideas.md` |
| `scout` | Inspiration, viral hooks, trend research, swipe file | uploaded videos, links, notes | `library/swipe/*.md`, `reports/` |
| `remix` | "make one like this", recreate with changes | reference video, rea-video breakdown | `remix.md` |
| `hooks` | Hooks, openings, scroll-stoppers, hook critique | brief, ideas | `hooks.md` |
| `script` | Scripts, voiceover, narration, pacing | brief, idea or remix, hook, format | `script.md`, `script-segments.json` |
| `comedy` | Parody, satire, "make it funnier", punch-up | script draft, brand | `jokes.md`, updated script |
| `unslop` | Every script and caption; "sounds like AI" | any text | rewritten text, lint result |
| `produce` | Render, re-voice, re-mix, fix a video | approved script | `src/videos/<slug>/`, `out/<slug>/` |
| `review` | Before delivery or publishing; "is this good" | script, MP4, checks | `review.md`, `caption.md` |
| `studio-skills` | Any Remotion, ffmpeg, captions, soundtrack or visual-effects craft question | `skills-library/` | n/a (index) |
| `rea-video` | Reverse-engineer how a video was made (Chinese instructions, reply in English) | a video file | breakdown folder |

## Library skills (`skills-library/`, on demand)

| Folder | What | Used by | Licence |
|---|---|---|---|
| `content/viral-hooks/` | Hook archetypes, three-layer hook, tactics, anti-patterns, templates | `hooks` | MIT (Vyral) |
| `content/viral-short-form/` | Formats, retention, script template, honest metrics | `script` | MIT (Vyral) |
| `content/viral-short-form-ideas/` | Idea frameworks, pillars, mining, evaluation, repurposing | `ideate`, `scout` | MIT (Vyral) |
| `content/viral-captions-and-ctas/` | Captions, on-screen text, CTAs, hashtags, pinned comments | `review` | MIT (Vyral) |
| `content/viral-instagram-reels/` | Reels reach, Trial Reels, insights, diagnosing flops | `hooks`, `review` | MIT (Vyral) |
| `writing/stop-slop/` | Slop phrases and structures, short rules | `unslop` | MIT |
| `writing/humanizer/` | 26 AI-writing patterns (from Wikipedia's "Signs of AI writing") | `unslop` | MIT |
| `creative/joke-engineering/` | Joke diagnosis: nine properties, six failure states | `comedy` | MIT |
| `creative/brainstorming/` | Escaping convergent ideas; random constraints | `ideate` | MIT |
| `remotion/`, `ffmpeg/`, `iart/`, `ours/` | Production craft (see `.claude/skills/studio-skills/SKILL.md`) | `produce` | see `SOURCES.md` |

Licences, upstream commits and what was changed: `skills-library/SOURCES.md`.

## Adding a skill

1. Studio skill: `.claude/skills/<name>/SKILL.md` with a `description` that says what it does and when to use it. Keep it under ~200 lines; put long references in `references/`.
2. Vendored skill: copy only the skill folder into `skills-library/<group>/`, add its licence to `skills-library/LICENSES/`, log source, commit and changes in `SOURCES.md`, and point to it from the studio skill that uses it. Read every script before it runs.
3. Add a row to this file.
