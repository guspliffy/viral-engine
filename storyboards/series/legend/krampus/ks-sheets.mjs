// Krampus legend: design sheets for the sets lib (tools/svg2d/lib/legend-krampus-sets.mjs). One browser, one pass, deterministic.
//   node storyboards/series/legend/krampus/ks-sheets.mjs [outDir] [version]
// writes sets-sheet-vN.jpg (every set in each light state, 360x640 cells, labels under), sets-phone-vN.jpg (the same cells, no labels),
// frame0-set-vN.png (set 1 at t = 0, 1080x1920) and props-sheet-vN.jpg; prints mean luminance + near-black % of each cell
// (Rec.709 luma of the sRGB pixels; near-black = luma < 10 %). Night rule: mean 22-40 %, near-black <= 30 %.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";
const require = createRequire(new URL("../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design", V = process.argv[3] || "v2", T0 = 1.0;
mkdirSync(OUT, { recursive: true });
// Fable's check (FABLE-CHECK.md), SETS items: DONE / OPEN, printed under the labelled sheets
const STATUS = JSON.parse(readFileSync(new URL("./ks-status.json", import.meta.url), "utf8"));
const CW = 360, CH = 640, GAP = 12, LAB = 46, COLS = 7;
// the cells: [set, state label, fn, st, vignette, night (counts for the night rule)]
const CELLS = [];
for (const [id, S] of Object.entries(K.SETS)) for (const [sn, st] of Object.entries(S.states)) CELLS.push({ id, name: S.name, state: sn, fn: S.fn, st, night: !(S.name === "stube" && sn === "warm") && !(S.name === "frontStep" && (sn === "morning" || sn === "collar")) });
const txt = (x, y, s, sz = 15, w = 400, fill = "#2a2238") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
const cellSvg = (c, x, y) => { const cam = K.CAM[c.name] || K.CAM.cutaway, r = c.fn(cam, T0, c.st); return `<svg x="${x}" y="${y}" width="${CW}" height="${CH}" viewBox="0 0 1080 1920" overflow="hidden"><rect width="1080" height="1920" fill="#000"/>${r.svg}${K.vignette(0.3)}${K.grade()}</svg>`; };
const pos = (i, lab) => ({ x: GAP + (i % COLS) * (CW + GAP), y: GAP + Math.floor(i / COLS) * (CH + GAP + (lab ? LAB : 0)) });
const rows = Math.ceil(CELLS.length / COLS);
const browser = await chromium.launch();
async function shot(svgInner, w, h, file) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<body style="margin:0;background:#15101f"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${K.defs()}${svgInner}</svg></body>`);
  writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
}
const jpg = (png, out) => { execFileSync("convert", [png, "-quality", "88", out]); };
K.resetIds();
// 1. sets sheet (labels) + 2. phone sheet (no labels)
const SB = 24 * STATUS.length + 30;
{ const w = GAP + COLS * (CW + GAP), h = GAP + rows * (CH + GAP + LAB) + SB;
  let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>` + STATUS.map((l, i) => txt(GAP, GAP + rows * (CH + GAP + LAB) + 20 + i * 24, l, 15, l.startsWith("Fable") ? 700 : 400, l.includes("OPEN") ? "#8a1a2a" : "#1f4a2a")).join(""); CELLS.forEach((c, i) => { const p = pos(i, 1); b += cellSvg(c, p.x, p.y) + txt(p.x, p.y + CH + 20, `SET ${c.id} ${c.name} - ${c.state}${c.night ? "" : " (warm)"}`, 14, 700) + txt(p.x, p.y + CH + 38, `t ${T0} s, ${c.fn === K.cutaway ? "threat " + (c.st.threat ?? 0.3) : ""}`, 12, 400, "#4a3f5a"); });
  await shot(b, w, h, `${OUT}/sets-sheet-${V}.png`);
  const hp = GAP + rows * (CH + GAP); let b2 = `<rect width="${w}" height="${hp}" fill="#15101f"/>`; CELLS.forEach((c, i) => { const p = pos(i, 0); b2 += cellSvg(c, p.x, p.y); });
  await shot(b2, w, hp, `${OUT}/sets-phone-${V}.png`); }
// 3. frame 0: set 1 at t = 0, full size
{ K.resetIds(); const r = K.cutaway(K.CAM.cutaway, 0, {}); await shot(`${r.svg}${K.vignette(0.3)}${K.grade()}`, 1080, 1920, `${OUT}/frame0-set-${V}.png`); }
// 4. props sheet (hero size on paper cells): only the props SETS owns (item 10); the chain, collar, Kraxe, bells (rusty / costume), mitten, crozier, book, plaster and costume rods are drawn by their owners
{ const PC = [
    ["gold Rute on the wall (ribbon)", "#8a4a2a", (g) => K.goldRute(g.x, g.y + 395, 3.2, {})],
    ["Advent wreath, ONE candle lit", "#8a4a2a", (g) => K.wreath(g.x, g.y + 250, 1.5, { flame: 0.3, t: 1 })],
    ["Grandma's vase: shards + pale ring", "#8a4a2a", (g) => K.vaseShards(g.x - 90, g.y + 220, 9, { ring: 1 })],
    ["newel cowbell (brass, 12 cm)", "#3a2230", (g) => K.newelBell(g.x, g.y + 100, 14)],
    ["tiled stove, blue rosettes", "#3a2230", (g) => K.stove(g.x - 120, g.y + 90, 1.6, {})],
    ["Fini's crayon drawing (flat)", "#8a4a2a", (g) => K.drawing(g.x, g.y + 215, 11)],
    ["Fini's knitted rabbit", "#cdbfe0", (g) => K.rabbit(g.x, g.y + 300, 2.4)],
    ["hoofprints: hollows, shade on the moon side, lit far rim", "#c8b8f0", (g) => K.hoofprints(g.x, g.y + 380, 3.2, { n: 3, stride: 60, shrink: 0.4, snow: "#e8e0fa", snowS: "#7a64b8" })],
  ];
  const pcw = 360, pch = 420, cols = 4, w = GAP + cols * (pcw + GAP), h = GAP + Math.ceil(PC.length / cols) * (pch + GAP + 30) + 24 * STATUS.length + 30;
  K.resetIds(); let b = `<rect width="${w}" height="${h}" fill="#ece4f2"/>` + STATUS.map((l, i) => txt(GAP, GAP + Math.ceil(PC.length / cols) * (pch + GAP + 30) + 20 + i * 24, l, 15, l.startsWith("Fable") ? 700 : 400, l.includes("OPEN") ? "#8a1a2a" : "#1f4a2a")).join("");
  PC.forEach(([label, bg, f], i) => { const x = GAP + (i % cols) * (pcw + GAP), y = GAP + Math.floor(i / cols) * (pch + GAP + 30); b += `<svg x="${x}" y="${y}" width="${pcw}" height="${pch}" viewBox="0 0 ${pcw} ${pch}" overflow="hidden"><rect width="${pcw}" height="${pch}" fill="${bg}"/>${f({ x: pcw / 2, y: 0 })}</svg>` + txt(x, y + pch + 20, label, 12, 700); });
  await shot(b, w, h, `${OUT}/props-sheet-${V}.png`); }
await browser.close();
// luminance of every cell (from the phone sheet), then the jpgs
const w = GAP + COLS * (CW + GAP);
const py = `
from PIL import Image
im = Image.open("${OUT}/sets-phone-${V}.png").convert("RGB")
import json
cells = json.loads('${JSON.stringify(CELLS.map((c, i) => ({ l: `SET ${c.id} ${c.name} ${c.state}`, night: c.night, ...pos(i, 0) })))}')
for c in cells:
    cr = im.crop((c["x"], c["y"], c["x"] + ${CW}, c["y"] + ${CH})).convert("RGB")
    px = list(cr.getdata()); L = [(0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 for r, g, b in px]
    print("%-28s %s mean %5.1f %%  near-black %5.1f %%" % (c["l"], "night" if c["night"] else "warm ", 100 * sum(L) / len(L), 100 * sum(1 for v in L if v < 0.10) / len(L)))
`;
console.log(execFileSync("python3", ["-I", "-c", py], { encoding: "utf8" }));
for (const f of ["sets-sheet", "sets-phone", "props-sheet"]) jpg(`${OUT}/${f}-${V}.png`, `${OUT}/${f}-${V}.jpg`);
console.log("wrote", OUT);
