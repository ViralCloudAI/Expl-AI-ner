---
name: ikigai-episode
description: Write one 60-second Ikigai short in the channel voice (wise, weathered, slightly sarcastic mystic; relatable scenario, irony, one practical tip) with hook, beat timings, visuals and loop line. Use for the daily Shorts. DRAFT: depends on docs/channel-bible.md; open items there (name, sign-off line) are not decided.
---

# ikigai-episode (DRAFT)

Read `docs/channel-bible.md` first (voice, editorial standard, traffic-light topics). GaryDavid (`.claude/skills/garydavid`) remains the 3-4 minute scriptwriter; this is the 60 s sibling.

## Output (save to `src/videos/<slug>/script.md`)
- Title (under 60 chars), topic pillar, **traffic-light colour**, sources (named, no invented facts).
- **~125-145 spoken words**, 60-65 s, written for the ear.
- Beat table (time, narration, visual, on-screen text):

| Time | Beat | Rule |
|---|---|---|
| 0:00-0:03 | Hook | Relatable question or ironic observation, spoken on frame 0 over a striking image. Ident plays UNDER it. |
| 0:03-0:15 | Scenario | Concrete, visual. "You know this moment." |
| 0:15-0:42 | Story | Ancient / historical / philosophical story that mirrors the scenario. New image every 2-4 s. |
| 0:42-0:52 | Irony | The beautiful reversal. |
| 0:52-1:02 | Tip + loop | One actionable tip, then a last line echoing the hook so it loops. |

- 3 alternative titles, thumbnail hook (2-4 words), 5 tags, word count.

## Rules
- Voice: Morgan-Freeman-meets-Alan-Watts feel, original wording. Never quote or imitate a real person's exact lines or voice.
- Sarcasm targets ideas, habits, institutions and our own self-deception, never groups of people or believers.
- Debated history: "historians disagree about...", name the debate. No conspiracy framing. No medical, legal or financial advice.
- Pair with `skills-library/iart/short-form-video` for retention and `skills-library/ours/whisper-align` for caption timing.
