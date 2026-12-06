#!/usr/bin/env bash
# Delivery pipeline for a rendered episode (uses skills-library/ffmpeg-skill + soundtrack sync check).
#
#   scripts/finish.sh <raw-video.mp4> <narration-or-music.wav> <out.mp4> [cues.json]
#
#   1. loudness-normalise the SOURCE wav to -14 LUFS, true peak -2 dBTP (headroom for AAC)
#   2. mux it onto the rendered video ONCE (one lossy encode, exact video length)
#   3. export with the 9:16 preset (BT.709, yuv420p, faststart; also right for Shorts/TikTok)
#   4. platform checks: shorts, reels, tiktok
#   5. optional A/V sync check against a cues file (seconds of each cut)
# Exit code is non-zero if any check fails.
set -euo pipefail
export PYTHONWARNINGS=ignore
RAW="${1:?raw video}"; WAV="${2:?wav}"; OUT="${3:?output}"; CUES="${4:-}"
S="$(dirname "$0")/../skills-library/ffmpeg/ffmpeg-skill/scripts"
SYNC="$(dirname "$0")/../skills-library/iart/soundtrack/scripts/sync-check.mjs"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RAW")"

echo "== 1/5 loudness (source wav)"; out="$(python3 "$S/loudness.py" "$WAV" -I -14 --tp -2 -o "$TMP/a.wav" 2>&1)"; echo "$out" | grep -E "measured|result" || true
echo "== 2/5 mux once";  ffmpeg -y -loglevel error -i "$RAW" -i "$TMP/a.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -t "$DUR" "$TMP/m.mp4"
# Reels/Shorts take up to 3 min now (the vendored preset still says 90 s): keep the full length up to 180 s.
LONG=""; RMAX=""; if python3 -c "import sys; sys.exit(0 if float('$DUR') > 90 else 1)"; then LONG="--allow-long"; RMAX="--max-duration 180"; fi
echo "== 3/5 export";    out="$(python3 "$S/export.py" "$TMP/m.mp4" --preset reels $LONG -o "$OUT" 2>&1)"; echo "$out" | grep wrote || true
echo "== 4/5 platform checks"; fail=0
for p in shorts reels tiktok; do printf "%-7s" "$p"; x=""; [ "$p" = reels ] && x="$RMAX"; r="$(python3 "$S/check.py" "$OUT" --platform "$p" $x 2>&1 | tail -1)" || true; echo "$r"; echo "$r" | grep -q " 0 failed" || fail=1; done
if [ -n "$CUES" ]; then echo "== 5/5 A/V sync"; if sync="$(node "$SYNC" "$OUT" --cues-file "$CUES" 2>&1)"; then echo "$sync" | tail -1; else echo "$sync" | tail -6; fail=1; fi; fi
exit $fail
