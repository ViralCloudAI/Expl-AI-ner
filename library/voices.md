# Voice recipes (Kokoro, CPU)

All voices are Kokoro v1.0 (`kokoro-onnx`, Apache-2.0) style vectors, blended in `make-voice.py` and pitched with ffmpeg `rubberband`. No cloning of real people. Kokoro has no Balkan, Middle Eastern or Armenian accent: say so rather than fake one (an accented voice needs Qwen3-TTS VoiceDesign on a GPU, not available here).

| Character type | Blend | Pitch (rubberband) | Kokoro speed / PACE | Used in |
|---|---|---|---|---|
| Friendly coach, clear US male | `am_michael` | none | 1.12 | golf-bunker |
| Fast deadpan narrator | `am_michael` | none | 1.18 | breakup-boys |
| Sigma-edit narrator, deep and flat | `0.65 am_fenrir + 0.35 am_michael` | `pitch=0.917:formant=preserved` (-1.5 st) | per line | alpha-male |
| Creature / bear | `0.5 am_onyx + 0.5 am_fenrir` + growl | `pitch=0.76:formant=shifted` | per line | alpha-male |
| Meek little guy | `am_michael` | `pitch=1.26:formant=preserved` (+4 st) | per line | alpha-male |
| British nature-doc narrator | `0.7 bm_george + 0.3 bm_fable`, `lang="en-gb"` | `pitch=0.944:formant=preserved` | PACE 1.27 (George reads slowly) | wiener-horse |
| True-story documentary narrator | `0.75 am_michael + 0.25 am_puck` | `pitch=0.97:formant=preserved` | PACE 1.10 | napoleon |
| Deep, terse old farmer | `0.5 am_onyx + 0.5 am_fenrir` | `pitch=0.84:formant=preserved` (-3 st) | 0.8-0.9 | napoleon |
| Clear, quick, dry explainer narrator | `0.7 am_michael + 0.3 am_puck` | `pitch=0.985:formant=preserved` | PACE 1.15 | prompt-and-pray |

Tips
- Spell names for the ear in `script-segments.json` ("Ah-rahm") and keep the real spelling in captions (`align-words.py` maps them back).
- `formant=preserved` keeps it the same person; `formant=shifted` makes a creature.
- Match loudness per segment (RMS) before normalising, as `src/videos/napoleon/make-voice.py` does.
- Kokoro voice names: `af_*`/`am_*` US female/male, `bf_*`/`bm_*` UK. List them with `np.load("voices-v1.0.bin").files`.
