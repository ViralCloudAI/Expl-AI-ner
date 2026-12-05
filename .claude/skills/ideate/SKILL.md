---
name: ideate
description: Generate and score short-video ideas and angles for a product, topic or brand series, escaping the obvious first ideas, then pick the top 3. Writes projects/<slug>/ideas.md. Use when the user wants content ideas, angles, a series plan, "what should we make next", or a fresh take on a product, and as stage 2 of the studio pipeline.
---

# Ideate

The first ten ideas anyone has are the same ten ideas. Our job is to get past them fast, then pick the one that has a hook, a visual and a payoff.

## Inputs

`projects/<slug>/brief.md`, the brand file, `library/formats/`, recent winners in `library/swipe/` (if any), and the list of past videos in `docs/catalogue.md` so we do not repeat a format or style back to back.

## Process

1. **Name the defaults (2 min).** Write the 5 ideas anyone would write first ("5 tips for X", "X explained", "how to use X"). Label them DEFAULTS. They are allowed back only if nothing beats them.
2. **Extract the function.** What must the viewer feel or learn by the end? One sentence. Ideas are ways to deliver that, not topics.
3. **Diverge with collisions.** Generate 15-30 angles, at least 2 from each lens:
   - **Format swap:** put the topic in a format from `library/formats/` it does not belong in (level-up ladder, 5 steps + twist, true-story documentary, nature doc, courtroom, product recall notice, infomercial, sports commentary, cooking show, heist).
   - **Character swap:** who explains it? The product itself, a skeptic, a grandmother, the product's competitor, an animal, a historical figure (as a type, not a real person's likeness).
   - **Scale swap:** absurdly small or large stakes, time-lapse of 10 years, one second in slow motion.
   - **Inversion:** how to fail at it; the worst possible use; the anti-tutorial.
   - **Specific moment:** one real situation the audience has lived ("third time burning toast this week").
   - **Collision:** two unrelated things (a dachshund and a horse; Napoleon and a ditch).
   - Stuck? Pull random constraints from `skills-library/creative/brainstorming/data/constraints.json` (`python3 -c "import json,random;d=json.load(open('skills-library/creative/brainstorming/data/constraints.json'));print({k:random.choice(v) for k,v in d.items() if isinstance(v,list)})"`).
4. **Score each idea 1-5** on the five axes below. Drop anything with a 1.
5. **Pick the top 3** and write a hook line and the first frame for each. If you cannot write a hook for it, the idea is weak: drop it (Vyral's rule).

| Axis | 5 means |
|---|---|
| Hook | A first line and first frame that stop the scroll on their own |
| Payoff | A twist, reveal or useful result at the end that pays the hook off |
| Visual | The idea is funnier or clearer *shown* than told; the code pipeline can draw it |
| Shareability | Someone sends it to a friend ("this is you") or saves it (useful) |
| Cost | Fits the CPU pipeline in one session: no GPU, no footage we do not own |

Add **Fit** (brand tone, audience) as a pass/fail, not a score.

## Write `projects/<slug>/ideas.md`

```markdown
# Ideas: <slug>
Function: <one sentence>

## Defaults (named so we can avoid them)
1. ...

## Angles
| # | Angle | Lens | Hook | Payoff | Visual | Share | Cost | Total |
|---|---|---|---|---|---|---|---|---|

## Top 3
### 1. <angle>
Hook line: "..." · First frame: ... · Why it wins: ...

## Pick
<chosen angle> because ... (or: waiting on the user)
```

Then run the chosen idea through `unslop` thinking: an idea that only works with hype words is slop. Hand off to `hooks`.

## Series planning

For "plan the next N videos" or a content calendar: build 3-4 content pillars from the brand (see `skills-library/content/viral-short-form-ideas/references/pillars.md`), then run this process per pillar and output a table of N ideas with pillar, format, style and hook. Rotate formats and visual styles so no two consecutive posts look alike.

## Deeper references (read on demand)

- `skills-library/creative/brainstorming/SKILL.md` (MIT): escape-velocity and seed-expansion protocols.
- `skills-library/content/viral-short-form-ideas/` (MIT): idea frameworks, evaluation, mining, evergreen vs trend, repurposing, anti-patterns.
