# Prompt and pray: how our explainers are made
Slug: prompt-and-pray · Brand: make-believe-media · Mode: explainer (about the studio itself) · Platform: reels 9:16 · Length: 45 s

## Promise (one line)
By second 45 you know why most AI video looks the same, and five concrete controls we use instead, each one you can steal.

## Audience
Short-form editors and people learning to make AI content. They have seen a lot of one-prompt AI video (six fingers, melted text, sparkle captions) and are tired of it. They know what a timeline, captions and a mix are; they do not know you can drive all of it from code.

## Product facts (sourced: this repo, PR 2 and PR 3)
- Hybrid: AI makes the voice (Kokoro TTS) and the character cut-out (rembg). Code (Remotion, Python, ffmpeg) controls everything else. `CLAUDE.md`
- Everything is written down before the render: brief, hooks, script, `script-segments.json`, `timing.json`, `cues.json`. `docs/pipeline.md`
- Scripts pass an un-slop lint; an `error` (hype words such as "game-changer") fails the gate. `scripts/slop-check.py`, `.claude/skills/unslop/rules.json`
- Word-level caption timing from SenseVoice token timestamps. `align-words.py`
- The avatar's jaw opens with the loudness of the voice, per frame (30 fps). `src/shared/TalkingHead.tsx`, `make-voice.py` envelope
- Music and SFX synthesized in Python; music ducks 60 % under the voice (`music *= 1 - 0.6 * venv`) plus a 0.7-4 kHz dip. `make-audio.py`
- Every raw render goes through `scripts/glitch-check.py`; delivery at -14 LUFS by `scripts/finish.sh`.
- Five finished reels so far, each a different look: level-up split screen, comic pop, sigma-edit noir, storybook pastel, paper collage. `docs/catalogue.md`
- Surprising, visual feature: the lint failing the build on a hype word, and the music visibly ducking under each word.

## Character and voice
No avatar presenter (default for a studio promo). The avatars appear in the footage of our past reels. Voice: narrator 0.7 am_michael + 0.3 am_puck, PACE 1.12 (clear, quick, dry).

## Style
New: "Spec sheet vs slot machine". Act 1 is a cheap neon casino (the slop machine). At the turn it is redlined into a dark blueprint control room: graphite, cyan grid, safety orange, monospace labels, technical callouts with leader lines, lock stamps, terminal output, real waveforms from timing.json. Footage of our five reels plays inside monitor frames.

## CTA
Spoken: "Follow Make Believe Media, and watch us build the next one." On screen: Follow @Make._Believe._Media.

## Constraints
No invented stats or claims about other tools. "AI slop" is about a way of working, never about a named creator or product. Only our own footage.

## Open questions
- None blocking. Picked defaults while mk is away.
<!-- slop-ok: game-changer -->
