#!/usr/bin/env bash
# Cut the footage of our own five past reels (project files) into short, light clips and stills for this video.
#   bash src/videos/prompt-and-pray/prep-footage.sh [/mnt/project-files]
# Writes public/videos/prompt-and-pray/*.mp4 and strip/*.jpg (git-ignored) and golf-talk-env.json (mouth meter data).
set -euo pipefail
PF="${1:-/mnt/project-files}"; HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$HERE/../../../public/videos/prompt-and-pray"
mkdir -p "$OUT/strip"
GOLF="$PF/golf-bunker/golf-bunker-explainer.mp4"; BREAK="$PF/breakup-boys/breakup-boys-explainer-v2.mp4"
ALPHA="$PF/alpha-male/alpha-male-explainer.mp4"; DACHS="$PF/wiener-horse/dachs-horse-explainer.mp4"; NAP="$PF/napoleon/napoleon-short-horse-explainer.mp4"
enc() { ffmpeg -v error -y -ss "$2" -t "$3" -i "$1" -vf "$4" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 "$OUT/$5"; }
# talking head close-up for the jaw beat (face of the golf presenter, mouth at ~(320,436) of 640x720)
enc "$GOLF" 8.0 5.0 "crop=640:720:220:1000" golf-talk.mp4
ffmpeg -v error -y -ss 8.0 -t 5.0 -i "$GOLF" -vn -ac 1 -ar 48000 "$OUT/golf-talk.wav"
# five-reel montage, 360x640 each
enc "$GOLF" 26.5 4.5 "scale=360:640" reel-golf.mp4
enc "$BREAK" 5.5 4.5 "scale=360:640" reel-breakup.mp4
enc "$ALPHA" 0.8 4.5 "scale=360:640" reel-alpha.mp4
enc "$DACHS" 32.5 4.5 "scale=360:640" reel-dachs.mp4
enc "$NAP" 36.5 4.5 "scale=360:640" reel-napoleon.mp4
# film strip for the glitch-check beat: 8 stills per reel
i=0
for f in "$GOLF" "$BREAK" "$ALPHA" "$DACHS" "$NAP"; do
  for t in 2 7 12 17 22 27 32 38; do
    ffmpeg -v error -y -ss $t -i "$f" -frames:v 1 -vf scale=216:384 -q:v 4 "$OUT/strip/$(printf %02d $i).jpg"; i=$((i+1))
  done
done
python3 - "$OUT/golf-talk.wav" "$HERE/golf-talk-env.json" <<'PY'
import json, sys, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1]); hop = sr // 30
r = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
e = np.clip(r / np.percentile(r[r > 0.005], 90), 0, 1.2)
json.dump([round(float(x), 3) for x in e], open(sys.argv[2], "w")); print("golf env frames", len(e))
PY
echo done
