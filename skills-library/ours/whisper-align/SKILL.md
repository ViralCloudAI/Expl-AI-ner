---
name: whisper-align
description: Get word-accurate caption timing from narration audio using OpenAI Whisper (whisper.cpp via @remotion/install-whisper-cpp, or any Whisper JSON), and turn it into the Remotion Caption[] format used by src/shared/Captions.tsx. Use after generating a voiceover so captions match the real speech instead of estimated timings.
---

# whisper-align

Our TTS voiceover is generated from a known script, but its word timings are not known. This skill measures them.

## Pipeline
1. Narration audio (wav/mp3) from the TTS model.
2. `node skills-library/ours/whisper-align/scripts/transcribe.mjs <audio> --out src/videos/<slug>/captions.json`
   Runs whisper.cpp (Whisper) with token-level timestamps and writes `Caption[]`.
   First run installs whisper.cpp into `./whisper.cpp` (gitignored) and downloads a model (default `base.en`).
   **Cannot run in the cloud sandbox** (model host blocked, no GPU). Run on the owner's computer or RunPod.
3. Already have Whisper JSON (`openai-whisper --word_timestamps True`, faster-whisper, whisperX)?
   `node skills-library/ours/whisper-align/scripts/whisper-to-captions.mjs <whisper.json> --out captions.json`
4. Fix mis-heard words: `--script script.txt` swaps the transcribed words for the written script words when the word counts match (timings are kept). On a mismatch it keeps Whisper's words and prints a warning.
5. Use in Remotion: `<Captions captions={captions} fontFamily={...} combineMs={...} />` from `src/shared/Captions.tsx`. For karaoke / animated styles read `skills-library/remotion/remotion-captions` and `skills-library/iart/caption-animation`.

## Notes
- `Caption` = `{ text, startMs, endMs, timestampMs, confidence, pageBreakAfter? }`. Words after the first start with a space.
- Set `pageBreakAfter: true` on the last word of each sentence/line so pages do not merge.
- Whisper can drift on music or noise. Transcribe the clean voice track, not the mixed master.
- Prefer `base.en` or `small.en` for English voiceover; `large-v3-turbo` only on a GPU.
