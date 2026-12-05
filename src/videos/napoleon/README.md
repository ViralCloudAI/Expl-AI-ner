# The farmer who said no to $1,000,000 (45 s, 9:16 comedy explainer)

A story about two characters instead of a talking avatar. Aram, a farmer living under Mount Ararat, and Napoleon,
"the shortest horse in the world". The story runs hook, the village, the tourists, the offers ($100k, $500k, $1M,
"No." x3), "why?", and then the twist: the wind blows the field away and shows that Napoleon is a normal horse standing in a
ditch. Aram has been digging ditches for seven years. The CTA card is "for more ~~TRUE~~ true-ish stories".

The look is paper collage. Both reference photos are cut out as stickers with a white border.
- Napoleon (`puppets.tsx` `HorsePuppet`) is the horse photo split into three clipped layers. The strip at y 785-815 crosses the
  cannon bones and is stretched by `k`, so his legs can grow 12x into the ditch at the twist. He wears a bicorne.
- Aram (`FarmerPuppet`) is the portrait on the shared `TalkingHead` jaw rig (`FARMER_RIG`, same landmarks as the
  alpha-male portrait). He has a paper flat cap, a plaid shirt, a raised open palm for each "No." and a shovel at the end.
- The village, Little and Big Ararat, hills, the fence and the soil cut-away are torn-paper SVG (`scenes.tsx`). The field cover (`FieldCover`) hides the
  hooves until the wind takes it. Tourists, the scientist and the buyers are paper dolls.
- Text is ransom-note letters, tape labels and marker. Each word of the captions is highlighted as it is spoken. The animation runs on twos with a slight jitter.

```bash
python3 src/videos/napoleon/prep-characters.py                        # rembg cut-outs -> horse.png, farmer.png, paper grain
python3 src/videos/napoleon/make-voice.py <kokoro models dir>         # narrator (am_michael/am_puck), Aram (am_onyx/am_fenrir, pitched down) -> narration.wav, timing.json
python3 src/videos/napoleon/align-words.py <sense-voice model dir>    # word times for the captions
python3 src/videos/napoleon/make-audio.py                             # duduk / zurna / tar / dhol score + paper SFX -> mix.wav, cues.json
npm run render:napoleon -- --gl=swangle --browser-executable=/opt/pw-browsers/chromium   # one frame at a time
python3 scripts/glitch-check.py out/napoleon/napoleon-raw.mp4
python3 -c "import json;print(json.dumps(json.load(open('public/videos/napoleon/cues.json'))['cues']))" > /tmp/cues.json
npm run finish -- out/napoleon/napoleon-raw.mp4 public/videos/napoleon/mix.wav out/napoleon/napoleon.mp4 /tmp/cues.json
```

Notes
- The script spells the name "Ah-rahm" so that Kokoro says it the Armenian way. The captions show "Aram".
- The twist happens in a 0.58 s pause before "and Napoleon stepped out of his ditch". The record scratch and the sting play in
  that gap, so they don't cover the line. If you change the script, keep that gap, and check the final mix with SenseVoice.
- The score is in D Phrygian dominant. The duduk and the zurna are additive reeds with a scoop, vibrato and a formant band. The tar
  is Karplus-Strong. The dhol is a pitched "dum" and a noise "tak". The pizzicato under the offers must stay quiet (0.06), because at
  0.10 it covered "A prince".
