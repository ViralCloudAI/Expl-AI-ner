---
name: script
description: Write a short-video script (explainer, tutorial, parody, story, ad) as a timed beat sheet plus narration, on-screen text, visuals and SFX cues, and export it as script-segments.json for the Kokoro voice step. Writes projects/<slug>/script.md and src/videos/<slug>/script-segments.json. Use when the user asks for a script, voiceover, narration, rewrite or tighter pacing, and as stage 4 of the studio pipeline.
---

# Script

A short-video script is a timing document, not an essay. Every beat has one job, lands in a known number of seconds, and tells the animator what to draw.

## Inputs

`brief.md`, the picked idea in `ideas.md` (or `remix.md`), the picked hook in `hooks.md`, the format in `library/formats/`, the brand file.

## Word budget

The five finished 45 s reels hold **110-143 spoken words** (2.4-3.2 words per second of video, 3.2-3.9 while speaking). Budget:

| Length | Words | Beats |
|---|---|---|
| 15 s | 35-45 | 3 |
| 30 s | 75-95 | 4-5 |
| 45 s | 110-135 | 6-7 |
| 60 s | 145-175 | 7-9 |

Leave 2-3 s at the end for the CTA card and 0.3 s of silence at the start. Comedy needs pauses: a 0.4-0.6 s `gap` before a punchline costs ~1.5 words.

## Process

1. **Pick the format** from `library/formats/` (level-up ladder, 5 steps + twist, true-story documentary, storybook, problem-demo-result, myth vs fact). Copy its beat skeleton.
2. **Beat sheet first.** One row per beat: time window, job (hook / setup / escalate / turn / payoff / CTA), the one thing the viewer learns or laughs at, and the visual. Use "but" and "therefore" between beats, never "and then".
3. **Write the narration** beat by beat. Short lines. One idea per line. Read each line aloud in your head at speed: if you stumble, the TTS will too.
4. **On-screen text**: 3-7 words per card, adds or compresses what is said, never the full sentence (captions already carry the words).
5. **Pattern interrupt every 3-5 s**: a new visual, camera move, SFX or text card. Mark them in the visual column.
6. **Payoff and loop.** The last beat pays off the hook. If the format allows, make the last frame cut cleanly back to the first (re-watch loop).
7. **Comedy or parody brief?** Run `comedy` now on the draft.
8. **Run `unslop`**, then the lint with the word budget:
   `python3 scripts/slop-check.py src/videos/<slug>/script-segments.json --seconds 45`

## Write `projects/<slug>/script.md`

```markdown
# Script: <slug> (v1)
Format: 5 steps + twist · Length: 45 s · Words: 121 · Voice: narrator = <blend>; bear = <blend>

| Beat | Time | Job | Narration | On-screen text | Visual | SFX / music |
|---|---|---|---|---|---|---|
| 0 | 0-4 s | Hook | "How to become an alpha male..." | 5 STEPS. 0 FEELINGS. | Slam title on black | Boom, phonk drops |
| 1 | 4-10 s | Step 1 | ... | ... | ... | ... |

## Notes
- Pronunciation: "Ah-rahm" (captions show "Aram").
- Deliberate cliches (slop_ok) and why: ...
```

## Export `src/videos/<slug>/script-segments.json`

This is the contract with `make-voice.py` (see `src/videos/napoleon/make-voice.py`): a list of beats, each a list of segments. One segment = one TTS clip = one caption group.

```json
[
  [
    {"text": "This farmer from Armenia said no to one million dollars...", "speed": 1.0, "gap": 0.2},
    {"text": "for this horse.", "speed": 0.95, "gap": 0.3},
    {"text": "And the reason will shock you.", "slop_ok": ["will shock you"]}
  ],
  [
    {"text": "No.", "voice": "farmer", "speed": 0.9, "gap": 0.3}
  ]
]
```

| Field | Meaning | Default |
|---|---|---|
| `text` | Spoken words, spelled for the TTS. No em dashes. `...` = a short trailing pause | required |
| `speed` | Kokoro speed multiplier for this line (x the script's `PACE`) | 1.0 |
| `gap` | Silence after the line, seconds. Use 0.3-0.6 before a punchline | 0.12 inside a beat, 0.55 at its end |
| `voice` | Key into `VOICES` in `make-voice.py` | `narrator` |
| `fx` | Named effect the voice step applies (e.g. `megaphone`) | none |
| `slop_ok` | Phrases the un-slop lint should allow here (deliberate cliches) | none |

`timing.json` (written by `make-voice.py`) then gives each segment's start and end, which the Remotion scenes and the SFX cues read. Changing the script means re-running voice, word alignment and audio.

## Explainer specifics (products)

- Show the product working within the first 5 s. Features become **moments of use**, not lists.
- Pick 3 features at most for 45 s. One per beat, each with a visual proof.
- "How to use it" = numbered steps on screen, one verb each.
- Claims only from the brief's sourced facts. No "best", "#1", health or money claims unless the client's material states them.

## Deeper references

- `skills-library/content/viral-short-form/` (MIT): formats, retention, script template, honest metrics.
- `skills-library/iart/short-form-video/SKILL.md`: retention arc, pattern interrupts, loops, safe zones.
