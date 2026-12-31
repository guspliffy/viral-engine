// The Adze: SETS sheets (T2). node storyboards/series/legend/adze/sets-sheets.mjs [outDir/]    (default out/legend-adze/sheets/)
// sets-room.png   the room in each framing (rows: wide, net, floor, corner) x light states (cols: LAMP, GLOW, FEED, FIRE, SMOKE), one 360x640 cell each, grade + vignette + grain ON
// sets-room2.png  the same four framings x TRUE, TORCH, DAWN, and the TORN net (cols)
// sets-props.png  every prop in each state on a mid-indigo ground + a ruler cell (1:1 px, bar = 1080 px)
// Prints a measuring line per room cell: mean luminance % (PIL 'L' / 2.55) and near-black % (L < 40, A8: mean >= 22 %, near-black <= 30 % at the deep-night state).
// Deterministic: hash seeds + fixed t. One browser, stills only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as AS from "../../../../tools/svg2d/lib/legend-adze-sets.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-adze/sheets/", WORK = `${OUT}work/`; mkdirSync(WORK, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
const STATES = ["LAMP", "GLOW", "FEED", "FIRE", "SMOKE"], STATES2 = ["TRUE", "TORCH", "DAWN"], VIEWS = ["wide", "net", "floor", "corner"];
const CELLS = [];
const add = (name, sheet, f) => CELLS.push({ name, sheet, f });
const TORCH = { wide: { x: 760, y: 1500, k: 4.7, rot: 10 }, net: { x: 820, y: 1500, k: 5, rot: 8 }, floor: { x: 700, y: 1600, k: 6, rot: 6 }, corner: { x: 700, y: 1700, k: 7, rot: 8 } };
for (const v of VIEWS) {
  for (const st of STATES) add(`${v} ${st}`, "room", () => { AS.resetIds(); const r = AS.room({}, 0.3, { view: v, light: st }); return page(r.back + r.front + r.light + LK.grade() + LK.vignette() + LK.grain(5)); });
  for (const st of STATES2) add(`${v} ${st}`, "room2", () => { AS.resetIds(); const r = AS.room({}, 0.3, { view: v, light: st, torch: st === "TORCH" ? TORCH[v] : null }); return page(r.back + r.front + r.light + LK.grade() + LK.vignette() + LK.grain(5)); });
  add(`${v} torn net, jar cracked`, "room2", () => { AS.resetIds(); const r = AS.room({}, 0.3, { view: v, light: "GLOW", net: "torn", jar: "cracked", jarAt: [130, 120] }); return page(r.back + r.front + r.light + LK.grade() + LK.vignette() + LK.grain(5)); });
}
// ---- room3: the four pieces the shot spec needs (S-FIX2): MISSING 1 custom view objects (D2B, X15 from SHOT-SPEC), 3 keyRibbon (shot 2b, u .3 / .7 / 1), 4 the root print on the fogged jar (shot 16, print 0 / .5 / 1)
const D2B = { C: [230, 168, 85], yaw: -5, pitch: 0, F: 900, cx: 540, cy: 1000 }, X15 = { C: [60, 145, 114], yaw: -90, pitch: 0, F: 1600, cx: 540, cy: 980 };
for (const u of [0.3, 0.7, 1]) add(`2b keyRibbon u ${u}`, "room3", () => { AS.resetIds(); const r = AS.room({}, 0.3, { view: D2B, light: "GLOW", net: false, glow: { x: 440, y: 960, r: 90 }, keyRibbon: { u, to: [440, 960], gather: u > 0.9 ? 0.6 : 0 } }); return page(r.back + r.front + r.light + LK.grade() + LK.vignette() + LK.grain(5)); });
for (const p of [0, 0.5, 1]) add(`16 jar fogged print ${p}`, "room3", () => { AS.resetIds(); const r = AS.room({}, 0.3, { view: X15, light: "GLOW", net: false, pool: false }); LK.mood(LK.STATE.GLOW); return page(r.back + AS.prop("jar", 540, 1620, 46, { state: "fogged", glow: 0.6, print: p, printAt: [0.4, -8] }, 0.3) + r.front + r.light + LK.grade() + LK.vignette() + LK.grain(5)); });
// ---- props sheet: 1800 x 1500 at 1:1; cells 300 x 300 (label under); k per prop so it is about 200 px tall
const PCELLS = [
  ["jar clear +grass +cord", "jar", { glow: 0 }, 9], ["jar glow", "jar", { glow: 1 }, 9], ["jar fogged", "jar", { state: "fogged", glow: 0.6 }, 9], ["jar cracked", "jar", { state: "cracked", glow: 0.8 }, 9], ["shards", "shards", {}, 7], ["jar X scale", "jar", { glow: 1 }, 14],
  ["bowl full", "bowl", { oil: 1 }, 14], ["bowl empty", "bowl", { oil: 0 }, 14], ["coconut whole", "coconut", {}, 18], ["coconut cracked", "coconut", { state: "cracked" }, 18], ["lamp lit (flame .45)", "lamp", { flame: 0.45 }, 12], ["lamp flame 1, close", "lamp", { flame: 1, close: true }, 12],
  ["lamp out", "lamp", { flame: 0, lit: false }, 12], ["lamp smashed run .5", "lampSmash", { run: 0.5, flame: 0.5 }, 3.4], ["lamp smashed run 1 + fire", "lampSmash", { run: 1, flame: 1 }, 3.4], ["lamp smashed, no fire", "lampSmash", { run: 1, flame: 0 }, 3.4], ["water pot", "pot", {}, 3.2], ["small pot", "smallPot", {}, 5.5],
  ["ash pile", "ashPile", { w: 40 }, 5], ["ash + green spark", "ashPile", { w: 40, spark: 1 }, 5], ["ash basket", "ashBasket", { ash: 1 }, 9], ["broom", "broom", {}, 3.6], ["torch lit", "torch", { flame: 1 }, 2.4], ["torch low", "torch", { flame: 0.4 }, 2.4],
];
const OFF = { jar: [0, 0.4], shards: [0, 0.3], bowl: [0, 0.3], lamp: [0, 0.4], lampSmash: [0.25, 0.3], pot: [0, 0.2], ashBasket: [0, 0.2], torch: [0, 0.5] };
function propSheet() {
  AS.resetIds(); LK.mood(0); const M = LK.M; let body = "";
  PCELLS.forEach(([label, kind, st, k], i) => {
    const cx = (i % 6) * 300, cy = Math.floor(i / 6) * 330, ox = cx + 150, oy = cy + 270;
    body += `<rect x="${cx + 3}" y="${cy + 3}" width="294" height="324" fill="${M.wall}" stroke="${M.wallL}" stroke-width="2"/><path d="M${cx + 3},${cy + 276} H${cx + 297}" stroke="${M.floorL}" stroke-width="2"/>` + AS.prop(kind, ox + (kind === "lampSmash" ? 90 : 0), oy - (kind === "torch" ? 0 : 0), k, st, 0.4) + `<text x="${cx + 8}" y="${cy + 318}" font-size="16" font-family="sans-serif" fill="${M.net}">${label} k${k}</text>`;
  });
  // ruler cell: 1:1 px, bar = 1080 px; the jar at W, M, C scale next to it
  const ry = 1500; body += `<rect x="0" y="1320" width="1800" height="480" fill="${M.wallT}"/><path d="M20,${ry + 100} H1100" stroke="${M.net}" stroke-width="3"/>`;
  for (let x = 0; x <= 1080; x += 100) body += `<path d="M${20 + x},${ry + 100} v${x % 500 ? 14 : 26}" stroke="${M.net}" stroke-width="2"/><text x="${14 + x}" y="${ry + 142}" font-size="14" font-family="sans-serif" fill="${M.net}">${x}</text>`;
  body += `<text x="20" y="${ry + 20}" font-size="16" font-family="sans-serif" fill="${M.net}">ruler: bar = 1080 px (frame width) at 1:1; jar at W 4.7 / M 9 / C 22 px/u (13 x 20 u); 1 u = 1 cm</text>`;
  [4.7, 9, 22].forEach((k, j) => { body += AS.prop("jar", [1200, 1330, 1560][j], 1780, k, { glow: 1 }, 0); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1800" viewBox="0 0 1800 1800"><rect width="1800" height="1800" fill="${M.wallL}"/>${LK.defs()}${body}</svg>`;
}
const browser = await chromium.launch();
const shot = async (svg, file, w = 1080, h = 1920) => { const pg = await browser.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`); writeFileSync(file, await pg.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await pg.close(); };
const meta = [];
for (let i = 0; i < CELLS.length; i++) {
  if (ONLY && !ONLY.includes(CELLS[i].name.split(" ")[0]) && !ONLY.includes(CELLS[i].name)) { meta.push({ ...CELLS[i], skipped: true }); continue; }
  let svg; try { svg = CELLS[i].f(); } catch (e) { console.log(`cell ${CELLS[i].name} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = page(""); }
  await shot(svg, `${WORK}c${i}.png`); meta.push({ name: CELLS[i].name, sheet: CELLS[i].sheet, file: `${WORK}c${i}.png` });
}
if (!ONLY || ONLY.includes("props")) await shot(propSheet(), `${OUT}sets-props.png`, 1800, 1800);
await browser.close();
writeFileSync(`${WORK}meta.json`, JSON.stringify(meta));
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; meta = json.load(open("${WORK}meta.json"))
def sheet(name, cols, rows):
    cells = [m for m in meta if m.get("sheet") == name and not m.get("skipped")]
    if not cells: return
    G = 8; sh = Image.new("RGB", (G + cols * (360 + G), G + rows * (640 + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for m in meta:
        if m.get("sheet") != name or m.get("skipped"): continue
        im = Image.open(m["file"]).convert("RGB"); h = im.convert("L").histogram(); n = sum(h)
        mean = sum(k * v for k, v in enumerate(h)) / n / 2.55; nb = sum(h[:40]) / n * 100
        print("%-26s mean %5.1f %%  near-black %5.1f %%" % (m["name"], mean, nb))
        idx = [x["name"] for x in meta if x.get("sheet") == name].index(m["name"]); c, r = idx % cols, idx // cols
        x, y = G + c * (360 + G), G + r * (640 + G + 16)
        sh.paste(im.resize((360, 640), Image.LANCZOS), (x, y)); d.text((x, y + 642), "%s  L %.0f%% nb %.0f%%" % (m["name"], mean, nb), fill=(40, 30, 60))
    sh.save(O + "sets-" + name + ".png")
sheet("room", 5, 4); sheet("room2", 4, 4); sheet("room3", 3, 2)
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
