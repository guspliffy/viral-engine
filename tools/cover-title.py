# Creepy title lettering (house style 'bone' picked by Jonny 1 Dec 2026 on the Axeman: "really good")
# Creepy title lettering for crime + folklore covers (Jonny 1 Dec 2026: "the lettering should be the title of this video",
# "it should look a bit creepy", not "fun"). Real type over the clean Codex cover, 1080x1920 (other sizes scale).
#   python3 tools/cover-title.py <clean.jpg|png> <out.jpg> --small "THE" --big "AXEMAN" [--under "OF NEW ORLEANS"] [--style bone|letter|masthead]
# Styles: bone (old-print serif, bone white, blood-red key line, worn edges, black outline + dark glow), letter (typewriter,
# like a letter from a killer), ember (bone letters with a faint red glow, as if lit by a fire). Block sits in y ~150-500, max ~860 px wide,
# top 120 px and bottom 350 px stay free (TikTok UI). Deterministic (fixed noise seed).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import os
_here = os.path.dirname(os.path.abspath(__file__))
F = next(d for d in (_here, os.path.join(_here, "..", "assets", "fonts"), "/mnt/project-files/fonts") if os.path.exists(os.path.join(d, "IMFeENsc28P.ttf"))) + "/"
FONTS = {"bone": (F + "IMFeENsc28P.ttf", F + "IMFeENsc28P.ttf"), "letter": (F + "SpecialElite-Regular.ttf", F + "SpecialElite-Regular.ttf"),
         "ember": (F + "IMFeENsc28P.ttf", F + "IMFeENsc28P.ttf")}
BONE, BLOOD, INK = (236, 227, 204), (196, 26, 28), (10, 8, 10)
a = sys.argv[1:]; src, out = a[0], a[1]; o = {"small": "", "big": "", "under": "", "style": "bone"}
for i in range(2, len(a) - 1, 2): o[a[i].lstrip("-")] = a[i + 1]
img = Image.open(src).convert("RGB"); S = img.size[0] / 1080; img = img.resize((1080, round(img.size[1] / S)))
W, H = img.size
shade = Image.new("L", (1, 256)); shade.putdata([int(150 * max(0, 1 - i / 255) ** 1.4) for i in range(256)])
img.paste((6, 4, 8), (0, 0), shade.resize((W, 640)))             # night falls over the top: the title sits in the dark
rng = np.random.default_rng(1919)
def fit(path, text, w, h):
    s = 320
    while s > 10:
        f = ImageFont.truetype(path, s); b = f.getbbox(text)
        if b[2] - b[0] <= w and b[3] - b[1] <= h: return f
        s -= 2
def worn(mask, amount):
    # eat small bites out of the letters (old ink, worn print), stronger near the edges
    n = Image.fromarray((rng.random((H // 3, W // 3)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))
    holes = n.point(lambda v: 255 if v > 255 - amount else 0)
    edge = ImageChops.subtract(mask, mask.filter(ImageFilter.MinFilter(7)))
    return ImageChops.subtract(mask, ImageChops.multiply(holes, ImageChops.lighter(edge, holes.point(lambda v: v // 3))))
def line(text, path, box_w, box_h, top, fill, jitter=0, wear=40, glowc=INK):
    f = fit(path, text, box_w, box_h); b = f.getbbox(text); x = (W - (b[2] - b[0])) // 2 - b[0]; y = top - b[1]
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    if jitter:   # typewriter: each letter a little off the line
        cx = x
        for ch in text:
            d.text((cx, y + int(rng.integers(-jitter, jitter + 1))), ch, font=f, fill=255); cx += f.getlength(ch)
    else:
        d.text((x, y), text, font=f, fill=255)
    m = worn(m, wear)
    wide = glowc != INK                                              # ember: a wider, brighter red halo
    glow = m.filter(ImageFilter.MaxFilter(31 if wide else 21)).filter(ImageFilter.GaussianBlur(26 if wide else 16)).point(lambda v: int(v * (0.95 if wide else 0.75)))
    stroke = m.filter(ImageFilter.MaxFilter(15))                     # ~7 px black outline
    img.paste(glowc, (0, 0), glow); img.paste(INK, (0, 0), stroke); img.paste(fill, (0, 0), m)
    return top + (b[3] - b[1])
st = o["style"]; big_f, small_f = FONTS[st]
y = 150
if o["small"]: y = line(o["small"], small_f, 300, 70, y, BONE) + 22
y = line(o["big"], big_f, 860, 200, y, BLOOD if st == "letter" else BONE, jitter=6 if st == "letter" else 0, wear=55,
         glowc=(190, 20, 18) if st == "ember" else INK) + 24
if o["under"]: line(o["under"], small_f, 620, 62, y, BONE if st == "letter" else BLOOD, jitter=3 if st == "letter" else 0)
img.save(out, quality=93); print("ok", out)
