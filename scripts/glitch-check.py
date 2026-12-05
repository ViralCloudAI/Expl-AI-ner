#!/usr/bin/env python3
"""Find single-frame render glitches in a video: frames that differ a lot from both neighbours
while the neighbours match each other (corrupted or tiled screenshots from parallel rendering).

  python3 scripts/glitch-check.py out/<slug>/<slug>-raw.mp4      (needs numpy + ffmpeg)
Exit 1 if any glitch frame is found.
"""
import subprocess, sys
import numpy as np

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "scale=108:192,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 192, 108).astype(np.float32)
bad = []
for i in range(1, len(a) - 1):
    m = min(np.abs(a[i] - a[i - 1]).mean(), np.abs(a[i] - a[i + 1]).mean())
    if m > 20 and m > 3 * np.abs(a[i - 1] - a[i + 1]).mean():  # screen shakes on twos stay below 20
        bad.append(i)
print(f"{len(a)} frames, {len(bad)} glitch frames" + (f": {bad[:30]}" if bad else ""))
sys.exit(1 if bad else 0)
