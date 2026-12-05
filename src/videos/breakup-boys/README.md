# How to get over a breakup: Boys edition (45 s, 9:16 parody)

Comic-book pop style: per-step colour backdrops with a rotating sunburst and halftone dots, ink outlines with line boil on twos, hard shadows, rubber stamps, a "healing" meter that crashes to ERROR. The character is a sticker cut-out in the bottom-right corner (about a quarter of the frame), using the shared code rig in `src/shared/TalkingHead.tsx`. Comic caption box bottom-left.

```bash
python3 src/videos/breakup-boys/make-voice.py <kokoro models dir>   # Kokoro am_michael, script in script-segments.json
cp public/videos/golf-bunker/{presenter,avatar}.png public/videos/breakup-boys/   # or run golf-bunker/prep-character.py
python3 src/videos/breakup-boys/make-audio.py                       # numpy, scipy, soundfile
npm run render:breakup-boys -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium   # one frame at a time, see below
python3 scripts/glitch-check.py out/breakup-boys/breakup-boys-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/breakup-boys/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/breakup-boys/breakup-boys-raw.mp4 public/videos/breakup-boys/mix.wav out/breakup-boys/breakup-boys.mp4 /tmp/cues.json
```

The sync check flags one STARTLE at the "YOU'RE NOT." record scratch (~40.6 s): a deliberate stinger.

Render with `--concurrency=1`. With 4 frames in parallel, Chromium on software GL (swangle) returned corrupted, tiled screenshots for about 160 of 1363 frames under the heavy SVG filters (line boil, sticker outline). `scripts/glitch-check.py` finds such frames.
