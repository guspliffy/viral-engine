# Helper of sg-sheet.mjs: old-cel finish per still (ffmpeg, the FINISH chain of tools/svg2d/oldcel-finish.mjs), then the
# contact sheets (labels on the sheet margin only), full-size stills, and the measuring pass (guide A8 / A12) as JSON.
#   python3 sg-sheet.py <labels.json> <indices.json> <stillDir> <part> <outDir>
import re, sys, json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
labels, idx, d, part, outDir = json.loads(sys.argv[1]), json.loads(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
F = ";".join(re.findall(r'^  "(\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception:
    font = ImageFont.load_default()
os.makedirs(outDir, exist_ok=True)
def finish(i):
    src = f"{d}/sg-{part}-{i:.2f}.png" if os.path.exists(f"{d}/sg-{part}-{i:.2f}.png") else f"{d}/sg-{part}-{i}.00.png"
    o = f"{d}/fin-{i}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
def measure(im):
    gr = im.convert("L"); h = gr.histogram(); n = sum(h)
    return {"mean": round(sum(i * c for i, c in enumerate(h)) / n / 2.55, 1), "nearblack": round(sum(h[:41]) / n * 100, 1)}
ims = [(labels[i], finish(i)) for i in idx]
meas = {lab: measure(im) for lab, im in ims}
json.dump(meas, open(f"{d}/measure.json", "w"), indent=1)
for lab, m in meas.items():
    print(f"  {lab}: mean {m['mean']} %  near-black {m['nearblack']} %")
if part in ("single", "single5", "full"):
    for lab, im in ims:
        im.save(f"{outDir}/{lab}.png"); print("wrote", f"{outDir}/{lab}.png")
    sys.exit(0)
W, H, COLS, name = {"chars": (540, 960, 5, "characters-v5.jpg"), "phone5": (360, 640, 8, "people-phone-v5.jpg"), "sets": (360, 640, 6, "sets-v4.jpg"), "props": (540, 960, 3, "props-v4.jpg"),
                    "strip": (216, 384, 8, "frame0-strip-v4.jpg"), "strip01b": (216, 384, 8, "S01b-strip-v4.jpg"), "shots": (360, 640, 7, "shots-v4.jpg"), "burst": (216, 384, 8, "burst-v4.jpg"), "dev": (360, 640, 4, "dev.jpg")}[part]
PAD, LAB = 8, (54 if W <= 360 else 34)
import textwrap
if W <= 360:
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17)
    except Exception: pass
rows = (len(ims) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (24, 22, 30)); dr = ImageDraw.Draw(sheet)
for k, (lab, im) in enumerate(ims):
    x, y = PAD + (k % COLS) * (W + PAD), PAD + (k // COLS) * (H + LAB + PAD)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.multiline_text((x + 4, y + 4), "\n".join(textwrap.wrap(lab, max(16, int(W / 10.4)) if W <= 360 else 44)[:2]), fill=(240, 234, 214), font=font, spacing=2)
sheet.save(f"{outDir}/{name}", quality=88); print("wrote", f"{outDir}/{name}", sheet.size)
