// The Changeling: HEARTH + KITCHEN-SLIT sheets (T2c). node storyboards/series/legend/changeling/sets-hearth-sheets.mjs [outDir/]   (default out/legend-changeling/sheets/)
// sets-hearth.png      kitchenSlit, hearthIron, hearthCradle, flue: one 360x640 cell each, grade + vignette + grain ON, mean luminance + near-black share (A8) under each
// sets-hearth-vs-sol.png  kitchenSlit beside ref 3, hearthIron beside ref 4, same size (470 x 836)
// ONLY=name1,name2 renders only those views. Deterministic: hash seeds + fixed t. Stills only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as CSH from "../../../../tools/svg2d/lib/legend-changeling-sets-hearth.mjs";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-changeling/sheets/", WORK = `${OUT}work-hearth/`; mkdirSync(WORK, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const T = 0.4;
const CELLS = [
  ["kitchenSlit MK", "kitchenSlit", {}],
  ["hearthIron IR cold", "hearthIron", { threat: 0.8, heat: 24 }],
  ["hearthIron IR peak", "hearthIron", { threat: 0.95, heat: 28, candle: 0.9, over: (at) => CS.prop("scissors", at.iron.x + 70, at.iron.y + 20, 15, { heat: 28, hang: false, rot: 70, tl: 0.4 }, T) }],
  ["hearthCradle IR", "hearthCradle", {}],
  ["flue IR", "flue", {}],
];
const browser = await chromium.launch();
const meta = [];
for (let i = 0; i < CELLS.length; i++) {
  const [label, view, o] = CELLS[i];
  if (ONLY && !ONLY.includes(view)) { meta.push({ label, skipped: true }); continue; }
  let svg = ""; try { svg = CSH.view(view, T, o).svg; } catch (e) { console.log(`cell ${label} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  const file = `${WORK}c${i}.png`; writeFileSync(file, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close();
  writeFileSync(`${WORK}c${i}.svg`, svg); meta.push({ label, view, file });
}
await browser.close();
writeFileSync(`${WORK}meta.json`, JSON.stringify(meta));
const REF = "storyboards/series/legend/changeling/ref/";
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; meta = json.load(open("${WORK}meta.json")); G = 8
def a8(im):
    h = im.convert("L").histogram(); n = sum(h); return sum(k * v for k, v in enumerate(h)) / n / 2.55, sum(h[:int(0.16 * 255)]) / n * 100
live = [m for m in meta if not m.get("skipped")]
sh = Image.new("RGB", (G + len(meta) * (360 + G), G + 640 + G + 18), (236, 228, 242)); d = ImageDraw.Draw(sh)
for i, m in enumerate(meta):
    if m.get("skipped"): continue
    im = Image.open(m["file"]).convert("RGB"); mean, nb = a8(im); print("%-22s mean %5.1f %%  near-black(L<16%%) %5.1f %%" % (m["label"], mean, nb))
    x = G + i * (360 + G); sh.paste(im.resize((360, 640), Image.LANCZOS), (x, G)); d.text((x, G + 642), "%s  L %.0f%% nb %.1f%%" % (m["label"], mean, nb), fill=(40, 30, 60))
sh.save(O + "sets-hearth.png")
def find(v, label=None):
    for m in meta:
        if not m.get("skipped") and m["view"] == v and (label is None or m["label"] == label): return m
pairs = [("kitchenSlit", None, "changeling-3-jig.jpg"), ("hearthIron", "hearthIron IR peak", "changeling-4-iron.jpg")]
pairs = [(find(v, l), r) for v, l, r in pairs]; pairs = [(m, r) for m, r in pairs if m]
if pairs:
    w, h = 470, 836; vs = Image.new("RGB", (G + len(pairs) * 2 * (w + G), G + h + G), (236, 228, 242))
    for i, (m, r) in enumerate(pairs):
        vs.paste(Image.open(m["file"]).convert("RGB").resize((w, h), Image.LANCZOS), (G + i * 2 * (w + G), G)); vs.paste(Image.open("${REF}" + r).convert("RGB").resize((w, h), Image.LANCZOS), (G + (i * 2 + 1) * (w + G), G))
    vs.save(O + "sets-hearth-vs-sol.png")
`;
execFileSync("python3", ["-c", py], { stdio: "inherit" });
console.log("wrote", OUT + "sets-hearth.png", OUT + "sets-hearth-vs-sol.png");
