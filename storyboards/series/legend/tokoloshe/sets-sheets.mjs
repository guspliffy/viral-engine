// The Tokoloshe: SETS sheet (T2a). node storyboards/series/legend/tokoloshe/sets-sheets.mjs [out.png]   (default out/legend-tokoloshe/sheets/sets-a.png)
// Each cell = one view in one light state, rendered FULL SIZE (1080 x 1920: lib back -> front -> light, then LK.grade, LK.vignette, LK.grain) to
// <out dir>/sets-a/<cell>.png, measured there (mean L = Rec.709 luma of sRGB 0-100 %, near-black = luma < 10 % of the pixels; guide A8: L >= 22, near-black <= 30),
// then laid out on one sheet with labels (sheet labels are not art). The big left cell is the PROPS cell (every prop at C / M scale on a plaster wall).
// Round 2a: FRAME0, UNDER (3 states), LEGS (3 states), MOUTH. Round 2b adds WIDE, BUCKET, FLOOR, BEDTOP, PILLOW. Deterministic: hash seeds only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TS from "../../../../tools/svg2d/lib/legend-tokoloshe-sets.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-tokoloshe/sheets/sets-a.png", DIR = join(dirname(OUT), "sets-a"); mkdirSync(DIR, { recursive: true });
const { M, W, H } = LK, FONT = `font-family="sans-serif"`;

// [file, view, opts, label]
const CELLS = [
  ["frame0", "FRAME0", {}, "FRAME0 NIGHT .45 (1)"],
  ["under-night", "UNDER", { state: "NIGHT" }, "UNDER NIGHT (2)"],
  ["under-moon", "UNDER", { state: "MOON", bricksOut: 1 }, "UNDER MOON brick out (7)"],
  ["under-lamp", "UNDER", { state: "LAMP" }, "UNDER LAMP (18)"],
  ["legs-night", "LEGS", { state: "NIGHT" }, "LEGS NIGHT (3)"],
  ["legs-moon", "LEGS", { state: "MOON", bricksOut: 1 }, "LEGS MOON brick out (6a)"],
  ["legs-lamp", "LEGS", { state: "LAMP" }, "LEGS LAMP (30b)"],
  ["mouth-night", "MOUTH", { state: "NIGHT" }, "MOUTH NIGHT (4)"],
  ["wide-night", "WIDE", { state: "NIGHT" }, "WIDE NIGHT (5)"],
  ["bucket-night", "BUCKET", { state: "NIGHT", rings: 1, prints: 1 }, "BUCKET NIGHT rings (5 insert)"],
  ["bucket-moon", "BUCKET", { state: "MOON", pour: 1, prints: 2 }, "BUCKET MOON pour (9)"],
  ["floor-moon", "FLOOR", { state: "MOON", prints: 4 }, "FLOOR MOON prints (8b, 10)"],
  ["floor-lamp", "FLOOR", { state: "LAMP", prints: 6 }, "FLOOR LAMP (14a, 16)"],
  ["bedtop-moon", "BEDTOP", { state: "MOON" }, "BEDTOP MOON dent (11, 12)"],
  ["bedtop-lamp", "BEDTOP", { state: "LAMP", dent: 0.9 }, "BEDTOP LAMP (13, 15)"],
  ["pillow-lamp", "PILLOW", { state: "LAMP" }, "PILLOW LAMP (14b)"],
];
const full = (inner, seed, threat) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}${LK.grade()}${LK.vignette()}${LK.grain(seed)}</svg>`;
function viewSvg(view, opts, seed) { const r = TS.layers(view, opts); return full(r.back + r.front + r.light, seed); }
// the props cell: every prop once, C / M scale
function propsSvg() {
  LK.mood(0.2); const P = TS.prop; let s = TS.plaster([0, 0, W, H], 5, { n: 60 });
  s += TS.earth([0, 1560, W, H], 6, { arcs: 6, seams: 3 });
  s += P("brick", 230, 250, 14, { pose: "edge" }) + P("brick", 600, 250, 14, { pose: "flat", moon: 0.4 }) + P("print", 930, 240, 14, { rot: 0 }) + P("stone", 920, 470, 19, { glint: 1, wet: 1 }) + P("dent", 400, 450, 9, { wet: 0.7, n: 2 });
  s += P("lamp", 130, 900, 14, { wick: "low" }) + P("lamp", 300, 900, 14, { wick: "up", t: 0.3 }) + P("crate", 640, 940, 6.5, { lamp: "low" }) + P("window", 900, 700, 4, { open: 0 }) + P("window", 900, 1010, 4, { open: 1 });
  s += P("bucket", 190, 1340, 8, { ladle: "hung" }) + P("bucket", 480, 1340, 6, { ladle: "pour", rings: 1, pour: 1 }) + P("mat", 690, 1130, 2.2, {}) + P("cupboard", 920, 1500, 3, {});
  s += P("plate", 140, 1470, 4, {}) + P("cobs", 330, 1400, 4, {}) + P("beadHang", 610, 1180, 4, {});
  s += P("girlBed", 120, 1890, 2.3, { legs: [0, 190], bricksOut: 0 }) + P("gogoBed", 640, 1890, 2.3, { legs: [0, 195] });
  return full(s, 7);
}
LK.mood(0); TS.resetIds();
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: W, height: H } });
async function render(svg, file) {
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: H } }); writeFileSync(join(DIR, file + ".png"), png);
  const st = await pg.evaluate(async (b64) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const g = cv.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data; let t = 0, nb = 0; const N = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; t += l; if (l < 25.5) nb++; } return { L: t / N / 2.55, nb: nb / N * 100 }; }, png.toString("base64"));
  return { png, ...st };
}
const out = [];
out.push({ file: "props", label: "PROPS (C / M scale)", ...(await render(propsSvg(), "props")) });
for (const [file, view, opts, label] of CELLS) { TS.resetIds(); out.push({ file, label, ...(await render(viewSvg(view, opts, file.length * 7), file)) }); }
// sheet: props big (540 x 960) left, the views 270 x 480 beside / below it
const CW = 270, CH = 480, LBL = 34, big = out[0], small = out.slice(1); let s = "", ymax = 0;
const place = (c, x, y, w, h) => { s += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${c.png.toString("base64")}"/><text x="${x + 5}" y="${y + h + 14}" font-size="13" ${FONT} fill="#ffffff">${c.label}</text><text x="${x + 5}" y="${y + h + 28}" font-size="13" ${FONT} fill="${c.L >= 22 && c.nb <= 30 ? "#9fe09f" : "#ff8080"}">L ${c.L.toFixed(1)} %  near-black ${c.nb.toFixed(1)} %</text>`; ymax = Math.max(ymax, y + h + LBL); };
place(big, 0, 0, 540, 960);
small.forEach((c, i) => { const x = i < 4 ? 540 + (i % 2) * CW : ((i - 4) % 4) * CW, y = i < 4 ? Math.floor(i / 2) * (CH + LBL) : (2 + Math.floor((i - 4) / 4)) * (CH + LBL); place(c, x, y, CW, CH); });
const HT = Math.ceil(ymax + 4), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HT}" viewBox="0 0 ${W} ${HT}"><rect width="${W}" height="${HT}" fill="#15152B"/>${s}</svg>`;
await pg.setViewportSize({ width: W, height: HT }); await pg.setContent(`<body style="margin:0">${svg}</body>`); await pg.waitForTimeout(300);
writeFileSync(OUT, await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: HT } })); await browser.close();
console.log(OUT); let ok = true;
for (const c of out) { const f = c.L >= 22 && c.nb <= 30; if (!f) ok = false; console.log(`${c.file.padEnd(12)} L ${c.L.toFixed(1)} %  near-black ${c.nb.toFixed(1)} %  ${f ? "" : "FAIL"}`); }
console.log(ok ? "PASS: mean L >= 22 % and near-black <= 30 % in every cell" : "FAIL: a cell is out of range");
