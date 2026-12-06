# Visual styles

Every style here is built in code (Remotion SVG + React, no GPU). Pick one not used in the last two reels, or build a new one and add it here. Copy the source folder as the starting point (`produce` step 0).

| Style | Video | Layout | Palette / texture | Signature moves | Source |
|---|---|---|---|---|---|
| Level-up split screen | golf-bunker | Graphics top ~55 %, talking head bottom | Dark ground, red-orange tiers | Pyramid lights the next tier with a glow; presenter nods per tier | `src/videos/golf-bunker/` (`Pyramid.tsx`, `Presenter.tsx`, `parts.tsx`) |
| Comic pop | breakup-boys | Full-frame panels, avatar sticker bottom-right (~25 %), caption box bottom-left | Per-step colour backdrops, halftone dots, rotating sunburst | Ink outlines with line boil on twos, hard shadows, rubber stamps, a meter that crashes to ERROR | `src/videos/breakup-boys/` (`Comic.tsx`) |
| Sigma-edit noir | alpha-male | Full frame, cut-out at the bottom with red rim light | Black, bone white, blood red, film grain | Slam titles, impact frames, screen shakes, camera pushes into a face close-up, AURA counter HUD, word-by-word captions | `src/videos/alpha-male/` (`art.tsx`, `scenes.tsx`) |
| Storybook pastel | wiener-horse | Full frame, no avatar, code-drawn character | Pastels, paper grain | Chapter cards, parametric character with walk/wobble/run cycles, camera pans along the gag | `src/videos/wiener-horse/` (`characters.tsx`) |
| Paper collage | napoleon | Characters as photo stickers with white borders | Torn paper, paper grain | Ransom-note letters, tape labels, marker; animation on twos with jitter; photo puppets with stretchable layers | `src/videos/napoleon/` (`puppets.tsx`, `scenes.tsx`) |
| Slot machine vs spec sheet | prompt-and-pray | Act 1 full-frame casino machine; act 2 dark blueprint with a 5-checkpoint rail on top, panels in the middle | Neon purple/magenta/gold, then graphite, cyan grid, safety orange, JetBrains Mono | Slot reels landing on words, finger count badges, POSTED stamp, CRT power-off act switch, terminal lint with BUILD FAILED, word chips with timestamps on a real waveform, mouth tracker + loudness meter on footage, live duck readout, film-strip scanner, phones converging into one node | `src/videos/prompt-and-pray/` (`casino.tsx`, `blueprint.tsx`) |
| Infinite canvas | same-model | Full-frame node-editor canvas, scenes between HUD rail (top) and captions; talking head bottom, centre stage for the reveal | Graphite, dot grid, socket colours (lavender, yellow, orange accent, blue, green), Unbounded / Inter / IBM Plex Mono | Camera flies over a node graph, wires draw on with data pulses, seed roll then lock, scan-line restyle of the live talking head with fixed landmark crosshairs, laser alignment grid, exploded 3D layer stack that collapses, comment composer CTA | `src/videos/same-model/` (`canvas.tsx`, `graph.tsx`, `styles.tsx`) |

Shared pieces
- `src/shared/TalkingHead.tsx`: jaw rig (loudness-driven jaw, blinks, sway) with per-face constants (`AZAT_RIG`, `ALPHA_RIG`, `FARMER_RIG`).
- Kinetic captions from `timing.json` words (`align-words.py`).

Not built yet (ideas for the next step up): claymation-look (SVG with soft shadows and squash), retro VHS infomercial, nature-documentary freeze-frame labels, newspaper / tabloid, 8-bit game HUD, courtroom sketch.
