# Golf bunker shot explainer (45 s, 9:16)

Split screen in the style of the reference reel: code-drawn graphics on top, the reference character as a talking head below, and a "level-up" pyramid (30 HCP to Tour pro, then Top 1%). Everything runs on CPU with free tools.

| Part | How |
|---|---|
| Voice | Kokoro TTS (`make-voice.py`), one clip per line so graphics sync to `timing.json` |
| Talking head | `prep-character.py` cuts the character out (rembg); `Presenter.tsx` moves the jaw from the voice loudness, blinks, sways and nods on each tier |
| Graphics | Remotion SVG: `scenes.tsx`, `Pyramid.tsx`, `parts.tsx` |
| Music and SFX | Synthesized in `make-audio.py`, ducked under the voice |
| Finish | `scripts/finish.sh`: -14 LUFS, one AAC mux, Reels/Shorts/TikTok checks, A/V sync check |

```bash
python3 src/videos/golf-bunker/make-voice.py <kokoro models dir>
python3 src/videos/golf-bunker/prep-character.py <character.png>
python3 src/videos/golf-bunker/make-audio.py
npm run render:golf-bunker -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium
python3 -c "import json;print(json.dumps(json.load(open('public/videos/golf-bunker/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/golf-bunker/golf-bunker-raw.mp4 public/videos/golf-bunker/mix.wav out/golf-bunker/golf-bunker.mp4 /tmp/cues.json
```

Generated media (voice, mix, character cutouts) is not committed: this repo is public. The follow card's name and handle are props (`Bunker Class`, `@bunkerclass` are placeholders).
