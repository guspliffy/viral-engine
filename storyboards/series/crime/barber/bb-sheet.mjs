// Design sheets for The Phantom Barber (SomeOnesCrime, Pascagoula 1942): the people, props and shots of
// tools/svg2d/lib/crime-barber.mjs, rendered through tools/svg2d/render.mjs stills (headless Chromium) + the old-cel
// finish per still, tiled with python3 + PIL. Labels sit OUTSIDE the frames (a strip above each one).
//   node storyboards/series/crime/barber/bb-sheet.mjs [v1] [outDir]
//     -> <outDir>/design-sheet-<v>.jpg  (the cast lineups, the head turn / tilt test, the key props, the slit screen)
//        <outDir>/frames-<v>.jpg        (every shot of BB.SHOT_IDS at u 0.5)
//        <outDir>/frame0-strip-<v>.jpg  (S01a at t 0, 0.3, 0.6, 1.0, 1.5 s: frame 0 moves inside 0.5 s)
//   outDir defaults to /mnt/project-files/videos/old-cartoon/crime-phantom-barber/design/
//   BB_ONLY=design|frames|frame0 renders one sheet; BB_MODE is set by the script for its own child renders.
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as BB from "../../../../tools/svg2d/lib/crime-barber.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const MODE = process.env.BB_MODE || "design";
const DESIGN = [
  ["Barber / girl A / girl B / nun", () => BB.lineup(0.4, { sc: 1.05, who: [["barber", 150, { shears: true }], ["girlA", 400], ["girlB", 620], ["nun", 880]] })],
  ["mother / twins (curl on, off)", () => BB.lineup(0.4, { sc: 1.15, who: [["mother", 170], ["twinG", 430], ["twinG", 640, { hx: { curl: false }, e: { mouth: "o", brow: -0.8 } }], ["twinB", 880]] })],
  ["couple / town men", () => BB.lineup(0.4, { sc: 0.95, who: [["husband", 120], ["wife", 330], ["man1", 540], ["man2", 760], ["man3", 970]] })],
  ["the Taylors (perm, chunk cut)", () => BB.lineup(0.4, { sc: 0.95, who: [["taylor", 120], ["taylor", 330, { hx: { chunk: true }, e: { mouth: "o", brow: -0.8 } }], ["mrTaylor", 550], ["dau2", 770], ["dau1", 960]] })],
  ["police / Dolan / bloodhound", () => BB.lineup(0.4, { sc: 0.95, who: [["police1", 130], ["police2", 370], ["dolan", 600, { hx: { glint: 0.7 } }], ["hound", 870]] })],
  ["turn + tilt test", () => BB.lineup(0.4, { sc: 0.95, who: [["girlA", 110, { headTilt: -18 }], ["mother", 300, { headTilt: 16, pose: "walk", walk: 0.3 }], ["barber", 510, { back: true }], ["dolan", 700, { turn: 0.62, headTilt: 10 }], ["nun", 860, { headTilt: -12, lean: 6 }], ["twinG", 1010, { headTilt: 14, pose: "reach", reach: [60, -360] }]] })],
  ["THE SHEARS", () => BB.propSheet(0, { kind: "shears" })],
  ["THE CURL on / off", () => BB.propSheet(0, { kind: "curl" })],
  ["THE BUNDLE", () => BB.propSheet(0, { kind: "bundle" })],
  ["IRON BAR silhouette / tag", () => BB.propSheet(0, { kind: "bar" })],
  ["CLOTH + hand poses", () => BB.propSheet(0, { kind: "cloth" })],
  ["the SANDY FOOTPRINT", () => BB.propSheet(0, { kind: "print" })],
  ["the SLIT SCREEN, morning (S07)", () => BB.shot("S07", 1, 3)],
  ["the SLIT SCREEN, night", () => BB.shot("S07", 0.8, 3, { mode: "night", G: { e: { blink: 1 } } })],
];
const FRAMES = BB.SHOT_IDS.map((id) => [id, () => BB.shot(id, 0.5, 1.45)]);
const F0 = [0, 0.3, 0.6, 1.0, 1.5].map((t) => [`S01a  t = ${t.toFixed(1)} s`, () => BB.shot("S01a", t / 2.9, t)]);
// BB_PROBE="S16b@0.9,S17@0.5,prop:bundle,tilt:25" renders just those (shot@u, prop:kind, or a head-tilt lineup) to <outDir>/probe-<v>.jpg (a look-and-fix aid)
const PROBE = (process.env.BB_PROBE || "").split(",").filter(Boolean).map((p) => { if (p.startsWith("prop:")) return [p, () => BB.propSheet(0, { kind: p.slice(5) })]; if (p.startsWith("tilt:")) { const d = +p.slice(5); return [p, () => BB.lineup(0.4, { sc: 1.15, who: [["girlA", 130, { headTilt: d }], ["mother", 350, { headTilt: -d, pose: "sit" }], ["husband", 580, { headTilt: d, lean: 5 }], ["barber", 800, { headTilt: -d }], ["twinG", 990, { headTilt: d * 0.7 }]] })]; } const [id, u = "0.5"] = p.split("@"); return [p, () => BB.shot(id, +u, 0.4 + 2.6 * +u)]; });
export const PANELS = MODE === "probe" ? PROBE : MODE === "frames" ? FRAMES : MODE === "frame0" ? F0 : DESIGN;
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const ver = process.argv[2] || "v1", outDir = process.argv[3] || "/mnt/project-files/videos/old-cartoon/crime-phantom-barber/design/";
  const SH = { design: [DESIGN, `design-sheet-${ver}.jpg`, 7, 330], frames: [FRAMES, `frames-${ver}.jpg`, 9, 300], frame0: [F0, `frame0-strip-${ver}.jpg`, 5, 400] };
  const py = `
import re, sys, json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
labels, d, name, out, COLS, W = json.loads(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
H = W * 16 // 9; PAD, LAB = 8, 30
rows = (len(labels) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except Exception: font = ImageFont.load_default()
for i, lab in enumerate(labels):
    src = f"{d}/{name}-{i}.00.png"; o = f"{d}/fin-{i}.png"
    if F: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True); src = o
    im = Image.open(src).convert("RGB")
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 3, y + 7), lab, fill=(242, 234, 210), font=font)
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out, quality=90); print("wrote", out, sheet.size)
`;
  if (PROBE.length) { for (const k of Object.keys(SH)) delete SH[k]; SH.probe = [PROBE, `probe-${ver}.jpg`, Math.min(6, PROBE.length), +(process.env.BB_W || 420)]; }
  for (const [mode, [P, file, cols, w]] of Object.entries(SH)) {
    if (process.env.BB_ONLY && process.env.BB_ONLY !== mode) continue;
    const dir = `out/bb-sheet/${mode}`, name = `bb-${mode}`;
    let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/barber/bb-sheet.mjs", `out/${name}.mp4`, "--stills", P.map((_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, BB_MODE: mode } });
    if (r.status) process.exit(r.status);
    r = spawnSync("python3", ["-c", py, JSON.stringify(P.map((p) => p[0])), dir, name, outDir + file, String(cols), String(w)], { stdio: "inherit" });
    if (r.status) process.exit(r.status);
  }
}
