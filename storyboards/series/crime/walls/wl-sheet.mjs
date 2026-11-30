// Design sheet (v3, the detail pass) for The boy in the walls (SomeOnesCrime ep 5, Opus set design, 30 Nov 2026): the sets, props and
// people of tools/svg2d/lib/crime-walls.mjs at the camera presets of SHOTS.md (WL.CAMS). One panel per second; the same
// render path as the closet sheet (tools/svg2d/render.mjs stills in headless Chromium, the old-cel finish per still):
//   node storyboards/series/crime/walls/wl-sheet.mjs [sheet.jpg] [frame0.png]
//     (defaults: out/wl-sheet/design-sheet.jpg, out/wl-sheet/frame0.png)
//   WL_PRESETS=1 node storyboards/series/crime/walls/wl-sheet.mjs [contact.jpg]
//     (every preset of WL.SHOT_IDS at u = 0, 0.5, 1, raw, as one contact sheet; default out/wl-presets.jpg)
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as WL from "../../../../tools/svg2d/lib/crime-walls.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const PRESETS = !!process.env.WL_PRESETS;
const SHEET = [
  ["S01 frame 0: the gap, his face", () => WL.shot("S01", 0, 0)],
  ["S02 the knot hole goes dark", () => WL.shot("S02", 0.6, 3)],
  ["S03 kitchen, burnt toast, cat", () => WL.shot("S03", 0.45, 6)],
  ["S04 the vent, a pale shape", () => WL.shot("S04", 0.62, 9)],
  ["S05a the TV flips", () => WL.shot("S05a", 0.8, 11)],
  ["S05d PLANT: the empty hook", () => WL.shot("S05d", 1, 13)],
  ["S10b PAYOFF: his hatchet", () => WL.shot("S10b", 0.5, 30)],
  ["S07 under one quilt", () => WL.shot("S07", 0.7, 16)],
  ["S08 hall, the hatch", () => WL.shot("S08", 0.4, 19)],
  ["S10 THE MOMENT", () => WL.shot("S10", 1, 28)],
  ["S11 backing away", () => WL.shot("S11", 0.6, 32)],
  ["S12b out the window", () => WL.shot("S12b", 0.2, 35)],
  ["S13 police, torches", () => WL.shot("S13", 0.7, 38)],
  ["S15 the house, snow", () => WL.shot("S15", 0.5, 42)],
  ["S16 the ketchup message", () => WL.shot("S16", 1, 46)],
  ["S18 between the walls", () => WL.shot("S18", 0.45, 50)],
  ["S20 the next town", () => WL.shot("S20", 0.3, 54)],
  ["cast: standing", () => WL.lineup(0, { sc: 1.0 })],
  ["cast: poses", () => WL.lineup(0, { sc: 1.0, poses: { father: "up", older: "run", younger: "sit", boy: "hold", officer: "walk" }, who: [["father", 150, { e: { shock: 0.8, mouth: "o" } }], ["older", 360, { back: true, walk: 0.3 }], ["younger", 540], ["boy", 720], ["officer", 920, { walk: 0.6 }]] })],
];
const PRE = WL.SHOT_IDS.flatMap((id) => [0, 0.5, 1].map((u) => [`${id} u${u}`, () => WL.shot(id, u, u * 4)]));
export const PANELS = PRESETS ? PRE : SHEET;
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

// run as a script: render every panel, then finish + sheet (python3 + PIL + ffmpeg)
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const dir = PRESETS ? "out/wl-presets" : "out/wl-sheet", name = PRESETS ? "wl-presets" : "wl-sheet";
  let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/walls/wl-sheet.mjs", `out/${name}.mp4`, "--stills", PANELS.map((_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: process.env });
  if (r.status) process.exit(r.status);
  const out = process.argv[2] || (PRESETS ? "out/wl-presets.jpg" : `${dir}/design-sheet.jpg`), f0 = PRESETS ? "" : process.argv[3] || `${dir}/frame0.png`;
  const py = `
import re, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
labels, d, name, out, f0, fin = json.loads(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6] == "1"
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
W, H, COLS = (300, 533, 9) if fin else (216, 384, 9)
PAD, LAB = 6, 26
rows = (len(labels) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except Exception: font = ImageFont.load_default()
for i, lab in enumerate(labels):
    src = f"{d}/{name}-{i}.00.png"
    if fin and F:
        o = f"{d}/fin-{i}.png"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True); src = o
    im = Image.open(src).convert("RGB")
    if i == 0 and f0: im.save(f0)
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 3, y + 5), lab, fill=(242, 234, 210), font=font)
sheet.save(out, quality=88); print("wrote", out, sheet.size)
`;
  r = spawnSync("python3", ["-c", py, JSON.stringify(PANELS.map((p) => p[0])), dir, name, out, f0, PRESETS ? "0" : "1"], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
