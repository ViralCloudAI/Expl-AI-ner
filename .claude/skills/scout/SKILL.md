---
name: scout
description: Collect and study existing short videos for inspiration, viral hooks, formats and trends, and file each one in the swipe library (library/swipe/) with the reusable pattern named. Use when the user shares reels, TikToks, Shorts, links or screenshots for inspiration, asks "what's working in <niche>", wants viral hooks or trend research, or wants to build a swipe file. For a full shot-by-shot breakdown of one video use rea-video or remix instead.
---

# Scout

We study other videos to learn **patterns** (hook shapes, formats, pacing, turns), never to copy their footage, script lines, characters or look. Every swipe entry ends with the pattern we would reuse and the parts we must not.

## Where references come from

| Source | Status | How |
|---|---|---|
| MP4 the user uploads (chat or project files) | Works now | Copy into `inbox/` (git-ignored) and run `swipe-grab.sh` |
| Pasted link + the user's notes or screenshots | Works now | File the entry from what the user gave; mark metrics "not seen" |
| Pasted transcript or caption | Works now | Analyse the text directly |
| Download by link (yt-dlp) with metadata and top comments | **Planned** (needs the cloud environment to allow YouTube, Instagram and TikTok domains, see the publishing-and-sourcing thread) | The `fetch-reference` skill will drop the video and `info.json` into `inbox/<id>/`; this skill then reads them. Until then, ask the user to upload the MP4. |
| Trend dashboards, search | Web search works for articles about trends; social sites are blocked in this sandbox | Use for context only, cite the page |

Rights: we keep downloaded or uploaded references out of git (`inbox/` and `out/` are ignored) and never publish them or cut them into our videos.

## Process per reference (about 2 minutes)

1. `bash scripts/swipe-grab.sh inbox/<file>.mp4 inbox/<id>/` -> `hook.jpg` (first 3 s), `strip.jpg` (whole video), `cuts.txt` (shot length), `first10.wav`.
2. Look at `hook.jpg` and `strip.jpg`. Transcribe the hook: listen to `first10.wav` with SenseVoice (`src/videos/napoleon/align-words.py` shows the sherpa-onnx call) or read the burned-in captions from the frames.
3. Fill the template below in `library/swipe/<yyyy-mm-dd>-<short-name>.md` and add a row to `library/swipe/INDEX.md`.
4. Need the full anatomy (every shot, sound, editing layer)? Run `rea-video` on it (about 4 min per minute of video, CPU).

## Swipe entry template

```markdown
# <short name>
Source: <url or file> · Creator: <@handle or unknown> · Platform: reels | tiktok | shorts · Length: 38 s
Metrics: <views / likes / comments / shares, with the date seen> or "not seen" (never estimate)
Tags: <niche>, <format>, <comedy style>

## Hook (0-3 s)
Seen: ... · Read: "..." · Heard: "..." · Archetype: (see hooks skill)

## Structure
| Time | Beat | What happens |
|---|---|---|
Shot length: 2.1 s average (cuts.txt) · Captions: style · Music/SFX: ...

## Why it works (hypothesis)
- ...

## Pattern to reuse
One sentence we could apply to a different topic. "Three escalating offers, each refused with the same one-word line, then the reveal."

## Do not copy
Their lines, characters, footage, music, exact look, brand.
```

## Trend report mode

When the user asks what is working in a niche: gather 5-15 references (uploads, links, notes), file each, then write `library/swipe/reports/<yyyy-mm-dd>-<niche>.md` with: the 3-5 recurring hook shapes (with counts), formats, average length and shot length, comedy styles, what is saturated (avoid), and 5 idea seeds for `ideate`. State the sample size; patterns from 6 videos are hints, not data.

## Mining comments (when metadata is available)

Top comments show what viewers repeated, quoted or asked. Note: lines people quote (a hook that worked), questions (a follow-up video), "this is me / tag a friend" (share trigger). See `skills-library/content/viral-short-form-ideas/references/mining.md`.

## Hand-off

- A pattern worth using now -> `ideate` (as a seed) or `hooks` (as an archetype example).
- One video to rebuild with our own twist -> `remix`.
