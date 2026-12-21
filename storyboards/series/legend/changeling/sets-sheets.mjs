// The Changeling: SETS sheets (T2a). node storyboards/series/legend/changeling/sets-sheets.mjs [outDir/]   (default out/legend-changeling/sheets/)
// sets-interior.png  the 10 interior views, one 360x640 cell each, grade + vignette + grain ON, mean luminance + near-black % (A8) under each
// props.png          the section 4 props at M / X scale on a mid-indigo ground, beside ref crops (ref 2, 3, 4)
// light.png          cradleNight at NF EM MO FH MK + the iron strip 22-30 (hearthIron, scissors + candle burn per shot)
// sets-missing.png   (4 Dec, M5 M6 M7 M10) egg lying + at grip size (k 9.5 / 10.5 beside two eggshell halves) | hearthIron + hearthCradle with a MARKER dot at at.coals (marker on this sheet only; cold iron lying there)
//                    | cradle hoodOpen 0 / .5 / 1 + the full cradleNight view at 1 | halfDoor dawn (threat -.8) lower 0 / .5 / 1 + the legacy day halfDoor. Always rendered (about 12 stills).
// ONLY=name1,name2 renders only those cells (prints the A8 line of every cell it renders). Deterministic: hash seeds + fixed t. One browser, stills only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as CSH from "../../../../tools/svg2d/lib/legend-changeling-sets-hearth.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-changeling/sheets/", WORK = `${OUT}work/`; mkdirSync(WORK, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const CELLS = []; const add = (name, sheet, f) => CELLS.push({ name, sheet, f });
const V = (name, o = {}, t = 0.4) => () => { CS.resetIds(); return CS.view(name, t, o).svg; };
// ---- interior
add("cradleNight NF", "interior", V("cradleNight", { fingers: 1 }));
add("chairWide EM shadows", "interior", V("chairWide", { light: "EM", shadows: 1, rock: 6, ember: 0.3 }));
add("latch EM", "interior", V("latch", { fingers: 1, latch: 0.6 }));
add("dogCorner FH", "interior", V("dogCorner"));
add("bedroom MK", "interior", V("bedroom"));
add("kitchenSlit MK", "interior", V("kitchenSlit"));
add("morning MO", "interior", V("morning", { threat: 0.3 }));
add("hearthIron IR", "interior", V("hearthIron", { threat: 0.8, over: (at) => CS.prop("scissors", at.hearth.x + 140, at.hearth.y + 40, 14, { heat: 25, hang: false, rot: 70 }, 0.4) }));
add("hearthCradle IR", "interior", V("hearthCradle"));
add("flue IR", "interior", V("flue"));
// ---- light: cradleNight at 5 states, then the iron strip 22-30
for (const [l, o] of [["NF", {}], ["EM", { ember: 0.5, shadows: 1 }], ["MO", { threat: 0.3 }], ["FH", {}], ["MK", {}]]) add(`cradleNight ${l}`, "light", V("cradleNight", { light: l, fingers: l === "NF" ? 1 : 0, ...o }));
const BURN = { 22: 0, 23: 0.5, 24: 0.55, 25: 0.6, 26: 0.65, 27: 0.9, 28: 0.92, 29: 0.94, 30: 0.95 };
for (let st = 22; st <= 30; st++) add(`iron ${st}`, "light", V("hearthIron", { threat: LK.clamp(0.6 + (st - 22) * 0.045, 0.6, 0.95), candle: BURN[st], over: (at) => CS.prop("scissors", 700, 1050, 15, { heat: st, hang: false, rot: 70, tl: 0.8 }, 0.4) }));
// ---- props: cell 360 x 400, 6 columns
const PC = [["cradle k4 (W 5 / M 9.5 / X 16)", "cradle", { turn: 0 }, 3.8, [180, 330]], ["scissors k14 turn 0", "scissors", { turn: 0 }, 14, [180, 150]], ["scissors k14 turn 55", "scissors", { turn: 55 }, 14, [180, 150]], ["scissors k14 turn 85", "scissors", { turn: 85 }, 14, [180, 150]], ["thread + knots k18", "thread", { len: 8, knot: 2 }, 18, [180, 60]],
  ["eggshells 2x6 on griddle k5", "eggshells", {}, 5, [180, 220]], ["eggshell k24", "eggshell", {}, 24, [180, 250]], ["candle burn 0 k12", "candle", { burn: 0 }, 12, [180, 360]], ["candle burn .5 k12", "candle", { burn: 0.5 }, 12, [180, 360]], ["candle burn 1 k12", "candle", { burn: 1 }, 12, [180, 360]], ["tongs k5", "tongs", {}, 5, [180, 100]], ["turf 9 sods k8", "turf", { count: 9 }, 8, [180, 330]],
  ["plates 3/2 k5", "plates", {}, 5, [180, 330]], ["latch lift 0 k18", "latch", { lift: 0 }, 18, [100, 200]], ["latch lift 1 k18", "latch", { lift: 1 }, 18, [100, 200]], ["crane + pot k4", "crane", {}, 4, [300, 60]], ["crock k16", "crock", {}, 16, [180, 320]], ["jug tipped + spill k14", "jug", { tipped: true }, 14, [260, 250]],
  ["chair k3.4", "chair", {}, 3.4, [180, 380]], ["horseshoe k16", "horseshoe", {}, 16, [180, 100]], ["rush cross k14", "rushcross", {}, 14, [180, 200]], ["mending basket k14", "basket", {}, 14, [180, 300]],
  ["iron 22 cold k12", "scissors", { heat: 22, hang: false, rot: 70 }, 12, [180, 100]], ["iron 25 k12", "scissors", { heat: 25, hang: false, rot: 70 }, 12, [180, 100]], ["iron 26 k12", "scissors", { heat: 26, hang: false, rot: 70 }, 12, [180, 100]], ["iron 28 peak k12", "scissors", { heat: 28, hang: false, rot: 70 }, 12, [180, 100]], ["iron 30 cooling k12", "scissors", { heat: 30, tl: 0.9, hang: false, rot: 70 }, 12, [180, 100]]];
function propSheet() {
  CS.resetIds(); LK.mood(0.3); const M = LK.M; let body = "";
  PC.forEach(([label, kind, st, k, o], i) => { const cx = (i % 6) * 360, cy = Math.floor(i / 6) * 400;
    body += `<rect x="${cx + 3}" y="${cy + 3}" width="354" height="394" fill="${M.wall}" stroke="${M.wallS}" stroke-width="2"/>` + CS.prop(kind, cx + o[0], cy + o[1], k, st, 0.4) + `<text x="${cx + 8}" y="${cy + 388}" font-size="15" font-family="sans-serif" fill="${M.moonS}">${label}</text>`; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="2000" viewBox="0 0 2160 2000"><rect width="2160" height="2000" fill="${M.floor}"/>${LK.defs()}${body}</svg>`;
}
const browser = await chromium.launch();
const shot = async (svg, file, w = 1080, h = 1920) => { const pg = await browser.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`); writeFileSync(file, await pg.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await pg.close(); };
const meta = [];
for (let i = 0; i < CELLS.length; i++) {
  if (ONLY && !ONLY.includes(CELLS[i].name.split(" ")[0]) && !ONLY.includes(CELLS[i].name)) { meta.push({ ...CELLS[i], skipped: true }); continue; }
  let svg; try { svg = CELLS[i].f(); } catch (e) { console.log(`cell ${CELLS[i].name} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = ""; }
  await shot(svg, `${WORK}c${i}.png`); meta.push({ name: CELLS[i].name, sheet: CELLS[i].sheet, file: `${WORK}c${i}.png` });
}
await shot(propSheet(), `${WORK}props-raw.png`, 2160, 2000);
// ---- sets-missing.png: M5 egg, M6 hoodOpen, M7 halfDoor lower/upper, M10 at.coals (marker dot only here)
{
  const pg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
  const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
  const marker = (at) => `<circle cx="${at.coals.x}" cy="${at.coals.y}" r="14" fill="#00ff66" stroke="#000" stroke-width="4"/><path d="M${at.coals.x - 40},${at.coals.y}H${at.coals.x + 40}M${at.coals.x},${at.coals.y - 40}V${at.coals.y + 40}" stroke="#00ff66" stroke-width="3"/>`;
  const hv = (v, o) => () => { const r = CSH.views[v](0.4, { ...o, over: (at) => CS.prop("scissors", at.coals.x, at.coals.y, at.coals.k, { heat: 22, hang: false, rot: 70 }, 0.4) + marker(at) }); return r.svg; };
  const door = (o) => () => { CSO.resetIds(); const r = CSO.halfDoor({}, 1, o); return pg(r.back + r.front + r.light + fin()); };
  const prop = (kind, st, k, ox, oy, extra = "", th = 0.3) => () => { CS.resetIds(); LK.mood(th); const M = LK.M; return pg(`<rect width="1080" height="1920" fill="${M.floor}"/><rect x="40" y="40" width="1000" height="1840" fill="${M.wall}" stroke="${M.wallS}" stroke-width="6"/>` + CS.prop(kind, ox, oy, k, st, 0.4) + extra); };
  const eggRow = () => { CS.resetIds(); LK.mood(0.3); const M = LK.M; const half = (x, y, k, r) => `<g transform="rotate(${r} ${x} ${y - 1.8 * k})">${CS.prop("eggshell", x, y, k, { seed: 3 })}</g>`;
    return pg(`<rect width="1080" height="1920" fill="${M.floor}"/><rect x="40" y="40" width="1000" height="1840" fill="${M.wall}" stroke="${M.wallS}" stroke-width="6"/>` + CS.prop("egg", 300, 700, 9.5, {}, 0.4) + CS.prop("egg", 700, 700, 10.5, { rot: 25 }, 0.4) + half(300, 1000, 9.5, 0) + half(300 + 5.2 * 9.5, 1000, 9.5, 180) + CS.prop("egg", 300, 1300, 9.5, { seed: 4 }, 0.4) + CS.prop("egg", 460, 1300, 9.5, { seed: 5, rot: -15 }, 0.4)); };
  const MC = [["egg lying k40", prop("egg", {}, 40, 540, 1000)], ["egg k9.5 / 10.5 + shell halves", eggRow],
    ["hearthIron coals marker", hv("hearthIron", { threat: 0.8, candle: 0.5 })], ["hearthCradle coals marker", hv("hearthCradle", {})],
    ["cradle hoodOpen 0", prop("cradle", { hoodOpen: 0 }, 9, 540, 1500, "", 0.3)], ["cradle hoodOpen .5", prop("cradle", { hoodOpen: 0.5 }, 9, 540, 1500)], ["cradle hoodOpen 1", prop("cradle", { hoodOpen: 1 }, 9, 540, 1500)], ["cradleNight hoodOpen 1", V("cradleNight", { hoodOpen: 1, fingers: 0 })],
    ["halfDoor dawn lower 0", door({ threat: -0.8, lower: 0 })], ["halfDoor dawn lower .5", door({ threat: -0.8, lower: 0.5 })], ["halfDoor dawn lower 1", door({ threat: -0.8, lower: 1 })], ["halfDoor day (as is)", door({})]];
  const mm = [];
  for (let i = 0; i < MC.length; i++) { let svg; try { svg = MC[i][1](); } catch (e) { console.log(`missing cell ${MC[i][0]} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = ""; } await shot(svg, `${WORK}m${i}.png`); mm.push({ name: MC[i][0], file: `${WORK}m${i}.png` }); }
  writeFileSync(`${WORK}meta-missing.json`, JSON.stringify(mm));
}
await browser.close();
writeFileSync(`${WORK}meta.json`, JSON.stringify(meta));
const REF = "storyboards/series/legend/changeling/ref/";
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; meta = json.load(open("${WORK}meta.json"))
def sheet(name, cols, rows, out):
    G = 8; sh = Image.new("RGB", (G + cols * (360 + G), G + rows * (640 + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(sh); idx = 0
    for m in meta:
        if m.get("sheet") != name: continue
        c, r = idx % cols, idx // cols; idx += 1
        if m.get("skipped"): continue
        im = Image.open(m["file"]).convert("RGB"); h = im.convert("L").histogram(); n = sum(h)
        mean = sum(k * v for k, v in enumerate(h)) / n / 2.55; nb = sum(h[:40]) / n * 100
        print("%-26s mean %5.1f %%  near-black(L<16%%) %5.1f %%" % (m["name"], mean, sum(h[:int(0.16*255)]) / n * 100))
        x, y = G + c * (360 + G), G + r * (640 + G + 16)
        sh.paste(im.resize((360, 640), Image.LANCZOS), (x, y)); d.text((x, y + 642), "%s  L %.0f%% nb %.1f%%" % (m["name"], mean, sum(h[:int(0.16*255)]) / n * 100), fill=(40, 30, 60))
    sh.save(O + out)
sheet("interior", 5, 2, "sets-interior.png"); sheet("light", 7, 2, "light.png")
mm = json.load(open("${WORK}meta-missing.json")); ms = Image.new("RGB", (8 + 4 * 368, 8 + 3 * 664), (236, 228, 242)); md = ImageDraw.Draw(ms)
for i, m in enumerate(mm):
    x, y = 8 + (i % 4) * 368, 8 + (i // 4) * 664
    ms.paste(Image.open(m["file"]).convert("RGB").resize((360, 640), Image.LANCZOS), (x, y)); md.text((x, y + 644), m["name"], fill=(40, 30, 60))
ms.save(O + "sets-missing.png")
pr = Image.open("${WORK}props-raw.png").convert("RGB")
refs = [("ref2 cradle", "changeling-2-frame0.jpg", (60, 280, 880, 1650)), ("ref2 scissors", "changeling-2-frame0.jpg", (360, 390, 600, 580)), ("ref4 shells", "changeling-4-iron.jpg", (390, 350, 790, 430)), ("ref4 iron", "changeling-4-iron.jpg", (320, 780, 570, 900)), ("ref3 dresser", "changeling-3-jig.jpg", (400, 230, 670, 460)), ("ref3 table", "changeling-3-jig.jpg", (400, 1230, 870, 1380)), ("ref4 shelf", "changeling-4-iron.jpg", (0, 0, 360, 260)), ("ref2 window", "changeling-2-frame0.jpg", (540, 0, 941, 360))]
W2 = 2160; sh = Image.new("RGB", (W2, 2000 + 420), (40, 36, 80)); sh.paste(pr, (0, 0)); d = ImageDraw.Draw(sh)
x = 6
for lab, f, box in refs:
    im = Image.open("${REF}" + f).convert("RGB").crop(box); s = min(260 / im.width, 380 / im.height) if im.height > im.width else min(260 / im.width, 380 / im.height); im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s)))); sh.paste(im, (x, 2010)); d.text((x, 2400), lab, fill=(236, 228, 242)); x += 270
sh.save(O + "props.png")
# side by side with Sol: ours (left) / ref (right), same size 360 x 640
pairs = [("cradleNight NF", "changeling-2-frame0.jpg"), ("kitchenSlit MK", "changeling-3-jig.jpg"), ("hearthIron IR", "changeling-4-iron.jpg")]
vs = Image.new("RGB", (8 + 3 * (720 + 16), 640 + 16), (236, 228, 242))
for i, (nm, rf) in enumerate(pairs):
    m = [m for m in meta if m["name"] == nm and not m.get("skipped")]
    if not m: continue
    vs.paste(Image.open(m[0]["file"]).convert("RGB").resize((360, 640), Image.LANCZOS), (8 + i * 736, 8))
    vs.paste(Image.open("${REF}" + rf).convert("RGB").resize((360, 640), Image.LANCZOS), (8 + i * 736 + 360, 8))
vs.save(O + "sets-vs-sol.png")
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
