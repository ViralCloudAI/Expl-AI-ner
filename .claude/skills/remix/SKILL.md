---
name: remix
description: Reverse-engineer an existing short video (with rea-video) and turn it into a remix plan that keeps its structure, rhythm and format but changes the topic, characters, script, jokes and look, then feeds brief, hooks and script. Writes projects/<slug>/remix.md. Use when the user shares a reference video and says "make one like this", "remake", "recreate with changes", "do our version", "same format but about X", or wants a video re-done with edits.
---

# Remix

A remix borrows the **skeleton** of a video that worked (beat timing, format, pacing, hook shape, the kind of turn) and builds new flesh on it (our topic, our characters, our script and jokes, our visual style, our sound). The golf bunker reel is a remix of a "level-up ladder" profile reel: same split-screen and ladder, new topic, new graphics, new presenter.

## 1. Get the reference

- An MP4 the user uploaded, or one in project files (`/mnt/project-files/...`). Copy it to `inbox/` (git-ignored).
- A link only: until the `fetch-reference` skill (yt-dlp) is available in this environment, ask the user to upload the file. Instagram, YouTube and TikTok are blocked in this sandbox today.

## 2. Break it down (rea-video)

```bash
python3 -m venv .venv && .venv/bin/pip install -e "vendor/rea-video[ocr]"     # once per session
.venv/bin/rea-video --help
```

Then follow `.claude/skills/rea-video/SKILL.md` (it is written in Chinese; reply to the user in English). It produces a breakdown folder with `VIDEO.md`, `report.md`, `video/` (content, timeline, rhythm, sound, shots, transcript, remake) and shot frames. Expect ~4 minutes per minute of video on CPU. Example output: `/mnt/project-files/rea-video/reel-breakdown/`.

For a fast look instead (2 minutes, no install): `bash scripts/swipe-grab.sh` from the `scout` skill.

Ignore rea-video's suggestions to use paid generators (capsule-cinema, ChatCut, MiniMax): our pipeline is code-only on CPU. Use its measurements (beats, cut times, BPM, SFX times, text timing, layout) and rebuild in Remotion.

## 3. Write `projects/<slug>/remix.md`

```markdown
# Remix: <slug>
Reference: <file or url> · Creator: <@handle> · Breakdown: <path to rea-video output>

## Skeleton (keep)
| Beat | Time | Job | What the original does | Our version |
|---|---|---|---|---|
Pacing: shot length 2.4 s, cut on beat at 152 BPM · Layout: split screen, graphics top 55 %
Hook shape: <archetype> · Turn: <what kind of twist>

## Change (ours)
- Topic / product: ...
- Characters: ... (our character image, our voices)
- Script and jokes: new, written by `script` and `comedy`
- Visual style: <library/styles/ preset or new>, colours, type
- Music and SFX: synthesized, same tempo/feel class only

## Add (the edit the user asked for, or our upgrade)
- ...

## Transformation test
| Layer | Original | Ours | Changed? |
|---|---|---|---|
| Script lines | | | must be yes |
| Characters / people | | | must be yes |
| Footage / images | | | must be yes |
| Music / voice | | | must be yes |
| Visual look (palette, type, drawings) | | | yes, or clearly generic |
| Structure / pacing / format | | | may stay (not protectable) |
```

## 4. Rules (rights)

- Keep: structure, timing, format, the type of hook and turn. These are not owned.
- Never reuse: their footage, frames, audio, music, voice, script lines, character designs, logos, or a distinctive look that identifies the creator.
- Never clone a real person's voice or likeness. Characters come from the user's own images or are drawn in code.
- If the user asks for a near-copy ("exactly like this, same words"), say what would need to change and offer the closest transformative version.
- Credit the inspiration in our notes (`remix.md`), not in the published caption, unless the user wants to.

## 5. Hand off

`brief` (fill gaps from the reference: length, aspect, mode), then `hooks` with the reference's hook shape as one required archetype, then `script` using the skeleton table as the beat sheet, then `comedy` and `unslop` as usual. In `produce`, take cut times, BPM and SFX times from the breakdown so the rhythm matches.

### Edit mode: "recreate this with changes"

When the user wants one of **our own** videos redone with edits (new voice, new joke, new length, new brand), skip rea-video: the source is in `src/videos/<slug>/`. Copy the folder to a new slug, change `script-segments.json`, re-run voice, alignment, audio and render, and log what changed in `projects/<new-slug>/remix.md`.
