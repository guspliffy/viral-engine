# SomeOnesCrime channel art finish: profile PNGs -> 1080 square + round preview; banner -> 2560x1440 + name + tagline.
#   python letter.py   (run in this folder after the Codex images exist)
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(H, "IM_Fell_English_SC.ttf")
NAME = [("SomeOnes", (244, 230, 198)), ("Crime", (222, 74, 46))]
TAG = os.environ.get("TAG", "Someone always saw it.")
def rnd(im, s):
    im = im.resize((s, s), Image.LANCZOS).convert("RGBA"); m = Image.new("L", (s * 4, s * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255); im.putalpha(m.resize((s, s), Image.LANCZOS)); return im
for k in ("profile-1", "profile-2"):
    p = os.path.join(H, k + ".png")
    if not os.path.exists(p): continue
    im = Image.open(p).convert("RGB"); w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((1080, 1080), Image.LANCZOS)
    im.save(os.path.join(H, k + "-1080.png"))
    pv = Image.new("RGB", (520, 300), (16, 16, 18)); d = ImageDraw.Draw(pv); d.rectangle((0, 150, 520, 300), fill=(255, 255, 255))
    for y in (10, 160):
        for s2, x in ((130, 10), (64, 170), (40, 260)): r = rnd(im, s2); pv.paste(r, (x, y + 65 - s2 // 2), r)
    pv.save(os.path.join(H, k + "-round-preview.jpg"), quality=90)
p = os.path.join(H, "banner.png")
if os.path.exists(p):
    im = Image.open(p).convert("RGB"); w, h = im.size; s = 2560 / w; im = im.resize((2560, round(h * s)), Image.LANCZOS)
    top = max(0, (im.size[1] - 1440) // 2); im = im.crop((0, top, 2560, top + 1440))
    if im.size[1] < 1440: c = Image.new("RGB", (2560, 1440), (20, 22, 50)); c.paste(im, (0, (1440 - im.size[1]) // 2)); im = c
    im.save(os.path.join(H, "banner-clean-2560x1440.jpg"), quality=93)
    d = ImageDraw.Draw(im); x0, x1 = 1250, 2010   # name block lives in the right half of the phone-safe band (x 507-2053, y 508-931)
    size = 200
    while True:
        f = ImageFont.truetype(FONT, size); tw = sum(d.textlength(t, font=f) for t, _ in NAME)
        if tw <= x1 - x0 or size < 60: break
        size -= 4
    x = x0 + ((x1 - x0) - tw) / 2; y = 600
    for t, col in NAME:
        d.text((x, y), t, font=f, fill=col, stroke_width=max(4, size // 22), stroke_fill=(23, 11, 8)); x += d.textlength(t, font=f)
    ft = ImageFont.truetype(FONT, int(size * 0.36)); tw2 = d.textlength(TAG, font=ft)
    d.text((x0 + ((x1 - x0) - tw2) / 2, y + size * 1.12), TAG, font=ft, fill=(211, 202, 240), stroke_width=3, stroke_fill=(23, 11, 8))
    im.save(os.path.join(H, "banner-2560x1440.jpg"), quality=93)
    pv = im.copy(); dd = ImageDraw.Draw(pv); dd.rectangle((507, 508, 2053, 931), outline=(255, 60, 60), width=6); dd.rectangle((0, 0, 2559, 1439), outline=(255, 200, 0), width=6)
    pv.resize((1280, 720)).save(os.path.join(H, "banner-safe-area-check.jpg"), quality=85)
print("done")
