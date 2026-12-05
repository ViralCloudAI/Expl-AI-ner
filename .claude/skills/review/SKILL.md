---
name: review
description: Score a short video before it ships, at script stage and on the final MP4: hook in the first 2 s, pacing, joke density, slop lint, captions and safe zones, audio intelligibility and loudness, glitch frames, brand and rights checks. Writes projects/<slug>/review.md and caption.md. Use before delivering or publishing any video, when the user asks "is this good", "review", "QA" or "what would make it better", and as stage 8 of the studio pipeline.
---

# Review

A reel ships when nothing on the scorecard is red. Review is honest: name the weakest beat even when the user loved the last video. Each item is green (good), amber (ship, note it) or red (fix first).

## A. Script review (before voice, cheap)

| Check | Green when |
|---|---|
| Hook | Spoken line under 2 s, first frame and text work muted, archetype named in `hooks.md` |
| Promise and payoff | The last beat pays off the hook; no bait-and-switch |
| Beat jobs | Every beat in `script.md` has one job; none repeats another's |
| Length | `slop-check.py --seconds` budget OK |
| Slop | `slop-check.py` 0 errors; each `slop_ok` has a reason in the notes |
| Comedy (if comedic) | Laugh or reveal every 3-5 s; the twist is planted early; punchline is the last word |
| Facts | Product claims trace to `brief.md` sources; no invented stats, reviews or quotes |
| Brand | CTA and naming rules from `brands/<brand>.md` |
| Rights | Characters, voices, music ours or licensed; remix passes its transformation test |

## B. Video review (after finish.sh)

Look, do not assume. Render stills at the hook, every beat change and the last frame (`node scripts/stills.mjs <Comp> /tmp/review 0 45 90 ...`) and open them. Also `bash scripts/swipe-grab.sh out/<slug>/<slug>.mp4 /tmp/review-grab` for the hook sheet and cut rhythm.

| Check | Green when | Tool |
|---|---|---|
| First frame | Strongest visual already on screen at frame 0, no fade-in from black | stills |
| Hook text | Readable on a phone in under 1 s | `hook.jpg` |
| Safe zones | Captions and key subject clear of top ~12 %, bottom ~20 %, right rail | stills |
| Pattern interrupts | A visual change at least every 3-5 s | `cuts.txt`, stills |
| Glitches | `glitch-check.py` reports 0 | raw render |
| Loudness / platform | `finish.sh` all checks pass, -14 LUFS | finish output |
| A/V sync | sync check passes, or each flagged cue is a deliberate stinger | finish output |
| Intelligibility | Every line understood on the final mix (SenseVoice on `mix.wav`, compare to script) | align-words pattern |
| Lip sync | Jaw opens on speech, rests in pauses; no talking during music-only gaps | stills around a pause |
| Captions | Words match the audio; brand names spelled right; one highlight per line | stills |
| CTA | On screen for at least 2 s, handle spelled exactly | last frames |
| Loop | Last frame cuts cleanly to the first (if the format loops) | first vs last still |

## C. Write `projects/<slug>/review.md`

```markdown
# Review: <slug> (script | video) · <date>
Verdict: ship | fix first

| Area | Status | Note |
|---|---|---|
| Hook | green | ... |

## Weakest moment
<time> ... and the one change that would help most.

## Fix list (red first)
- [ ] ...
```

## D. Write `projects/<slug>/caption.md` (for publishing)

Caption (first line is a second hook, under 125 characters before "more"), 3-5 specific hashtags, a pinned comment that invites replies, and alt text. Run it through `unslop` and `python3 scripts/slop-check.py projects/<slug>/caption.md`. Craft: `skills-library/content/viral-captions-and-ctas/` (MIT).

This file is what the planned `publish` skill (Postiz drafts) will read. Never post: publishing is the user's call.

## E. After it is posted (when the user shares stats)

Log views, average watch time, shares, saves and follows with the date in `projects/<slug>/status.md` and a one-line lesson in `library/swipe/INDEX.md` under "Our reels". Interpretation guide: `skills-library/content/viral-instagram-reels/references/insights.md` and `diagnose-flop.md`.
