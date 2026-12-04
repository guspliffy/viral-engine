// Malloy bar set A part 1: one still per set camera (A1 A2 A4 A7 A12 light N; A12 also light O), contact sheet with mean luminance per frame.
//   node tools/svg2d/scenes/malloy-bar-sheet-cams.mjs --build   -> $MALLOY_OUT/bar-cams-sheet-r3.png (default /mnt/project-files/videos/old-cartoon/crime-malloy/design)
//   Stills are rendered by tools/svg2d/render.mjs (t = index * 100), finished with the oldcel finish, measured on the finished frame.
import { barSet, BARCAM } from "../lib/crime-malloy-bar.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 3, W = 1080, H = 1920;
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${b}</svg>`;
export const SHOTS = [
  { id: "A1", cam: "A1", light: "N" }, { id: "A2", cam: "A2", light: "N" }, { id: "A4", cam: "A4", light: "N" }, { id: "A7", cam: "A7", light: "N" },
  { id: "A12", cam: "A12", light: "N" }, { id: "A12-O", cam: "A12", light: "O" },
];
export const draw = (t) => { const i = Math.min(SHOTS.length - 1, Math.floor(t / 100 + 1e-6)), lt = t - i * 100, s = SHOTS[i]; return wrap(barSet(BARCAM[s.cam], lt, { light: s.light })); };
export const probe = () => ({});
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = process.env.MALLOY_WORK || "/tmp/malloy-bar-cams-work", OUT = process.env.MALLOY_OUT || "/mnt/project-files/videos/old-cartoon/crime-malloy/design";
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
items = cfg["items"]; M = {k: meas(p) for p, k in items}; json.dump(M, open(cfg["out"] + "/bar-cams-measures-r3.json", "w"), indent=1); print(json.dumps(M))
im = Image.new("RGB", (len(items) * 330 + 12, 636), (236, 232, 224)); d = ImageDraw.Draw(im)
for i, (p, k) in enumerate(items): im.paste(Image.open(p).convert("RGB").resize((320, 569), Image.LANCZOS), (12 + i * 330, 6)); d.text((12 + i * 330, 580), "%s mean %.1f%% black %.1f%%" % (k, M[k][0], M[k][1]), fill=(20, 20, 30), font=F(15))
im.save(cfg["out"] + "/bar-cams-sheet-r3.png")
`;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true }); mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true });
  const ts = SHOTS.map((s, i) => i * 100), raw = (t) => `${WORK}/raw/s-${t.toFixed(2)}.png`, fin = (t) => `${WORK}/fin/f-${t.toFixed(2)}.png`;
  run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", ts.map((t) => t.toFixed(2)).join(","), "--dir", `${WORK}/raw`]);
  for (const t of ts) run("ffmpeg", ["-v", "error", "-y", "-i", raw(t), "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", fin(t)]);
  writeFileSync(`${WORK}/cfg.json`, JSON.stringify({ items: SHOTS.map((s, i) => [fin(ts[i]), s.id]), out: OUT })); writeFileSync(`${WORK}/m.py`, PY); run("python3", [`${WORK}/m.py`, `${WORK}/cfg.json`]);
}
