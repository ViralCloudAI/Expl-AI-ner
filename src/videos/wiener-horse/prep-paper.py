"""Paper-grain tiles for the storybook overlay (cycled every few frames). python3 prep-paper.py"""
import os, numpy as np
from PIL import Image, ImageFilter
PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/videos/wiener-horse")
rng = np.random.default_rng(5)
for i in range(3):
    n = (rng.standard_normal((960, 540)) * 30 + 128).clip(0, 255).astype(np.uint8)
    Image.fromarray(n, "L").filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(PUB, f"paper{i}.png"))
