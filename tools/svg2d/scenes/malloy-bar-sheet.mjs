// Malloy speakeasy sheet (builder B1, 4 Dec 2026). t = index * 100 + seconds. Done: frame 0 (S01) flat at Sol px. OPEN: the 3D bar set + 4 set cameras.
//   node tools/svg2d/scenes/malloy-bar-sheet.mjs --build  -> <OUT>/bar-compare-S01-r1.jpg (Sol left, mine right, mean luminance in the caption), bar-sheet-r1.png
import * as B from "../lib/crime-malloy-bar.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 3, W = 1080, H = 1920;
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs><rect width="${W}" height="${H}" fill="#120d0b"/>${b}</svg>`;
export const SHOTS = [{ id: "B1_0", name: "frame 0 (S01) at 0 s", f: (t) => B.b1Flat(0 + t) }, { id: "B1_20", name: "frame 0 at frame 20", f: (t) => B.b1Flat(20 / 30 + t) }, { id: "B1_84", name: "frame 0 at frame 84 (end of push)", f: (t) => B.b1Flat(84 / 30 + t) }];
export const draw = (t) => { B.resetIds(); const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100; return wrap(SHOTS[Math.min(i, SHOTS.length - 1)].f(lt)); };
export const probe = () => ({});
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = process.env.MALLOY_WORK || "/tmp/malloy-bar-work", OUT = process.env.MALLOY_OUT || resolve(REPO, "out/malloy/design");
const SOL = resolve(REPO, "storyboards/series/crime/malloy/design/sol/malloy-2-frame0.png");
const FIN = /export const FINISH = (\[[\s\S]*?\]\.join\(";"\));/.exec(readFileSync(resolve(dirname(HERE), "../oldcel-finish.mjs"), "utf8"))[1], FINISH = new Function("return " + FIN)();
const run = (c, a) => { const r = spawnSync(c, a, { stdio: ["ignore", "ignore", "inherit"], cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } };
const PY = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
cfg = json.load(open(sys.argv[1])); F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
def meas(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255; y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return round(float(y.mean() * 100), 1), round(float((y < 0.08).mean() * 100), 1)
M = {k: meas(p) for k, p in cfg["meas"].items()}; sol = meas(cfg["sol"]); json.dump({"mine": M, "sol": sol}, open(cfg["out"] + "/bar-measures.json", "w"), indent=1)
a = Image.open(cfg["mine"]).convert("RGB"); b = Image.open(cfg["sol"]).convert("RGB"); b = b.resize((int(b.width * 1920 / b.height), 1920), Image.LANCZOS)
c = Image.new("RGB", (a.width + b.width + 30, 1980), (236, 232, 224)); c.paste(b, (10, 50)); c.paste(a, (b.width + 20, 50)); d = ImageDraw.Draw(c)
d.text((10, 14), "LEFT: malloy-2-frame0.png (Sol) mean %.1f%%   RIGHT: my b1Flat at frame 20, oldcel finish, mean %.1f%% (near-black %.1f%%)" % (sol[0], M["B1_20"][0], M["B1_20"][1]), fill=(30, 30, 40), font=F(22))
c.resize((c.width // 2, c.height // 2), Image.LANCZOS).save(cfg["out"] + "/bar-compare-S01-r1.jpg", quality=88)
items = [(cfg["meas"][k], k) for k in cfg["meas"]]; im = Image.new("RGB", (len(items) * 300 + 12, 560), (236, 232, 224)); d = ImageDraw.Draw(im)
for i, (p, k) in enumerate(items): im.paste(Image.open(p).convert("RGB").resize((288, 512), Image.LANCZOS), (12 + i * 300, 6)); d.text((12 + i * 300, 522), "%s mean %.1f%%" % (k, M[k][0]), fill=(20, 20, 30), font=F(14))
im.save(cfg["out"] + "/bar-sheet-r1.png")
`;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true }); mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true });
  const ts = SHOTS.map((s, i) => i * 100), raw = (t) => `${WORK}/raw/s-${t.toFixed(2)}.png`, fin = (t) => `${WORK}/fin/f-${t.toFixed(2)}.png`;
  run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", ts.map((t) => t.toFixed(2)).join(","), "--dir", `${WORK}/raw`]);
  for (const t of ts) run("ffmpeg", ["-v", "error", "-y", "-i", raw(t), "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", fin(t)]);
  const meas = {}; SHOTS.forEach((s, i) => (meas[s.id] = fin(ts[i])));
  writeFileSync(`${WORK}/cfg.json`, JSON.stringify({ meas, mine: fin(100), sol: SOL, out: OUT })); writeFileSync(`${WORK}/m.py`, PY); run("python3", [`${WORK}/m.py`, `${WORK}/cfg.json`]);
}
