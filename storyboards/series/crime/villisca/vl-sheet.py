# Sheet composer for vl-sheet.mjs (Villisca; sets Opus v3, people Fable v4, 1 Dec 2026): old-cel finish per still, then the sheets.
#   python3 vl-sheet.py <part> <stillsDir> <outDir> <labels json> <read-as json>
import array, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageStat

part, d, outDir, labels, readAs = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), json.loads(sys.argv[5])
os.makedirs(outDir, exist_ok=True)
VER = os.environ.get("VL_VER", "v4")   # the people pass (Fable) writes v4; VL_VER=v3 rewrites the set sheets under their old names
F = ";".join(re.findall(r'^  "(\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
def font(k):
    try: return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", k)
    except Exception: return ImageFont.load_default()
def still(i, src_dir=None):
    dd = src_dir or d
    src = [os.path.join(dd, f) for f in sorted(os.listdir(dd)) if f.endswith(f"-{i}.00.png") and not f.startswith("fin")][0]
    o = f"{dd}/fin-{i}.png"
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(src):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
def lum(im):
    g = im.convert("L"); h = g.histogram(); n = sum(h)
    return sum(i * c for i, c in enumerate(h)) / n / 2.55, sum(h[:40]) / n * 100
def flat(im):   # dead area proxy: share of 40x40 blocks with almost no tone change
    g = im.convert("L").resize((270, 480)); W, H = g.size; k = 10; dead = tot = 0
    for y in range(0, H - k + 1, k):
        for x in range(0, W - k + 1, k):
            st = ImageStat.Stat(g.crop((x, y, x + k, y + k))); tot += 1; dead += st.stddev[0] < 3.0
    return dead / tot * 100
def grid(ims, labs, W, H, COLS, name, under=None):
    PAD, LAB = 8, 30; UND = 46 if under else 0
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + UND + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + UND + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 5), lab, fill=(242, 234, 210), font=font(18))
        if under:
            t = under[i]; words, line, lines = t.split(), "", []
            for w in words:
                if len(line + " " + w) > W // 8: lines.append(line); line = w
                else: line = (line + " " + w).strip()
            lines.append(line)
            for k, ln in enumerate(lines[:3]): dr.text((x + 4, y + LAB + H + 3 + k * 15), ln, fill=(230, 214, 170), font=font(13))
    sheet.save(f"{outDir}/{name}", quality=88); print("wrote", f"{outDir}/{name}", sheet.size)

if part == "phone":   # every shot still (the shots part) at 360x640, what a stranger would call it underneath
    sd = d.replace("/phone", "/shots"); ims = [still(i, sd) for i in range(len(labels))]
    grid(ims, labels, 360, 640, 6, f"design-sheet-{VER}-phone.jpg", [readAs.get(l, "?") for l in labels]); sys.exit(0)
heads = json.load(open("out/vl-sheet/heads.json")) if os.path.exists("out/vl-sheet/heads.json") else {}
def htxt(k): return " ".join(f"{h['who']} {h['head_px']}px eye{h['eye_y']}" for h in heads.get(k, []) if -200 < h['x'] < 1280) or "no person"
ims = [still(i) for i in range(len(labels))]
if part == "faces":   # the two face panels side by side
    sh = Image.new("RGB", (ims[0].width * len(ims) + 8 * (len(ims) - 1), ims[0].height), (26, 20, 24))
    for i, im in enumerate(ims): sh.paste(im, (i * (im.width + 8), 0))
    sh.save(f"{outDir}/design-sheet-{VER}-faces.jpg", quality=90); print("wrote faces", sh.size); sys.exit(0)
if part == "move":   # 12 fps strips of two people shots (they act through the shot)
    grid(ims, labels, 216, 384, 12, f"design-sheet-{VER}-move-S09-S15a-12fps.jpg"); sys.exit(0)
if part == "single":
    for lab, im in zip(labels, ims): im.save(f"{outDir}/design-sheet-{VER}-{lab}.jpg", quality=90); print("wrote", lab)
    m = [(lab, *lum(im)) for lab, im in zip(labels, ims)]
    json.dump(m, open("out/vl-sheet/single-lum.json", "w")); sys.exit(0)
if part == "props":
    ims[0].save(f"{outDir}/design-sheet-{VER}-props.jpg", quality=90); print("wrote props"); sys.exit(0)
if part == "measure":   # pairs: with / without the subject -> the subject box off the PNG
    rows, out = [], []
    for i in range(0, len(ims), 2):
        a, b, lab = ims[i], ims[i + 1], labels[i]
        da, db = a.convert("RGB").tobytes(), b.convert("RGB").tobytes()

        A, B = array.array("B", da), array.array("B", db)
        W_, H_ = a.size; x0, y0, x1, y1, cnt = W_, H_, -1, -1, 0
        for y in range(0, H_, 2):
            base = y * W_ * 3
            for x in range(0, W_, 2):
                j = base + x * 3
                if abs(A[j] - B[j]) + abs(A[j + 1] - B[j + 1]) + abs(A[j + 2] - B[j + 2]) > 60:
                    cnt += 1; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
        L, nb = lum(a); dead = flat(a)
        r = {"still": lab, "mean_lum_pct": round(L, 1), "near_black_pct": round(nb, 1), "flat_blocks_pct": round(dead, 1)}
        if x1 > 0: r.update({"subject_box": [x0, y0, x1, y1], "subject_w_px": x1 - x0, "subject_h_px": y1 - y0, "subject_w_pct": round((x1 - x0) / 10.8, 1), "subject_h_pct": round((y1 - y0) / 19.2, 1), "margins_LTRB": [x0, y0, 1080 - x1, 1920 - y1]})
        r["heads"] = heads.get(lab, [])
        rows.append(r)
        im = a.copy(); dr = ImageDraw.Draw(im)
        if x1 > 0: dr.rectangle([x0, y0, x1, y1], outline=(255, 60, 200), width=6)
        out.append(im)
    json.dump({"heroes": rows, "heads_per_shot_u0.5": heads}, open(f"{outDir}/measure-{VER}.json", "w"), indent=1)
    grid(out, [r["still"] for r in rows], 360, 640, len(out), f"design-sheet-{VER}-measure.jpg", [f"lum {r['mean_lum_pct']}% black {r['near_black_pct']}% flat {r['flat_blocks_pct']}% box {r.get('subject_w_px','-')}x{r.get('subject_h_px','-')} | {htxt(r['still'])}" for r in rows])
    sys.exit(0)
W, H, COLS, name = {"acting": (540, 960, 4, f"design-sheet-{VER}-acting.jpg"), "chars": (540, 960, 4, f"design-sheet-{VER}-characters.jpg"), "sets": (360, 640, 6, f"design-sheet-{VER}-sets.jpg"), "strip": (216, 384, 8, f"design-sheet-{VER}-frame0-strip.jpg"), "shots": (300, 533, 8, f"design-sheet-{VER}-contact.jpg")}[part]
grid(ims, labels, W, H, COLS, name, [htxt(l) for l in labels] if part == "shots" else None)
