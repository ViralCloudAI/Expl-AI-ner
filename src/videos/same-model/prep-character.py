"""Azat in ten styles with the same geometry, plus three "one-click template" generations that drift.

  pip install "rembg[cpu]" pymatting pillow scipy
  python3 prep-character.py <azat.png>        # mk's upload of Azat (736x1344, beach, white shirt)

Writes public/videos/same-model/:
  presenter.png              the cut-out at the golf crop, so AZAT_RIG (src/shared/TalkingHead.tsx) fits it
  style-01.png .. style-10   ten looks, same size, same alpha, same face geometry, so the jaw rig fits every one
  drift-1.png .. drift-3     "template" generations: glossy grade plus warps of the face, jaw and shirt
  avatar.png                 square face crop for the reference node and the end card
All styles are made in code from the one cut-out (no GPU, no generative model). That is the point being
illustrated: the identity is a constant and the style is a variable.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance, ImageOps
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "../../../public/videos/same-model")
os.makedirs(PUB, exist_ok=True)
rng = np.random.default_rng(7)

pres_path = os.path.join(PUB, "presenter.png")
if not os.path.exists(pres_path) or "--recut" in sys.argv:
    from rembg import remove, new_session
    src = Image.open(sys.argv[1]).convert("RGB")
    cut = remove(src, session=new_session("u2net_human_seg"), alpha_matting=True,
                 alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
    im = cut.crop((60, 40, 660, 520)).resize((1440, 1152), Image.LANCZOS)
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    Image.merge("RGBA", (*rgb.split(), a)).save(pres_path)
P = Image.open(pres_path).convert("RGBA")
W, H = P.size
RGB = np.asarray(P.convert("RGB")).astype(np.float64) / 255
A = np.asarray(P.split()[3]).astype(np.float64) / 255
LUM = RGB @ np.array([0.299, 0.587, 0.114])
MOUTH, EYES = (690, 437), [(633, 318), (741, 315)]

def save(name, rgb, alpha=A):
    rgb = np.clip(rgb, 0, 1)
    out = np.dstack([rgb, alpha]) * 255
    Image.fromarray(out.astype(np.uint8), "RGBA").save(os.path.join(PUB, name))
    print("wrote", name)

def hexc(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255

def edges(sig=1.6):
    l = ndi.gaussian_filter(LUM, sig)
    return np.hypot(ndi.sobel(l, 0), ndi.sobel(l, 1))

def halftone(val, cell, angle, shape=(H, W)):
    """1 where ink: dot radius grows with val (0..1) on a rotated grid."""
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float64)
    c, s = np.cos(angle), np.sin(angle)
    u, v = xx * c + yy * s, -xx * s + yy * c
    fu, fv = (u / cell) % 1 - 0.5, (v / cell) % 1 - 0.5
    d = np.hypot(fu, fv)
    return (d < np.sqrt(np.clip(val, 0, 1) / np.pi)).astype(np.float64)

def aa(x, s=0.7):
    return ndi.gaussian_filter(x, s)

# 01 photo
save("style-01.png", RGB)

# 02 noir: hard light, crushed blacks, grain
g = np.clip((LUM - 0.12) * 1.5, 0, 1); g = g * g * (3 - 2 * g)
g = g + rng.normal(0, 0.045, g.shape)
save("style-02.png", np.dstack([g * 0.97, g * 0.98, g * 1.02]))

# 03 comic: flat cel colours, ink lines, halftone shadows
q = np.round(ndi.gaussian_filter(RGB, (2.2, 2.2, 0)) * 4) / 4
q = np.asarray(ImageEnhance.Color(Image.fromarray((q * 255).astype(np.uint8))).enhance(1.6)).astype(np.float64) / 255
e = edges(2.0); ink = aa((e > np.percentile(e[A > 0.5], 90)).astype(float), 0.8)
ink = np.maximum(ink, aa(ndi.binary_dilation(A > 0.5, iterations=4) & ~ndi.binary_erosion(A > 0.5, iterations=2), 0.8))
dots = aa(halftone(np.clip(0.55 - LUM, 0, 1) * 1.4, 11, 0.6), 0.6)
comic = q * (1 - 0.55 * dots[..., None]) * (1 - ink[..., None])
save("style-03.png", comic)

# 04 risograph: two inks on paper, misregistered
paper = hexc("f3ebd9"); pink = hexc("ff4fa3"); blue = hexc("2b5fd9")
dark = 1 - LUM
ip = aa(halftone(np.clip(dark * 1.1 + RGB[..., 0] * 0.15 - 0.1, 0, 1), 9, 0.26), 0.6)
ib = aa(halftone(np.clip(dark * 1.25 - 0.2, 0, 1), 9, 1.3), 0.6)
ib = np.roll(np.roll(ib, 7, 1), 5, 0)
riso = paper * np.ones((H, W, 1))
riso = riso * (1 - ip[..., None] * (1 - pink)) * (1 - ib[..., None] * (1 - blue))
save("style-04.png", riso + rng.normal(0, 0.02, (H, W, 1)))

# 05 blueprint: white line drawing on drafting blue with a grid
bg = hexc("0d3b8e") * np.ones((H, W, 1))
yy, xx = np.mgrid[0:H, 0:W]
grid = (((xx % 48) < 2) | ((yy % 48) < 2)).astype(float) * 0.18
e = edges(1.2); ln = aa(np.clip((e - np.percentile(e[A > 0.5], 70)) * 14, 0, 1), 0.6)
e2 = edges(3.0); ln2 = aa(np.clip((e2 - np.percentile(e2[A > 0.5], 80)) * 20, 0, 1), 0.8)
rim = aa((ndi.binary_dilation(A > 0.5, iterations=3) & ~(A > 0.5)).astype(float), 0.8)
w = np.clip(ln * 0.9 + ln2 * 0.5 + grid + rim, 0, 1)
bp_ = bg * (1 - w[..., None]) + hexc("e8f1ff") * w[..., None]
save("style-05.png", bp_, np.maximum(A, rim))

# 06 pixel art: 90 px wide, 18 colours
small = P.resize((96, 77), Image.BILINEAR)
rgbS = small.convert("RGB").quantize(colors=18, method=Image.Quantize.MEDIANCUT).convert("RGB")
pix = np.asarray(rgbS.resize((W, H), Image.NEAREST)).astype(np.float64) / 255
pa = (np.asarray(small.split()[3].resize((W, H), Image.NEAREST)) > 110).astype(np.float64)
gx = (((xx % 15) == 0) | ((yy % 15) == 0)).astype(float) * 0.06
save("style-06.png", pix * (1 - gx[..., None]), pa)

# 07 ASCII: characters by brightness, tinted by the source colour, on near-black
cell_w, cell_h = 10, 16
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 15)
ramp = " .:-=+*#%@"
asc = Image.new("RGB", (W, H), (8, 12, 10)); dr = ImageDraw.Draw(asc)
for y in range(0, H, cell_h):
    for x in range(0, W, cell_w):
        a_ = A[y:y + cell_h, x:x + cell_w].mean()
        if a_ < 0.3: continue
        l = LUM[y:y + cell_h, x:x + cell_w].mean()
        c = RGB[y:y + cell_h, x:x + cell_w].reshape(-1, 3).mean(0)
        ch = ramp[min(len(ramp) - 1, int(min(1, l * 1.25) ** 0.7 * len(ramp)))]
        col = tuple(int(v) for v in np.clip((c * 0.55 + np.array([0.35, 1.0, 0.6]) * 0.45) * (0.55 + 1.1 * l) * 255, 0, 255))
        dr.text((x, y), ch, font=font, fill=col)
aA = np.asarray(asc).astype(np.float64) / 255
blockA = ndi.uniform_filter((A > 0.3).astype(float), (cell_h, cell_w))
save("style-07.png", aA, np.clip(np.maximum(A * 0.92, blockA * 0.9), 0, 1))

# 08 stained glass: Voronoi cells, denser on the face, lead lines
idx = np.argwhere(A > 0.4)
wts = np.ones(len(idx))
fy, fx = idx[:, 0], idx[:, 1]
face = np.exp(-(((fx - 690) / 210) ** 2 + ((fy - 380) / 230) ** 2))
wts += 1.2 * face
pick = rng.choice(len(idx), 2600, replace=False, p=wts / wts.sum())
pts = idx[pick]
tree = cKDTree(pts)
dist, lab = tree.query(np.c_[yy.ravel(), xx.ravel()], k=2)
lab1 = lab[:, 0].reshape(H, W)
gap = (dist[:, 1] - dist[:, 0]).reshape(H, W)
cols = np.zeros((len(pts), 3))
for c in range(3):
    cols[:, c] = ndi.mean(RGB[..., c], labels=lab1, index=np.arange(len(pts)))
cols = np.asarray(ImageEnhance.Color(Image.fromarray((cols[None] * 255).astype(np.uint8))).enhance(1.5)).astype(np.float64)[0] / 255
glass = cols[lab1]
lead = aa(1 - np.clip((gap - 0.6) / 1.4, 0, 1), 0.5)
light = 0.85 + 0.25 * np.exp(-(((xx - 700) / 500) ** 2 + ((yy - 300) / 400) ** 2))
save("style-08.png", glass * light[..., None] * (1 - 0.9 * lead[..., None]) + hexc("1a1410") * 0.0)

# 09 oil paint: Kuwahara filter, boosted colour, canvas weave and impasto light
def kuwahara(img, r=7):
    out = np.zeros_like(img); best = np.full(img.shape[:2], np.inf)
    l = img @ np.array([0.299, 0.587, 0.114])
    m1 = ndi.uniform_filter(l, r + 1); m2 = ndi.uniform_filter(l * l, r + 1)
    var = m2 - m1 * m1
    mc = [ndi.uniform_filter(img[..., c], r + 1) for c in range(3)]
    h = r // 2 + 1
    for dy, dx in [(-h, -h), (-h, h), (h, -h), (h, h)]:
        v = np.roll(np.roll(var, dy, 0), dx, 1)
        sel = v < best
        best = np.where(sel, v, best)
        for c in range(3):
            out[..., c] = np.where(sel, np.roll(np.roll(mc[c], dy, 0), dx, 1), out[..., c])
    return out
oil = kuwahara(RGB, 11)
oil = np.asarray(ImageEnhance.Color(Image.fromarray((np.clip(oil, 0, 1) * 255).astype(np.uint8))).enhance(1.7)).astype(np.float64) / 255
oil = np.clip((oil - 0.5) * 1.2 + 0.52, 0, 1) * np.array([1.06, 1.0, 0.9])
weave = (np.sin(xx * 0.9) * np.sin(yy * 0.9)) * 0.025
lo = ndi.gaussian_filter(oil @ np.array([0.3, 0.6, 0.1]), 2)
bump = np.clip(ndi.sobel(lo, 1) * 1.2 - ndi.sobel(lo, 0) * 1.2, -0.12, 0.12)
save("style-09.png", oil * (1 + weave[..., None]) + bump[..., None] * 1.0 + hexc("1d0f00") * 0.02)

# 10 engraving: curved hatch lines, thickness from darkness, ink on cream
warp = ndi.gaussian_filter(LUM, 14) * 22
phase = (yy + warp + 0.12 * xx) / 7.0
dk = np.clip(1 - LUM * 1.08, 0, 1) ** 0.9
line = (np.abs((phase % 1) - 0.5) * 2 < dk * 0.95).astype(float)
cross = (np.abs((((xx - yy * 0.6) / 9.0) % 1) - 0.5) * 2 < np.clip(dk - 0.55, 0, 1) * 1.6).astype(float)
inkE = aa(np.clip(line + cross, 0, 1), 0.55)
cream = hexc("efe6cf"); inkc = hexc("1f2a2e")
save("style-10.png", cream * (1 - inkE[..., None]) + inkc * inkE[..., None])

# ---------- one-click template "generations": gloss + drift ----------
def gloss(rgb, warm=(1.08, 1.0, 0.9), sat=1.45):
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))
    for _ in range(3): im = im.filter(ImageFilter.SMOOTH_MORE)
    im = im.filter(ImageFilter.GaussianBlur(1.6))
    im = ImageEnhance.Color(im).enhance(sat); im = ImageEnhance.Contrast(im).enhance(1.15)
    x = np.asarray(im).astype(np.float64) / 255 * np.array(warm)
    bloom = ndi.gaussian_filter(np.clip(x - 0.7, 0, 1), (18, 18, 0))
    return np.clip(x + bloom * 0.9, 0, 1)

def warp_img(img, alpha, fields):
    """fields: list of (cx, cy, rx, ry, dx_fn) displacement bumps; dx_fn(u, v) -> (sx, sy) shift in px."""
    sy = np.zeros((H, W)); sx = np.zeros((H, W))
    for cx, cy, rx, ry, kx, ky in fields:
        u, v = (xx - cx) / rx, (yy - cy) / ry
        g_ = np.exp(-(u * u + v * v))
        sx += g_ * kx(u, v); sy += g_ * ky(u, v)
    coords = [yy - sy, xx - sx]
    out = np.dstack([ndi.map_coordinates(img[..., c], coords, order=1, mode="nearest") for c in range(3)])
    oa = ndi.map_coordinates(alpha, coords, order=1, mode="constant")
    return out, oa

shirt = (LUM > 0.62) & (ndi.uniform_filter(RGB.std(2), 5) < 0.06) & (yy > 640) & (A > 0.5)
shirt = ndi.gaussian_filter(shirt.astype(float), 3)

# gen 1: "cinematic" gloss, big eyes, slimmer face
g1, a1 = warp_img(RGB, A, [
    (EYES[0][0], EYES[0][1], 40, 30, lambda u, v: u * 14, lambda u, v: v * 11),
    (EYES[1][0], EYES[1][1], 40, 30, lambda u, v: u * 14, lambda u, v: v * 11),
    (690, 480, 150, 120, lambda u, v: -u * 26, lambda u, v: 0 * u),
])
save("drift-1.png", gloss(g1, (1.12, 0.98, 0.86)), a1)
# gen 2: wider square jaw, eyes further apart, shirt turns teal
c2 = RGB * (1 - shirt[..., None]) + (RGB * np.array([0.35, 0.75, 0.8])) * shirt[..., None]
g2, a2 = warp_img(c2, A, [
    (690, 520, 170, 110, lambda u, v: u * 48, lambda u, v: np.clip(v, 0, None) * 20),
    (EYES[0][0], EYES[0][1], 50, 40, lambda u, v: -13 + 0 * u, lambda u, v: 0 * u),
    (EYES[1][0], EYES[1][1], 50, 40, lambda u, v: 13 + 0 * u, lambda u, v: 0 * u),
    (690, 260, 260, 120, lambda u, v: 0 * u, lambda u, v: -10 + 0 * u),
])
save("drift-2.png", gloss(g2, (0.95, 1.0, 1.1), 1.3), a2)
# gen 3: longer narrow face, shorter beard (lightened), different skin tone, shirt turns red
beard = (LUM < 0.22) & (yy > 400) & (yy < 640) & (np.abs(xx - 690) < 170) & (A > 0.5)
beard = ndi.gaussian_filter(beard.astype(float), 5)
c3 = RGB * (1 - beard[..., None] * 0.55) + np.array([0.62, 0.45, 0.36]) * beard[..., None] * 0.55
c3 = c3 * (1 - shirt[..., None]) + (RGB * np.array([0.95, 0.3, 0.3])) * shirt[..., None]
g3, a3 = warp_img(c3 * np.array([1.06, 0.96, 0.9]), A, [
    (690, 560, 170, 140, lambda u, v: -u * 34, lambda u, v: np.clip(v + 0.5, 0, None) * 44),
    (690, 300, 140, 70, lambda u, v: 0 * u, lambda u, v: -8 + 0 * u),
])
save("drift-3.png", gloss(g3, (1.05, 1.0, 0.95), 1.6), a3)

# avatar: square face crop on graphite
av = P.crop((690 - 260, 437 - 330, 690 + 260, 437 + 190)).resize((400, 400), Image.LANCZOS)
bgA = Image.new("RGBA", av.size, (36, 38, 44, 255)); bgA.alpha_composite(av); bgA.convert("RGB").save(os.path.join(PUB, "avatar.png"))
print("done")
