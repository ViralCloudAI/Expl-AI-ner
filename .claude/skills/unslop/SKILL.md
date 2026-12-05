---
name: unslop
description: Strip generic AI phrasing, cliches and stock visuals from video scripts, hooks, captions, on-screen text and video ideas, then lint with scripts/slop-check.py. Use on every script before making the voice, on every caption before publishing, and whenever text "sounds like AI", is bland, salesy or generic, or the user says un-slop, de-slop, humanize or make it sound human.
---

# Un-slop

Slop is the default choice: the line that fits any product, any audience, any video. Viewers smell it in one second and scroll. Our job is the opposite: every line could only belong to this video.

This skill runs in two passes: **rewrite** (judgement), then **lint** (`scripts/slop-check.py`, a hard gate). The lint catches words; only the rewrite catches generic thinking.

## When it runs

- `script` and `hooks` call it before handing off. `produce` refuses to make the voice until the lint exits 0.
- `review` runs the lint again on the final script, `caption.md` and every on-screen text string.
- Any time the user pastes text and asks to make it less AI, less generic or punchier.

## Pass 1: rewrite

Read the text once as a bored viewer on a phone. Then fix, in this order:

1. **Generic claim -> specific fact.** "Makes cooking easier" -> "Peels a garlic clove in 4 seconds." If you do not have the fact, ask for it or pull it from the brief. Never invent numbers, quotes, reviews or stats.
2. **Run-up -> the point.** Cut every opener that announces a point ("Here's the thing", "Let's dive in", "Ever wondered"). The first word is already the hook.
3. **Staged contrast -> the claim.** "It's not just a blender, it's a lifestyle" -> say what it is. Keep a "not X but Y" only when real people believe X.
4. **Triads -> two or four.** Three adjectives in a row is the loudest AI rhythm. Pick the strongest one or two.
5. **Pull-quote closers -> image or joke.** "And that changes everything" ends nothing. End on a picture, a number, a callback or the CTA.
6. **Hype -> evidence.** game-changer, revolutionary, seamless, unlock, elevate, next level: delete and show the thing working.
7. **Narrator distance -> "you" in the room.** "Many people struggle with..." -> "You've burned this toast three times."
8. **Rhythm.** Mix 2-word and 12-word lines. Spoken lines stay under ~22 words: one breath, one caption.
9. **Punctuation for TTS.** No em dashes in spoken text. Pause = full stop, comma or "...". Spell names the way they should sound ("Ah-rahm") and keep the real spelling for captions.

### Spoken-video slop (beyond prose rules)

| Slop | Instead |
|---|---|
| "In today's fast-paced world" / "In a world where" | Open on the problem happening on screen |
| "Ever wondered why...?" | State the surprising answer as the first line |
| "Here are 5 tips to..." with no stakes | "Five steps. Zero feelings." (stakes or attitude) |
| "Say goodbye to X and hello to Y" | Show X failing, then Y working, no narration needed |
| "Don't forget to like and subscribe" | The brand CTA from `brands/<brand>.md`, in the brand's voice |
| "Trust me" / "Honestly" / "No cap" | Cut. Proof beats sincerity |
| Upbeat ukulele + stock "people laughing at salad" b-roll | A visual that only this script could use |
| Every caption word bounces and glows | Highlight only the word that carries the joke or number |
| Ending on "And that's it!" | End on the twist, the callback or the CTA card |

### Visual and idea slop

- Ideas: "Top 5 tips for X", "X explained", "Day in the life" without a twist. Send it back to `ideate` with a constraint.
- Visuals: glowing brains, handshake, rocket for "launch", lightbulb for "idea", gradient blobs, AI-smooth faces. Choose an object or action from the product itself.
- Captions: emoji every line, hashtags in the hook, ALL CAPS sentences. One emphasis per line at most.

## Pass 2: lint (hard gate)

```bash
python3 scripts/slop-check.py src/videos/<slug>/script-segments.json --seconds 45
python3 scripts/slop-check.py projects/<slug>/hooks.md projects/<slug>/caption.md
python3 scripts/slop-check.py <file> --rules brands/<brand>.rules.json   # brand bans, if the brand has one
```

- Exit 1 = at least one `error`. Rewrite those lines; do not just delete the flagged word.
- `warn` items need a decision: fix, or keep on purpose.
- Rules live in `.claude/skills/unslop/rules.json` (regex, level, hint). Add a rule when the same slop slips through twice.

### Deliberate cliches (parody)

Parody often quotes slop on purpose: "And the reason will shock you." is the joke in the Napoleon reel. Mark it so the lint lets it through and the reviewer knows it was a choice:

- `script-segments.json`: add `"slop_ok": ["will shock you"]` to that segment.
- Markdown: `<!-- slop-ok: will shock you | game-changer -->` anywhere in the file.
- CLI: `--allow "will shock you"`.

Write one line in the script notes saying why the cliche is the joke. An unexplained `slop_ok` fails review.

## Deeper references (read on demand)

- `skills-library/writing/stop-slop/` (MIT): short rules plus `references/phrases.md`, `structures.md`, `examples.md`.
- `skills-library/writing/humanizer/SKILL.md` (MIT): 26 patterns from Wikipedia's "Signs of AI writing", strongest first, with before/after examples. Read it for long-form copy (descriptions, landing text, client briefs).

## Output

Return the rewritten text, then the lint result (`slop-check: 0 error(s), N warning(s)`) and one line per kept warning saying why it stays.
