"""Photo cut-outs for the story puppets.

  pip install "rembg[cpu]" pymatting pillow
  python3 prep-characters.py <horse photo> <farmer portrait>
Writes public/videos/napoleon/horse.png (rembg u2net cut-out of the horse) and farmer.png (u2net_human_seg cut-out,
1080 wide, same framing as alpha-male so ALPHA_RIG landmarks fit), plus paper texture tiles.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/napoleon")
horse = Image.open(sys.argv[1]).convert("RGB")
cut = remove(horse, session=new_session("u2net"), alpha_matting=True, alpha_matting_foreground_threshold=240,
             alpha_matting_background_threshold=15, alpha_matting_erode_size=6)
cut.save(os.path.join(PUB, "horse.png"))
far = Image.open(sys.argv[2]).convert("RGB")
far = far.resize((1080, round(far.height * 1080 / far.width)), Image.LANCZOS)
fc = remove(far, session=new_session("u2net_human_seg"), alpha_matting=True, alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
fc.save(os.path.join(PUB, "farmer.png"))
rng = np.random.default_rng(9)
for i in range(3):
    n = (rng.standard_normal((960, 540)) * 26 + 128).clip(0, 255).astype(np.uint8)
    Image.fromarray(n, "L").filter(ImageFilter.GaussianBlur(1.0)).save(os.path.join(PUB, f"paper{i}.png"))
print("horse", cut.size, "farmer", fc.size)
