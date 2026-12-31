// Design sheet v2 for The Sodder children (SomeOnesCrime ep 6, Fable design, 30 Nov 2026): the sets, props and people of
// tools/svg2d/lib/crime-sodder.mjs at the camera presets of SHOTS.md (SD.CAMS). One panel per second, panel 0 = frame 0
// (S01a at t 0.5); render path = tools/svg2d/render.mjs stills in headless Chromium + the old-cel finish per still:
//   node storyboards/series/crime/sodder/sd-sheet.mjs [sheet.jpg] [frame0.png]
//     (defaults: out/sd-sheet/design-sheet.jpg, out/sd-sheet/frame0.png)
//   SD_PRESETS=1 node storyboards/series/crime/sodder/sd-sheet.mjs [contact.jpg]
//     (every preset of SD.SHOT_IDS at u = 0, 0.5, 1, raw, as one contact sheet; default out/sd-presets.jpg)
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { SD } from "../../../../tools/svg2d/lib/crime-sodder.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const PRESETS = !!process.env.SD_PRESETS;
const SHEET = [
  ["S01a frame 0: the dead line", () => SD.shot("S01a", 0, 0.5)],
  ["S01b the hook, no tone", () => SD.shot("S01b", 0.5, 1.5)],
  ["S02 the stairs burn", () => SD.shot("S02", 0.6, 3)],
  ["S02b the truck, the flame", () => SD.shot("S02b", 0.6, 3.5)],
  ["S03 George calls up", () => SD.shot("S03", 0.5, 5)],
  ["S03b George shouts", () => SD.shot("S03b", 0.5, 5.5)],
  ["S04 PLANT: Louis grins", () => SD.shot("S04", 0.9, 8)],
  ["S04b Betty lifts the doll", () => SD.shot("S04b", 0.7, 9)],
  ["S05 the five on the rug", () => SD.shot("S05", 0.4, 11)],
  ["S06 the phone rings", () => SD.shot("S06", 0.7, 14)],
  ["S07 a stranger laughs", () => SD.shot("S07", 0.6, 16)],
  ["S08b curtains open", () => SD.shot("S08b", 0.5, 18)],
  ["S10 awake, 1 a.m.", () => SD.shot("S10", 0.5, 21)],
  ["S11a a thud on the roof", () => SD.shot("S11a", 0.5, 23)],
  ["S13 smoke under the door", () => SD.shot("S13", 0.8, 26)],
  ["S14a out in the snow", () => SD.shot("S14a", 0.7, 28)],
  ["S15 the ladder is gone", () => SD.shot("S15", 0.8, 30)],
  ["S16 the truck will not start", () => SD.shot("S16", 0.5, 32)],
  ["S17 through the pane", () => SD.shot("S17", 0.6, 34)],
  ["S18 the barrel, frozen", () => SD.shot("S18", 0.6, 36)],
  ["S19 dawn, ash", () => SD.shot("S19", 0.5, 38)],
  ["S20 no bones", () => SD.shot("S20", 0.6, 40)],
  ["S21 the cut wire", () => SD.shot("S21", 0.5, 42)],
  ["S23 the stranger points", () => SD.shot("S23", 0.7, 44)],
  ["S24 faces in a car", () => SD.shot("S24", 0.5, 46)],
  ["S25 1968, the envelope", () => SD.shot("S25", 0.9, 50)],
  ["S26 the back of the photo", () => SD.shot("S26", 1, 53)],
  ["S27 PAYOFF: the same grin", () => SD.shot("S27", 0.8, 56)],
  ["S27m match cut: Louis, 9", () => SD.shot("S27m", 0.5, 57)],
  ["cast", () => SD.lineup(0, {})],
];
const PRE = SD.SHOT_IDS.flatMap((id) => [0, 0.5, 1].map((u) => [`${id} u${u}`, () => SD.shot(id, u, u * 4)]));
export const PANELS = PRESETS ? PRE : SHEET;
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

// run as a script: render every panel, then finish + sheet (python3 + PIL + ffmpeg)
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const dir = PRESETS ? "out/sd-presets" : "out/sd-sheet", name = PRESETS ? "sd-presets" : "sd-sheet";
  let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/sodder/sd-sheet.mjs", `out/${name}.mp4`, "--stills", PANELS.map((_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: process.env });
  if (r.status) process.exit(r.status);
  const out = process.argv[2] || (PRESETS ? "out/sd-presets.jpg" : `${dir}/design-sheet.jpg`), f0 = PRESETS ? "" : process.argv[3] || `${dir}/frame0.png`;
  const py = `
import re, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
labels, d, name, out, f0, fin = json.loads(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6] == "1"
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
W, H, COLS = (300, 533, 10) if fin else (216, 384, 9)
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
