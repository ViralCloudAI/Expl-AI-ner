---
name: hooks
description: Write, score and pick the opening 1-3 seconds of a short video as a triple (spoken line, on-screen text, first frame), across several hook archetypes. Writes projects/<slug>/hooks.md. Use when the user wants hooks, a stronger opening, a scroll-stopper, or a critique of an opening line, and as stage 3 of the studio pipeline.
---

# Hooks

The hook is the gate: Reels, TikTok and Shorts decide in about 1.5-3 s whether to keep showing a video. A hook has three layers that must agree: what they **see** (first frame), what they **read** (on-screen text, 3-7 words), what they **hear** (spoken line). A great line on a flat first frame is half a hook.

## Process

1. Read `brief.md` and the chosen idea in `ideas.md`.
2. Pick 3+ archetypes that fit (below). Never write all hooks in one archetype.
3. Write **10 hooks**, each as a triple, labelled by archetype.
4. Check each against the checklist. Rewrite or drop failures.
5. Rank, and recommend the top 3 with one line each on why.
6. Run `python3 scripts/slop-check.py projects/<slug>/hooks.md`.

## Archetypes we use (with examples from our reels)

| Archetype | Shape | Example |
|---|---|---|
| Stakes + attitude | Promise, then a deadpan qualifier | "How to become an alpha male, and mog everybody. Five steps. Zero feelings." |
| Absurd question | A serious question about a ridiculous premise | "Scientists asked one simple question. What if a horse... but shorter?" |
| Big number refusal | A number that should not be turned down | "This farmer said no to one million dollars... for this horse." |
| Callout | Names the viewer's exact situation | "Just got dumped?" |
| Mistake you're making | Names a common error the viewer recognises | "If you play a greenside bunker like a chip..." |
| Level-up ladder | Ranks the viewer, then promises the next rung | "That's thirty-handicap bunker play." |
| Contrarian | Inverts what everyone says | "Your $300 coffee setup is why it tastes worse." |
| Investigator | We tested it so you don't have to | "I tested every cold brew maker under $50. One works." |
| Visual first | The image is the hook; the line just labels it | A horse's head on a 12-foot sausage body. "Meet Frank." |
| Cold open | Start mid-action at the funniest moment, then rewind | "...and that's when the bear took the crown. Let's go back." |

The full menu (Kallaway, Hormozi, MrBeast and others) is in `skills-library/content/viral-hooks/references/hook-archetypes.md`.

## Checklist (every hook)

- [ ] Specific noun or number in the first 5 words.
- [ ] Spoken line takes under 2 s (about 6 words at our pace); the full hook resolves by second 3.
- [ ] Works muted: first frame + on-screen text alone make someone stop.
- [ ] Opens a loop the video closes: the payoff exists in the script.
- [ ] No throat-clearing, no "Hey guys", no logo sting, no "In this video".
- [ ] Not bait-and-switch: the video delivers what the hook promises (or the twist is the joke and it is fair).
- [ ] On-screen text is not the spoken line repeated word for word: it adds or compresses.
- [ ] Brand naming rules respected (e.g. "dachshund", never "wiener dog").

## Write `projects/<slug>/hooks.md`

```markdown
# Hooks: <slug>
| # | Archetype | Spoken (<= 2 s) | On-screen text | First frame | Notes |
|---|---|---|---|---|---|

## Top 3
1. #4 because ...

## Pick
#4. (the script opens with it)
```

## Critique mode

When the user brings a draft opening: name the weak layer (seen / read / heard), name the anti-pattern (`skills-library/content/viral-hooks/references/hook-anti-patterns.md`), then give the fixed version plus two alternates in different archetypes.

## Rules

- Never promise virality. Hooks raise the odds; they are tested, not guessed. When a brand posts often, suggest A/B testing two hooks with Instagram Trial Reels (`skills-library/content/viral-instagram-reels/references/trial-reels.md`).
- Never invent a stat, a review or a creator's quote to make a hook land.

## Deeper references

`skills-library/content/viral-hooks/` (MIT, adapted): archetypes, the three-layer hook, tactics, anti-patterns, per-platform pacing, plus batch and checklist templates in `assets/`.
