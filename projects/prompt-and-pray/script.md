# Script: prompt-and-pray (v1)
Format: myth vs fact, then 5 checkpoints (`library/formats/myth-vs-fact.md` + a step rail) · Length: 45 s · Words: 130 · Voice: narrator = 0.7 am_michael + 0.3 am_puck, PACE 1.15, -0.25 st

| Beat | Time | Job | Narration | On-screen text | Visual | SFX / music |
|---|---|---|---|---|---|---|
| 0 | 0.3-2.1 | Hook | "Most AI video is a slot machine." | MOST AI VIDEO | Neon slot machine "SLOP-O-MATIC", reels spinning at frame 0 | Square-wave casino jingle, reel ratchet |
| 1 | 2.4-6.7 | Myth | "Type a prompt. Pull the lever. Pray the hands have five fingers. Post it anyway." | PROMPT. PULL. PRAY. POST. | Prompt types in, lever pulls, three six-finger hands land, fingers counted 1-6, "6?!", POSTED stamp, ATTEMPT #39 | Lever clunk, reel stops, count blips, buzzer, stamp |
| turn | 6.7-7.3 | Pause | (0.6 s) | | CRT power-off into a dark blueprint grid | Power-down whine in the scripted pause |
| 2 | 7.3-15.6 | Turn | "We run a hybrid. AI makes the voice and the cut-out. Code controls everything else. Every instruction is locked in before a single frame renders." | HYBRID · AI / CODE · six files lock · RENDER ▶ · CONDITION FIRST. RENDER LAST. | AI vs CODE panels, 10 code jobs tick in, file cards lock one by one | 120 bpm pulse starts, lock clicks, stamps |
| 3 | 16.1-20.3 | Proof 1 | "First, the script runs through a slop filter. Write game-changer, and the build fails." | 01 SLOP FILTER · BUILD FAILED | Terminal: slop-check flags "game-changer", red flash and shake, line struck and rewritten, 0 errors | Error buzz in the pause after "fails" |
| 4 | 20.8-24.5 | Proof 2 | "The voice is timed word by word, so captions land on the syllable." | 02 WORD TIMING | Real waveform of this line; word chips with their timestamps drop on as they are spoken | Soft click per word |
| 5 | 24.8-28.7 | Proof 3 | "The avatar's jaw moves with the loudness of that voice. Every frame." | 03 JAW RIG · jaw open = voice loudness % | Golf reel presenter in a monitor, mouth tracker, RMS meter and sparkline from the clip's own audio, frame counter | Counter beeps |
| 6 | 29.0-32.2 | Proof 4 | "The music is written in code, and it ducks under every word." | 04 AUTO-DUCK · MUSIC −xx% | Voice and music lanes scrolling, live duck readout, the real mix code typed | Code typing |
| 7 | 32.5-35.9 | Proof 5 | "A script scans every frame for glitches before a human sees it." | 05 GLITCH CHECK · FRAMES SCANNED 1,350 · GLITCH FRAMES 0 · PASS | Film strips of our reels past a scan line | Scanner hum, PASS chime after the line |
| 8 | 36.3-39.1 | Payoff | "Five reels. Five different looks. One pipeline." | 5 REELS. 5 LOOKS. · 1 PIPELINE | Five phones play our five reels, lines converge into one pipeline | Riser, stamp |
| 9 | 39.5-45.0 | CTA | "Follow Make Believe Media, and watch us build the next one." | @Make._Believe._Media · FOLLOW → FOLLOWING ✓ · WATCH THE NEXT BUILD | Terminal "studio next-reel" building; follow card | Click + chime |

## Notes
- "game-changer" (spoken, and in the terminal line "This app is a total game-changer") is deliberate: it is the word our lint rejects, shown failing the build. slop_ok in `script-segments.json`.
- All numbers on screen are real: 1,350 frames = 45 s x 30 fps; 0 glitch frames is this video's own `glitch-check.py` result; the duck readout is computed from this narration's envelope with the same 60 % rule as `make-audio.py`; the jaw % comes from the golf clip's audio.
- Every claim traces to `brief.md` sources (repo files).
<!-- slop-ok: game-changer -->
