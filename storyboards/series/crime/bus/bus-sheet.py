# Contact sheet for bus-sheet.mjs: the stills (out/bus-sheet/bus-sheet-<i>.00.png) get the old-cel finish (ffmpeg, the
# FINISH chain of tools/svg2d/oldcel-finish.mjs) and go into one labelled JPG, 8 columns, rows as needed (labels in the margin only).
#   node tools/svg2d/render.mjs storyboards/series/crime/bus/bus-sheet.mjs out/bus-sheet.mp4 --stills 0,1,...,29 --dir out/bus-sheet
#   python3 storyboards/series/crime/bus/bus-sheet.py [out.jpg] [frame0.png]
import re, sys, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont
src = open("storyboards/series/crime/bus/bus-sheet.mjs").read()
labels = re.findall(r'^  \["([^"]+)"', src, re.M)
fin = open("tools/svg2d/oldcel-finish.mjs").read()
FINISH = ";".join(re.findall(r'^  "(\[[^"]+)",?$', fin, re.M))
def finish(i):
    raw, out = f"out/bus-sheet/bus-sheet-{i}.00.png", f"out/bus-sheet/fin-{i}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", out], check=True)
    return out
W, H, COLS, PAD, LAB = 405, 720, 8, 8, 46
rows = (len(labels) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except Exception: font = ImageFont.load_default()
for i, lab in enumerate(labels):
    f = finish(i)
    if i == 0 and len(sys.argv) > 2: Image.open(f).convert("RGB").save(sys.argv[2], optimize=True)
    im = Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS)
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im, (x, y + LAB))
    for k, line in enumerate(textwrap.wrap(f"{i:02d} {lab}", 44)[:2]): d.text((x + 4, y + 4 + k * 20), line, fill=(242, 234, 210), font=font)
out = sys.argv[1] if len(sys.argv) > 1 else "out/bus-sheet/design-sheet.jpg"
sheet.save(out, quality=85, optimize=True); print("wrote", out, sheet.size)
