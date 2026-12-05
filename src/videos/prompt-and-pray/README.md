# Prompt and pray (45 s, 9:16 studio promo)

Most AI video is a slot machine; ours has a build step. Act 1 is a cheap neon casino: the "SLOP-O-MATIC" types a prompt,
pulls the lever and lands three hands with six fingers (counted on screen), then stamps it POSTED. In the scripted 0.6 s
pause the screen powers off like a CRT and comes back as a dark blueprint control room. Act 2 shows the hybrid (AI for the
voice and cut-out, code for everything else), six instruction files locking before RENDER, and five checkpoints on a rail:
slop filter (terminal, BUILD FAILED), word timing (this line's real waveform and timestamps), jaw rig (golf reel presenter
with a loudness meter from that clip's audio), auto-duck (live duck readout and the real mix code) and glitch check
(film strips of our reels, 1,350 frames, PASS). Then our five reels play side by side and merge into one pipeline.

Style: "slot machine vs spec sheet" (`casino.tsx`, `blueprint.tsx`). Fonts: Bungee, Archivo Black, JetBrains Mono.

```bash
bash src/videos/prompt-and-pray/prep-footage.sh /mnt/project-files                 # clips + stills of our five reels, golf mouth envelope
python3 src/videos/prompt-and-pray/make-voice.py <kokoro models dir>                # narration.wav, timing.json
python3 src/videos/prompt-and-pray/align-words.py <sense-voice model dir>           # word times (handles hyphenated words)
python3 src/videos/prompt-and-pray/make-audio.py                                    # casino jingle, 120 bpm pulse, UI SFX -> mix.wav, cues.json
npm run render:prompt-and-pray -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium   # ~2.5 min
python3 scripts/glitch-check.py out/prompt-and-pray/prompt-and-pray-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/prompt-and-pray/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/prompt-and-pray/prompt-and-pray-raw.mp4 public/videos/prompt-and-pray/mix.wav out/prompt-and-pray/prompt-and-pray.mp4 /tmp/cues.json
```

Notes
- The POSTED stamp lands on "anyway" (not "Post"), and the BUILD FAILED buzz sits in the pause after "fails": on the word, they
  masked it. Act 1's square-wave jingle gets a wider speech carve (0.3-5 kHz) than act 2.
- SenseVoice needs ~0.1 s of context before a segment for a fair intelligibility check on a busy mix; without it, the first
  consonant of a line is often lost to the cut ("Pll the lever").
