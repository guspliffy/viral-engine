// The Tokoloshe: LOOK sheet (T1). node storyboards/series/legend/tokoloshe/look-sheet.mjs [out.png]   (default out/legend-tokoloshe/sheets/look.png)
// Top: one swatch row per M group (ROOM LIGHT YARD MORNING PEOPLE CREATURE) at threat -0.6 / 0 / 0.5 / 1 (each tile: base on top, tone stop below; label = group + threat).
// Bottom: one cell per light state (relief to drained: RELIEF MORNING LAMP NIGHT MOON YARD NEST DARK) = a grey test card + 4 key swatches under
// LK.mood(STATE) + LK.grade() + LK.vignette() + LK.grain(). Prints the mean L of each cell (must be >= 22 %). Sheet labels are not art.
// Deterministic: hash seeds only. One headless Chromium, setContent + screenshot (same path as the Changeling look sheet).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-tokoloshe/sheets/look.png"; mkdirSync(dirname(OUT), { recursive: true });
const { M, W } = LK;
const FONT = `font-family="sans-serif"`;

// groups = runs of M keys in table order, starting at these keys
const STARTS = [["ROOM", "ink"], ["LIGHT", "moon"], ["YARD", "sky"], ["MORNING", "nestHollow"], ["PEOPLE", "girlSkin"], ["CREATURE", "slate"]];
const all = Object.keys(M), GROUPS = STARTS.map(([g, k], i) => [g, all.slice(all.indexOf(k), i + 1 < STARTS.length ? all.indexOf(STARTS[i + 1][1]) : all.length)]);
const THREATS = [-0.6, 0, 0.5, 1];
// base keys of a group (a key with a T twin shows the tone below its base; lone keys show the base twice)
const bases = (ks) => ks.filter((k) => !(k.endsWith("T") && ks.includes(k.slice(0, -1))));

let y = 8, s = "";
const TW = 17, TH = 15, PER = Math.floor((W - 8) / (TW + 1));
for (const [g, ks] of GROUPS) {
  const bs = bases(ks);
  s += `<text x="8" y="${y + 14}" font-size="16" ${FONT} fill="#ffffff">${g}  (${ks.length} keys)</text>`; y += 22;
  for (const th of THREATS) {
    LK.mood(th);
    s += `<text x="8" y="${y + 11}" font-size="11" ${FONT} fill="#cfd8ff">threat ${th}</text>`; y += 14;
    for (let i = 0; i < bs.length; i += PER) {
      bs.slice(i, i + PER).forEach((k, j) => {
        const x = 4 + j * (TW + 1), t = M[k + "T"] ?? M[k];
        s += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="${M[k]}"/><rect x="${x}" y="${y + TH}" width="${TW}" height="${TH}" fill="${t}"/>`;
      });
      y += TH * 2 + 3;
    }
    y += 3;
  }
  y += 8;
}
// light-state cells: 4 x 2 grid of 270 x 480 (the lib's 1080 x 1920 picture scaled by .25)
const ORDER = ["RELIEF", "MORNING", "LAMP", "NIGHT", "MOON", "YARD", "NEST", "DARK"], CW = W / 4, CH = 480, CY = y + 6;
const cells = [];
ORDER.forEach((st, i) => {
  LK.mood(LK.STATE[st]);
  const cx = (i % 4) * CW, cy = CY + Math.floor(i / 4) * (CH + 30), H = LK.H;
  let c = `<rect width="${W}" height="${H}" fill="#8c8c8c"/>`;
  [["wall", "wallT", "earth", "mat"]].flat().forEach((k, j) => { c += `<rect x="${j * 270}" y="80" width="270" height="260" fill="${M[k]}"/>`; });
  for (let r = 0; r < 6; r++) c += `<rect x="${r * 180}" y="1500" width="180" height="300" fill="${["#202020", "#505050", "#808080", "#b0b0b0", "#d8d8d8", "#ffffff"][r]}"/>`;
  c += LK.lightBlobs(220, 1000, [330, 220, 120], M.lampPool, [0.1, 0.14, 0.2], 7, 0.8) + LK.grain(5) + LK.grade() + LK.vignette();
  cells.push({ st, x: cx, y: cy });
  s += `<svg x="${cx}" y="${cy}" width="${CW}" height="${CH}" viewBox="0 0 ${W} ${H}" overflow="hidden">${c}</svg>`
    + `<text x="${cx + 6}" y="${cy + CH + 18}" font-size="15" ${FONT} fill="#ffffff">${st}  threat ${LK.STATE[st]}</text>`;
});
LK.mood(0);
const HT = Math.ceil(CY + 2 * (CH + 30) + 6);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HT}" viewBox="0 0 ${W} ${HT}"><rect width="${W}" height="${HT}" fill="#15152B"/>${LK.defs()}${s}</svg>`;

const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: HT } });
await pg.setContent(`<body style="margin:0;background:#15152B">${svg}</body>`);
const png = await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: HT } });
writeFileSync(OUT, png);
// mean L (Rec.709 luma of sRGB, 0-100 %) of each cell, read back from the PNG in the page
const stats = await pg.evaluate(async ({ b64, cells, CW, CH }) => {
  const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
  const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const g = cv.getContext("2d"); g.drawImage(img, 0, 0);
  return cells.map((c) => { const d = g.getImageData(c.x, c.y, CW, CH).data; let t = 0; for (let i = 0; i < d.length; i += 4) t += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return { st: c.st, L: t / (d.length / 4) / 2.55 }; });
}, { b64: png.toString("base64"), cells, CW, CH });
await browser.close();
console.log(OUT);
let ok = true; for (const r of stats) { console.log(`${r.st.padEnd(8)} mean L ${r.L.toFixed(1)} %`); if (r.L < 22) ok = false; }
console.log(ok ? "PASS: mean L >= 22 % in every cell" : "FAIL: a cell is under 22 %");
