---
name: studio
description: Front door of the Expl(AI)ner studio. Runs the whole short-video pipeline (brief, ideas or inspiration or remix, hooks, script, comedy, un-slop, produce, review, publish) and keeps projects/<slug>/status.md. Use when the user asks to make, plan or continue a video, explainer, reel, short, parody or ad ("make a video about X", "remix this reel", "next video", "where are we on X").
---

# Studio: the pipeline conductor

One request in, one finished MP4 out, with every decision written down. Each stage is a separate skill that writes one file into `projects/<slug>/`, so any stage can be redone without redoing the rest.

## Start

1. Pick the road:
   - **New idea** ("make a video about X", product link, topic) -> `brief` -> `ideate`.
   - **Remix** (a reference MP4 or link, "make one like this") -> `brief` -> `remix`.
   - **Inspiration first** ("what's working in X", "find hooks") -> `scout`, then come back.
   - **Continue** ("where are we", "do the next step") -> read `projects/<slug>/status.md` and resume.
2. Create the folder: `bash scripts/new-project.sh <slug> [brand]`. Slug = short kebab-case topic (`dachs-horse`).
3. Load the brand file named in the brief (`brands/<brand>.md`, default `make-believe-media`). Its CTA, tone, naming rules and bans apply to every stage.

## The pipeline

| # | Stage | Skill | Writes | Gate before moving on |
|---|---|---|---|---|
| 1 | Brief | `brief` | `brief.md` | One-line promise, audience, length, CTA, character and voice set |
| 2a | Ideas | `ideate` | `ideas.md` | One idea picked (by the user, or Claude's pick with the reason) |
| 2b | Inspiration | `scout` | `library/swipe/*.md` | Each entry names the pattern to reuse |
| 2c | Remix | `remix` | `remix.md` | Transformation test passes |
| 3 | Hooks | `hooks` | `hooks.md` | Top hook: spoken line under 2 s, works muted |
| 4 | Script | `script` | `script.md`, `script-segments.json` | Beat sheet fits the length; every beat has a job |
| 5 | Comedy | `comedy` | `jokes.md` | Only for comedy/parody briefs: every beat has a laugh or a reveal |
| 6 | Un-slop | `unslop` | lint output in `status.md` | `slop-check.py` exits 0 |
| 7 | Produce | `produce` | `src/videos/<slug>/`, `out/<slug>/` | `glitch-check.py` clean, finish.sh checks pass |
| 8 | Review | `review` | `review.md`, `caption.md` | No red items on the scorecard |
| 9 | Publish | `publish` (planned) | Postiz draft | The user schedules it |

## How to run it

- **Momentum over interviews.** Ask only what the brief cannot default (see `brief`). If the user is away, pick, write the reason in `status.md`, and keep going. Stages 1-6 are cheap: run them in one go and show the user the hook and script before the slow render.
- **Show the decision points, not the work.** Good moments to show the user: the top 3 ideas, the top 3 hooks, the final script. Everything else goes in the files.
- **One file per stage.** Never let a later stage overwrite an earlier file; add a `v2` section instead so the reasoning survives.
- **Update `status.md` after each stage**: stage, date, decision, next step, open questions. It is how a later session picks the work up.
- **Rights gate.** Before produce: every asset is ours, generated, licensed or the user's own upload; no real person's voice is cloned; remixes pass the test in `remix`.

## Craft and production references

- Writing: `hooks`, `script`, `comedy`, `unslop` (this folder) and `skills-library/content/`, `skills-library/creative/`, `skills-library/writing/`.
- Building: `produce`, and the on-demand craft index `studio-skills` (Remotion, ffmpeg, captions, soundtrack).
- Reverse engineering: `rea-video` (breakdown of any reference video), wrapped by `remix`.
- Formats and styles that already worked: `library/formats/`, `library/styles/`, `library/voices.md`.

## Defaults (when the brief says nothing)

9:16, 45 s, Make._Believe._Media brand and CTA, Kokoro voice, captions burned in, code-only CPU pipeline (no GPU, no paid APIs), a different visual style from the last reel in `library/styles/`.
