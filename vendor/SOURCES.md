# Vendored third-party code

## rea-video

- Source: https://github.com/JuneYaooo/rea-video
- Commit: `14438825700334edff1292d09ede43dc4213018b` (2026-12-04, "Update H3 prompting notes")
- License: Apache-2.0 (`vendor/rea-video/LICENSE`, `vendor/rea-video/NOTICE`), Copyright 2026 JuneYaooo
- What it does: reverse-engineers a reference video shot by shot (live action / AI / 3D / code-rendered, overlays, voice, music, SFX, edit rhythm) and writes a remake plan. It analyzes videos; it does not generate them.

### What was copied

| Upstream path | Here |
|---|---|
| `skills/rea-video/` | `.claude/skills/rea-video/` |
| `rea_video/`, `pyproject.toml`, `LICENSE`, `NOTICE`, `README.md` | `vendor/rea-video/` |
| `docs/*.md`, `docs/en/`, `docs/dev/` (text only) | `vendor/rea-video/docs/` |

Left out: `docs/cases`, `docs/flow`, `docs/brand` media (~77 MB), `i18n/`, `eval/`, `scripts/` (including `install_skill.sh`, which symlinks the skill into `~/.claude`, `~/.codex` and others), and the `.claude-plugin` / `.codex-plugin` manifests.

### Local changes

- `.claude/skills/rea-video/SKILL.md` section 0: one added note to install from `vendor/rea-video` instead of the unpinned GitHub HEAD.

### Review notes (2026-12-04)

- No hooks, telemetry or settings changes. Nothing reads `~/.ssh`, cloud credentials or Claude config.
- Network use: model downloads on first run (audio stem separation, face detection, OCR, optional ASR), from GitHub releases and modelscope.cn, each pinned and checked by SHA-256 before use. Tar archives are extracted by single named member, not `extractall`.
- VLM calls only with `--vlm`: Gemini (`GEMINI_API_KEY` or `GOOGLE_API_KEY`, uploads clips to Google) or an OpenAI-compatible endpoint (`REA_VLM_*`). Note that a `GOOGLE_API_KEY` already in the environment is picked up when `--vlm` is passed.
- It deliberately does not read `.env` from the current directory; only `--env-file` or `vendor/rea-video/.env`.
- Paid generation (`remake-run`, via the separate capsule-cinema repo) runs only when called; the skill tells the agent to dry-run and ask first. The skill text also recommends ChatCut, which upstream lists as its sponsor.
- Writes state to `~/.rea-video/` (prefs, corrections) and models to `~/.cache/rea-video/models`.

### Updating

Re-clone upstream at a new commit, re-copy the paths above, re-apply the local change, update the commit here, and re-review network and subprocess use (`grep -rnE "urllib|subprocess|environ" vendor/rea-video/rea_video`).
