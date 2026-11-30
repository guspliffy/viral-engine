# Contact sheet for cl-sheet.mjs: the stills (out/cl-sheet/cl-sheet-<i>.00.png) get the old-cel finish (ffmpeg, the
# FINISH chain of tools/svg2d/oldcel-finish.mjs) and go into one labelled JPG, 7 x 2. Frame 0 (panel 0, finished, full
# size 1080 x 1920) is saved as a PNG too.
#   python3 storyboards/series/crime/closet/cl-sheet.py [out.jpg] [frame0.png]
import re, sys, subprocess
from PIL import Image, ImageDraw, ImageFont
src = open("storyboards/series/crime/closet/cl-sheet.mjs").read()
labels = re.findall(r'^  \["([^"]+)"', src, re.M)
fin = open("tools/svg2d/oldcel-finish.mjs").read()
FINISH = ";".join(re.findall(r'^  "(\[[^"]+)",?$', fin, re.M))
def finish(i):
    raw, out = f"out/cl-sheet/cl-sheet-{i}.00.png", f"out/cl-sheet/fin-{i}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", out], check=True)
    return out
W, H, COLS, PAD, LAB = 450, 800, 7, 8, 34
rows = (len(labels) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
except Exception: font = ImageFont.load_default()
for i, lab in enumerate(labels):
    f = finish(i)
    if i == 0 and len(sys.argv) > 2: Image.open(f).convert("RGB").save(sys.argv[2])
    im = Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS)
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im, (x, y + LAB)); d.text((x + 4, y + 6), f"{i:02d} {lab}", fill=(242, 234, 210), font=font)
out = sys.argv[1] if len(sys.argv) > 1 else "out/cl-sheet/design-sheet.jpg"
sheet.save(out, quality=90); print("wrote", out, sheet.size)
