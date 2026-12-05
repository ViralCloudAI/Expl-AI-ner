"""Cut the reference character out of its background and make the presenter and avatar images.

  pip install "rembg[cpu]" pymatting pillow
  python3 prep-character.py <character.png>
The crop and the face landmarks in Presenter.tsx (MOUTH, JAW, EYES) are measured for this crop
of the current character; a new character image needs them re-measured.
"""
import os, sys
from PIL import Image, ImageFilter
from rembg import remove, new_session

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/golf-bunker")
src = Image.open(sys.argv[1]).convert("RGB")
cut = remove(src, session=new_session("u2net_human_seg"), alpha_matting=True,
             alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
# presenter: chest-up crop, 2.4x
im = cut.crop((60, 40, 660, 520)).resize((1440, 1152), Image.LANCZOS)
r, g, b, a = im.split()
rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
Image.merge("RGBA", (*rgb.split(), a)).save(os.path.join(PUB, "presenter.png"))
# avatar for the follow card
av = cut.crop((262, 70, 442, 250)).resize((300, 300), Image.LANCZOS)
bg = Image.new("RGBA", (300, 300), (40, 40, 46, 255)); bg.alpha_composite(av); bg.convert("RGB").save(os.path.join(PUB, "avatar.png"))
print("wrote presenter.png and avatar.png")
