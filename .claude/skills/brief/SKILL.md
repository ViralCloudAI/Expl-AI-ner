---
name: brief
description: Turn a video request (product link, product photos, topic, character image, reference reel, client notes) into projects/<slug>/brief.md with the promise, audience, platform, length, brand, character, voice, style and CTA. Use at the start of every new video, explainer, ad or parody, or when the user changes what a video is for.
---

# Brief

A brief is one page that every later stage reads. If a stage has to guess something the user would care about, the brief was too thin.

## Inputs to inspect first

- **Product or service:** read the product page, photos, manual or notes the user gave. List features as *what it does for the viewer*, with numbers (time saved, size, price) only where the source states them. Note the one feature that is surprising or visual.
- **Character image:** open it. Note who it is (name the user gave), framing (head-and-shoulders, full body, illustration), and whether it suits the shared jaw rig (`src/shared/TalkingHead.tsx`: front-facing face, mouth visible) or a puppet / sticker treatment instead.
- **Reference video:** do not analyse it here. Note it and hand it to `remix`.
- **Brand file:** `brands/<brand>.md` (default `make-believe-media`). Copy its CTA and any rules that matter for this video.

## Ask only for what you cannot default

Ask at most 3 questions, in one message, and only if the answer changes the video. Everything else takes the default and is marked `(default)` in the brief.

| Field | Default |
|---|---|
| Platform and aspect | Instagram Reels, 9:16 1080x1920 (also fine for TikTok and Shorts) |
| Length | 45 s |
| Mode | Explainer for products; parody for Make._Believe._Media topics |
| Voice | Kokoro blend from `library/voices.md` that fits the character; no cloning of real people |
| Visual style | One not used in the last two reels (`library/styles/`) |
| Music | Synthesized in code (`make-audio.py` pattern) |
| CTA | The brand's |

## Write `projects/<slug>/brief.md`

```markdown
# <working title>
Slug: <slug> · Brand: <brand> · Mode: explainer | parody | story | ad · Platform: reels 9:16 · Length: 45 s

## Promise (one line)
What the viewer gets or feels by second 45. "You'll know how to get out of a greenside bunker."

## Audience
Who, what they already know, what they are tired of seeing.

## Product facts (sourced)
- Fact, with source (page, photo, user). No invented numbers.
- The surprising or visual feature: ...

## Character and voice
Image: <path>. Treatment: talking head (jaw rig) | sticker cut-out | puppet | none. Voice: <blend> because ...

## Style
Visual style and why it fits. Reference reels, if any.

## CTA
Exact words and on-screen handle.

## Constraints
Brand bans, naming rules, legal notes (claims we may not make, real people or brands involved).

## Open questions
- ...
```

Then update `projects/<slug>/status.md` and hand off to `ideate` (new idea) or `remix` (reference video).

## Commercial clients

For client work, add `## Deliverables` (lengths, aspect ratios, versions, captions file, raw cut-out, deadline) and `## Approvals` (who signs off on script and on final). Product claims must come from the client's material; flag anything that sounds like a medical, financial or legal claim.
