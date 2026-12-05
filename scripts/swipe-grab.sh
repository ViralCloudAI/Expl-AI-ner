#!/usr/bin/env bash
# Quick evidence pack for one reference video, for a swipe-file entry (scout skill).
# CPU and ffmpeg only, ~10 s per clip. For a full shot-by-shot breakdown use rea-video instead.
#
#   bash scripts/swipe-grab.sh <video.mp4> <out dir>
#
# Writes to <out dir>:
#   probe.txt        duration, size, fps, audio
#   hook.jpg         contact sheet of the first 3 s (frames at 0.0, 0.5 ... 2.5 s)
#   strip.jpg        one frame every ~duration/12 s across the whole video (structure at a glance)
#   cuts.txt         scene-cut times (ffmpeg scene score > 0.3) and the average shot length
#   first10.wav      16 kHz mono audio of the first 10 s, for a transcript of the hook
set -euo pipefail
IN="$1"; OUT="$2"; mkdir -p "$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$IN")
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,r_frame_rate,sample_rate,channels \
  -of default=nw=1 "$IN" > "$OUT/probe.txt"

# hook sheet: 6 frames over the first 3 s
ffmpeg -v error -y -t 3.0 -i "$IN" -vf "fps=2,scale=360:-2,tile=6x1:padding=6:color=white" -frames:v 1 "$OUT/hook.jpg"

# structure strip: 12 frames across the whole video
STEP=$(python3 -c "print(max(0.5, float('$DUR')/12))")
ffmpeg -v error -y -i "$IN" -vf "fps=1/$STEP,scale=240:-2,tile=12x1:padding=4:color=white" -frames:v 1 "$OUT/strip.jpg"

# cuts
ffmpeg -v info -i "$IN" -vf "select='gt(scene,0.3)',showinfo" -an -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/cuts.raw" || true
python3 - "$OUT/cuts.raw" "$DUR" > "$OUT/cuts.txt" <<'EOF'
import sys
raw = [float(x) for x in open(sys.argv[1]).read().split()]
t = []
for x in raw:  # merge flicker (line boil, flashes) closer than 0.25 s into one cut
    if not t or x - t[-1] > 0.25:
        t.append(x)
d = float(sys.argv[2])
print(f"duration {d:.1f} s, {len(t)} cuts, average shot {d / (len(t) + 1):.2f} s")
print("cuts at: " + ", ".join(f"{x:.2f}" for x in t))
EOF
rm -f "$OUT/cuts.raw"

ffmpeg -v error -y -t 10 -i "$IN" -vn -ac 1 -ar 16000 "$OUT/first10.wav" 2>/dev/null || echo "no audio track" >> "$OUT/probe.txt"
echo "swipe-grab: wrote $(ls "$OUT" | tr '\n' ' ')"
