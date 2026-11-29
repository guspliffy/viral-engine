# Contact sheet for hk-sheet-v3.mjs: 16 stills (out/hk-v3/hk-v3-<i>.00.png) -> one JPG, 8 x 2, labelled.
#   python3 storyboards/series/crime/hinterkaifeck/hk-sheet-v3.py [out.jpg]
import re, sys
from PIL import Image, ImageDraw, ImageFont
src = open("storyboards/series/crime/hinterkaifeck/hk-sheet-v3.mjs").read()
labels = re.findall(r'^  \["([^"]+)"', src, re.M)
W, H, COLS, PAD, LAB = 450, 800, 8, 8, 34
rows = (len(labels) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: font = ImageFont.load_default()
for i, lab in enumerate(labels):
    im = Image.open(f"out/hk-v3/hk-v3-{i}.00.png").convert("RGB").resize((W, H), Image.LANCZOS)
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im, (x, y + LAB)); d.text((x + 4, y + 5), f"{i:02d} {lab}", fill=(242, 234, 210), font=font)
out = sys.argv[1] if len(sys.argv) > 1 else "out/hk-v3/design-sheet-v3.jpg"
sheet.save(out, quality=90); print("wrote", out, sheet.size)
