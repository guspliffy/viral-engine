// Shots sheet + 12 fps strips of the Gardner heist draft (copy of the villisca sheet step, one script). One mid frame per shot (270x480, labelled on the margin) -> <sheet.jpg>;
// then tools/svg2d/strips.mjs writes every shot's 12 fps strip + sheet + beats into <stripsDir> (the CHECK lines of SHOT-SPEC are read there).
//   node storyboards/series/crime/heist/gh-strip.mjs <video.mp4> <sheet.jpg> [stripsDir=out/heist-strips] [--nostrips]
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [video, sheet, strips = "out/heist-strips"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!video || !sheet) { console.error("usage: gh-strip.mjs <video.mp4> <sheet.jpg> [stripsDir] [--nostrips]"); process.exit(2); }
const S = await import("./heist.mjs");
const mids = S.TIMELINE.map((x) => [x.id, +((x.at + x.end) / 2).toFixed(2)]);
mkdirSync(dirname(sheet), { recursive: true }); writeFileSync("out/heist-draft/mids.json", JSON.stringify(mids));
const PY = `
import json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
vid, mids, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
fn = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
w, h, pad, lab, cols = 270, 480, 8, 30, 9
ims = []
for sid, t in mids:
    p = f"/tmp/gh-mid-{sid}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", vid, "-frames:v", "1", p], check=True)
    ims.append((sid, t, Image.open(p).convert("RGB").resize((w, h), Image.LANCZOS))); os.remove(p)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + lab + pad) + pad), (20, 20, 24))
d = ImageDraw.Draw(sheet)
for i, (sid, t, im) in enumerate(ims):
    x, y = pad + (i % cols) * (w + pad), pad + (i // cols) * (h + lab + pad)
    d.text((x, y + 2), f"{sid}  {t:.1f}s", fill=(235, 235, 235), font=fn); sheet.paste(im, (x, y + lab))
sheet.save(out, quality=88); print("sheet", out)
`;
let r = spawnSync("python3", ["-I", "-c", PY, video, "out/heist-draft/mids.json", sheet], { stdio: "inherit" }); if (r.status) process.exit(r.status);
if (!process.argv.includes("--nostrips")) { r = spawnSync("node", ["tools/svg2d/strips.mjs", "storyboards/series/crime/heist/heist.mjs", video, strips, "--fps", "12"], { stdio: "inherit" }); process.exit(r.status || 0); }
