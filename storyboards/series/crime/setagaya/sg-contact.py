# Contact sheet helper for sg-make.sh: python3 sg-contact.py <out.jpg> <cols> <tile width> <label|image.png> ...  (labels in a strip above each tile)
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, tw, items = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", max(12, tw // 11))
except Exception: font = ImageFont.load_default()
th, lh = int(tw * 16 / 9), max(18, tw // 8)
rows = (len(items) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + 4) + 4, rows * (th + lh + 4) + 4), (20, 20, 24))
d = ImageDraw.Draw(sheet)
for i, it in enumerate(items):
    lab, p = it.split("|", 1)
    x, y = 4 + (i % cols) * (tw + 4), 4 + (i // cols) * (th + lh + 4)
    d.text((x + 2, y + 1), lab, fill=(255, 220, 120), font=font)
    sheet.paste(Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y + lh))
sheet.save(out, quality=88)
print("sheet", out, len(items))
