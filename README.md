# Expl(AI)ner

A Claude Code studio that turns a product, a topic or a reference reel into a finished short video: script, hooks, jokes, TTS voice, a talking avatar cut from a character image with code lip sync, motion graphics, music and SFX, and platform-ready delivery. Everything runs on CPU in Claude Code on the web with free, open-source tools.

## How to use it

Open the repo in Claude Code and ask:

- "Make a 45 s explainer for <product link>, using this character image."
- "Make a parody reel about <topic> for Make._Believe._Media."
- "Remix this reel (uploaded) with our characters, about <topic>."
- "Give me 20 video ideas for <brand>." / "Write hooks for this script." / "Un-slop this caption."
- "Study these 5 reels and tell me which hooks we should steal the pattern of."

The `studio` skill runs the pipeline: **brief -> ideas / scout / remix -> hooks -> script -> comedy -> un-slop -> produce -> review**. See `CLAUDE.md` for rules and commands, `docs/skills.md` for every skill, `docs/pipeline.md` for the file contracts and `docs/catalogue.md` for finished videos.

## What is inside

- 11 studio skills in `.claude/skills/` plus `rea-video` (reverse-engineering) and `studio-skills` (craft index).
- A hard un-slop gate: `scripts/slop-check.py` blocks generic AI phrasing before any audio is made.
- Libraries of proven formats, visual styles, voices and studied references in `library/`.
- Brand profiles in `brands/` for each channel or client.
- Five finished reels in `src/videos/` as working examples.

Vendored third-party skills and their licences: `skills-library/SOURCES.md`, `vendor/SOURCES.md`.
