"""Cut the alpha character out of his background; writes presenter.png (1080x1446) and avatar.png.

  pip install "rembg[cpu]" pymatting pillow
  python3 prep-character.py <portrait.jpg>
The face landmarks in Alpha.tsx (ALPHA_RIG) are measured on this 1080-wide image.
"""
import os, sys
from PIL import Image, ImageFilter
from rembg import remove, new_session
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/alpha-male")
src = Image.open(sys.argv[1]).convert("RGB")
src = src.resize((1080, round(src.height * 1080 / src.width)), Image.LANCZOS)
cut = remove(src, session=new_session("u2net_human_seg"), alpha_matting=True,
             alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
r, g, b, a = cut.split()
rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=2))
# soften the hard crop: shoulders fade out at the image sides and bottom
import numpy as np
A = np.asarray(a, dtype=np.float32) / 255; H, W = A.shape
yy, xx = np.mgrid[0:H, 0:W]
side = np.clip(np.minimum(xx, W - 1 - xx) / 140, 0, 1)
side = np.where(yy > 0.6 * H, side, 1)
bottom = np.clip((H - yy) / (0.22 * H), 0, 1)
a = Image.fromarray((A * side * bottom * 255).astype(np.uint8))
Image.merge("RGBA", (*rgb.split(), a)).save(os.path.join(PUB, "presenter.png"))
av = cut.crop((240, 220, 840, 820)).resize((300, 300), Image.LANCZOS)
bg = Image.new("RGBA", (300, 300), (20, 20, 20, 255)); bg.alpha_composite(av); bg.convert("RGB").save(os.path.join(PUB, "avatar.png"))
print("wrote presenter.png", cut.size)
# film grain tiles for the overlay (cycled per frame)
rng = np.random.default_rng(3)
for i in range(6):
    n = (rng.standard_normal((480, 270)) * 38 + 128).clip(0, 255).astype(np.uint8)
    Image.fromarray(n, "L").save(os.path.join(PUB, f"grain{i}.png"))
