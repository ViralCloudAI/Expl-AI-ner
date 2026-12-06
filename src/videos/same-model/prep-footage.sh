#!/usr/bin/env bash
# Cut our five earlier reels (project files) into light 360x640 clips for the proof beat, and copy mk's
# paddock photo (the Napoleon upload) for the "real" layer of the hybrid beat.
#   bash src/videos/same-model/prep-footage.sh [/mnt/project-files]
set -euo pipefail
PF="${1:-/mnt/project-files}"; HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$HERE/../../../public/videos/same-model"
mkdir -p "$OUT"
enc() { ffmpeg -v error -y -ss "$2" -t 7 -i "$1" -vf "scale=360:640,fps=30" -an -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p "$OUT/$3"; }
enc "$PF/golf-bunker/golf-bunker-explainer.mp4" 26 reel-golf.mp4
enc "$PF/breakup-boys/breakup-boys-explainer-v2.mp4" 5 reel-breakup.mp4
enc "$PF/alpha-male/alpha-male-explainer.mp4" 0.8 reel-alpha.mp4
enc "$PF/wiener-horse/dachs-horse-explainer.mp4" 32 reel-dachs.mp4
enc "$PF/napoleon/napoleon-short-horse-explainer.mp4" 36 reel-napoleon.mp4
# real photo layer (mk's own upload, used in the Napoleon reel)
ffmpeg -v error -y -i "$PF/uploads/hearth/81e05d25-c7da-4ddb-862b-59e0e085cd8d" -vf "scale=1200:-1" -q:v 3 "$OUT/real-paddock.jpg"
echo done
