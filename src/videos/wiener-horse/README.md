# How to crossbreed a dachshund with a horse (45 s, 9:16 parody)

Storybook pastel style, no talking avatar: the animation carries it. Frank the dachs-horse is drawn in code
(`characters.tsx`) from the reference image (chestnut, white blaze, white socks, red mane) with knobs for age
(foal to adult), body length (he grows only sideways), walk / wobble / belly-flop / run cycles, blinks and
expressions. Chapters: The Science, A Tiny Miracle (stork delivery), First Steps, Growing Up, The Big Race.
A camera zooms on his face and legs and pans along his 12-foot body.

```bash
python3 src/videos/wiener-horse/make-voice.py <kokoro models dir>      # British narrator (bm_george/bm_fable) -> narration.wav, timing.json
python3 src/videos/wiener-horse/align-words.py <sense-voice model dir> # word times for the captions
python3 src/videos/wiener-horse/prep-paper.py                          # paper-grain overlay tiles
python3 src/videos/wiener-horse/make-audio.py                          # ukulele / glockenspiel / music box + cartoon SFX -> mix.wav, cues.json
npm run render:wiener-horse -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium   # one frame at a time
python3 scripts/glitch-check.py out/wiener-horse/wiener-horse-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/wiener-horse/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/wiener-horse/wiener-horse-raw.mp4 public/videos/wiener-horse/mix.wav out/wiener-horse/wiener-horse.mp4 /tmp/cues.json
```

The ukulele is a Karplus-Strong string done with one IIR filter per note (scipy `lfilter`), so it stays fast.
