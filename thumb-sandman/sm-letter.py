# Sandman cover: Codex raw -> 1080x1920 clean copy + Cinzel gold-inscription title (same lettering as build_all_cinzel.py)
# usage (in this folder): python sm-letter.py sandman-cover-2.png
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "Cinzel-VF.ttf")
def font(px):
    f = ImageFont.truetype(FONT, px); f.set_variation_by_name("Black"); return f
def fit(text, w, h):
    s = 300
    while s > 10:
        f = font(s); b = f.getbbox(text)
        if b[2] - b[0] <= w and b[3] - b[1] <= h: return f
        s -= 2
def word(img, text, f, top, fill, facets=False, hl=(0, -4)):
    W = img.size[0]; b = f.getbbox(text); x = (W - (b[2] - b[0])) // 2 - b[0]; y = top - b[1]
    mask = Image.new("L", img.size, 0); ImageDraw.Draw(mask).text((x, y), text, font=f, fill=255)
    stroke = mask.filter(ImageFilter.MaxFilter(25)); shadow = ImageChops.offset(stroke, 0, 9)
    img.paste((5, 9, 29), (0, 0), shadow); img.paste((9, 14, 40), (0, 0), stroke)
    if facets:
        layer = Image.new("RGB", img.size, fill); d = ImageDraw.Draw(layer)
        x0, y0 = x + b[0], y + b[1]; w, h = b[2] - b[0], b[3] - b[1]
        d.polygon([(x0, y0 + h * 0.55), (x0 + w, y0 + h * 0.2), (x0 + w, y0 + h * 0.42), (x0, y0 + h * 0.77)], fill=(233, 174, 46))
        d.polygon([(x0, y0 + h * 0.95), (x0 + w, y0 + h * 0.7), (x0 + w, y0 + h * 1.05), (x0, y0 + h * 1.05)], fill=(233, 174, 46))
        img.paste(layer, (0, 0), mask)
        img.paste((255, 240, 181), (0, 0), ImageChops.subtract(mask, ImageChops.offset(mask, *hl)))
    else:
        img.paste(fill, (0, 0), mask)
    return y + b[3]
raw = Image.open(os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else "sandman-cover-2.png")).convert("RGB")
if raw.size != (1080, 1920):
    s = max(1080 / raw.size[0], 1920 / raw.size[1]); raw = raw.resize((round(raw.size[0] * s), round(raw.size[1] * s)), Image.LANCZOS)
    l, t = (raw.size[0] - 1080) // 2, (raw.size[1] - 1920) // 2; raw = raw.crop((l, t, l + 1080, t + 1920))
raw.save(os.path.join(HERE, "sandman-cover-clean.jpg"), quality=93)
img = raw.copy()
word(img, "THE", fit("THE", 800, 108), 155, (255, 246, 228))
word(img, "SANDMAN", fit("SANDMAN", 760, 170), 295, (255, 205, 60), facets=True, hl=(0, -4))
img.save(os.path.join(HERE, "sandman-cover-cinzel.jpg"), quality=93)
print("ok", img.size)
