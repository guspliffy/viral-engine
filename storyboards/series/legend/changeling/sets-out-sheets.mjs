// The Changeling: OUTSIDE views sheet (T2b). node storyboards/series/legend/changeling/sets-out-sheets.mjs [outDir/]   (default out/legend-changeling/sheets/)
// sets-outside.png (4 x 2 cells of 360x640, grade + vignette + grain ON):
//   row 1: rath (full frame, FH) | ratWindow (FH) | Sol ref 2 window crop | halfDoor (WW)
//   row 2: doorstep t=0 | Sol ref 5 | doorstep t=6 with the baby/hand slot boxes | ratWindow t=3 (the lights have walked)
// Prints a measuring line per cell: A8 mean luminance % and near-black % (<16 %). Deterministic: hash seeds + fixed t. One browser, stills only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-changeling/sheets/", WORK = `${OUT}work-out/`; mkdirSync(WORK, { recursive: true });
const REF = "storyboards/series/legend/changeling/ref/";
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const view = (fn, t, o = {}) => () => { CSO.resetIds(); const r = fn({}, t, o); return page(r.back + r.front + r.light + fin()); };
const CELLS = [
  { name: "rath FH t=1", f: view(CSO.rath, 1) },
  { name: "ratWindow FH t=1", f: view(CSO.ratWindow, 1) },
  { name: "ref 2 window crop", ref: { file: `${REF}changeling-2-frame0.jpg`, box: [520, 0, 941, 748] } },
  { name: "halfDoor WW t=1", f: view(CSO.halfDoor, 1) },
  { name: "doorstep DS t=0", f: view(CSO.doorstep, 0) },
  { name: "ref 5 doorstep", ref: { file: `${REF}changeling-5-step.jpg`, box: [0, 0, 941, 1672] } },
  { name: "doorstep t=6 + slots", f: view(CSO.doorstep, 6, { slots: true }) },
  { name: "ratWindow FH t=3", f: view(CSO.ratWindow, 3) },
];
const browser = await chromium.launch();
const meta = [];
for (let i = 0; i < CELLS.length; i++) {
  const c = CELLS[i];
  if (c.ref) { meta.push({ name: c.name, file: c.ref.file, box: c.ref.box, ref: true }); continue; }
  let svg; try { svg = c.f(); } catch (e) { console.log(`cell ${c.name} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = page(""); }
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(`${WORK}o${i}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close(); meta.push({ name: c.name, file: `${WORK}o${i}.png` });
}
await browser.close();
writeFileSync(`${WORK}meta.json`, JSON.stringify(meta));
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; meta = json.load(open("${WORK}meta.json")); cols = 4; rows = 2; G = 8
sh = Image.new("RGB", (G + cols * (360 + G), G + rows * (640 + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(sh)
for idx, m in enumerate(meta):
    im = Image.open(m["file"]).convert("RGB")
    if m.get("box"): im = im.crop(tuple(m["box"]))
    h = im.convert("L").histogram(); n = sum(h)
    mean = sum(k * v for k, v in enumerate(h)) / n / 2.55; nb = sum(h[:40]) / n * 100
    print("%-26s mean %5.1f %%  near-black %5.1f %%" % (m["name"], mean, nb))
    c, r = idx % cols, idx // cols; x, y = G + c * (360 + G), G + r * (640 + G + 16)
    if m.get("ref"):
        k = min(360 / im.width, 640 / im.height); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); cell = Image.new("RGB", (360, 640), (21, 16, 31)); cell.paste(im, (0, 0)); sh.paste(cell, (x, y))
    else: sh.paste(im.resize((360, 640), Image.LANCZOS), (x, y))
    d.text((x, y + 642), "%s  L %.0f%% nb %.0f%%" % (m["name"], mean, nb), fill=(40, 30, 60))
sh.save(O + "sets-outside.png")
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
