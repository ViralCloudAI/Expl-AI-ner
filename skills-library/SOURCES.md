> Copied from ViralCloudAI/Ikigai-3d at commit ce2a9c7 (2026-12-05), without `styles/` (26 MB, Ikigai-only). The licence files for the style engines are kept for reference only.

# Skills library: sources and licences

Vendored on 2026-11-28. Each source was cloned, its skill files read, and scanned for risky install patterns (none found in what is included). Only the skills listed below are copied; everything else in those repos (tests, demos, dev-only skills, installers) was left out.

| Folder | Source | Commit | Licence | What is included |
|---|---|---|---|---|
| `remotion/` | https://github.com/remotion-dev/skills | `a3f4098` | **No LICENSE file in the repo.** Official Remotion material meant to be installed into projects. Kept in this private repo; do not redistribute. | 11 of 14 skills (best-practices, captions, docs, elements, interactivity, markup, multimedia, render, studio, upgrade, license). Skipped: create, saas, maps. Targets Remotion 4.0.547 (we upgraded to match). |
| `ffmpeg/ffmpeg-skill/` | https://github.com/ruizrica/ffmpeg-skill | `2fa0605` | MIT (`LICENSES/ffmpeg-skill.MIT.txt`) | `SKILL.md`, `scripts/` (Python stdlib only, local ffmpeg), `references/`. Left out: assets, tests, evals, mcp, docs, bin. |
| `iart/` | https://github.com/iart-ai/tiktok-video-skills `88e7152`, https://github.com/iart-ai/javascript-animation-skills `060f746`, https://github.com/iart-ai/webgl-animation-skills `0041933` | see left | MIT (`LICENSES/iart-ai.MIT.txt`) | short-form-video, caption-animation, countdown-video, lower-thirds, javascript-animation, soundtrack, shader-glsl, threejs-animation, particle-system |
| `styles/anidoodle/` | https://github.com/alexgreensh/anidoodle (`skills/anidoodle`) | `4ae27d2` | Apache-2.0 (`LICENSES/anidoodle.Apache-2.0.txt`, `anidoodle.NOTICE.txt`) | 32 code-drawn styles with their own engine (Node + Playwright). Collects no data. Optional 373 MB sound pack is a separate opt-in download, not vendored. **Run here and verified** (see docs/skills.md). |
| `styles/papercraft/` | https://github.com/xikhar/papercraft (`skills/papercraft`) | `30e9aaf` | MIT (`LICENSES/papercraft.MIT.txt`) | Pop-up paper diorama skill: three.js kit, `capture.py`, references and gallery. **Not yet run here.** |
| `styles/mg-styles-15/` | https://github.com/Vincentwei1021/mg-styles-15 | `96dbd78` | MIT (`LICENSES/mg-styles-15.MIT.txt`) | 15 style prompts (output, route, creative seed, signature features), review `rubric.md`, `template.md`, render `harness/`, and the light demo sources (no videos, no 56 MB audio samples). Rubric adapted into `docs/review-rubric.md`. **Not yet run here.** |
| `ours/` | written for this repo | n/a | ours | `whisper-align`, `ikigai-episode` |

## Reviewed and deliberately not installed
Blender MCP + blender-skills (GPL-3.0 add-on that runs arbitrary Python in a live Blender; pilot first) · HeyGen skills (paid avatar API, faceless channel) · CraftAnything (rebuilds software, not video) · ReelMimic (HyperFrames engine, 1-3.5 h per video; pilot on the owner's machine) ·
HyperFrames (alternative renderer, would compete with Remotion; pilot later if needed) · Claude Shorts (long-to-short, needs PyTorch, talking-head oriented) · Ghost Editor (talking heads, Apple-silicon only, sends frames to Google) · MotionClone (research code, no licence, GPU diffusion) · yt-dlp (tool, not a skill; rights risk) · the rest of the iart-ai packs (e-commerce, ads, freelance, talking-head, maps, manim, data).

## Updating
Re-clone the source, diff against this folder, re-review, update the commit above. Keep this file in sync.
