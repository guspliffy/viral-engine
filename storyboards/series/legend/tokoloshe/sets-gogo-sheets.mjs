// The Tokoloshe: GOGO / HERO / GAP / WINDOW / YARD sheet (T2b). node storyboards/series/legend/tokoloshe/sets-gogo-sheets.mjs [out.png]   (default out/legend-tokoloshe/sheets/sets-b.png)
// Each cell = one view in one light state, rendered FULL SIZE (1080 x 1920: lib back -> front -> light, then LK.grade, LK.vignette, LK.grain) to
// <out dir>/sets-b/<cell>.png, measured there (mean L = Rec.709 luma of sRGB 0-100 %, near-black = luma < 10 % of the pixels; guide A8: L >= 22, near-black <= 30),
// then laid out on one sheet with labels (sheet labels are not art). 
// Round 2a: FRAME0, UNDER (3 states), LEGS (3 states), MOUTH. Round 2b adds WIDE, BUCKET, FLOOR, BEDTOP, PILLOW to CELLS below. Deterministic: hash seeds only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TG from "../../../../tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-tokoloshe/sheets/sets-b.png", DIR = join(dirname(OUT), "sets-b"); mkdirSync(DIR, { recursive: true });
const { M, W, H } = LK, FONT = `font-family="sans-serif"`;

// [file, view, opts, label]
const CELLS = [
  ["hero", "HERO", {}, "HERO MOON .8 (17)"],
  ["gap-moon", "GAP", { state: "MOON" }, "GAP MOON (19)"],
  ["gap-out", "GAP", { state: "MOON", threat: 0.6, bricksOut: 2 }, "GAP brick 2 out .6 (29)"],
  ["gogo-dark", "GOGO", { state: "DARK" }, "GOGO DARK level (25)"],
  ["gogo-out1", "GOGO", { state: "DARK", bricksOut: 1 }, "GOGO brick 1 out 3deg (22)"],
  ["gogo-out2", "GOGO", { state: "DARK", bricksOut: 2, threat: 0.85 }, "GOGO brick 2 out 6deg .85 (26)"],
  ["gogo-relief", "GOGO", { state: "RELIEF" }, "GOGO RELIEF (31)"],
  ["gogo-27", "GOGO", { state: "DARK", threat: 0.7, bricksOut: 2, crop: [0, 700, 720, 1660] }, "GOGO crop (27)"],
  ["low-1", "GOGO-LOW", { state: "DARK", bricksOut: 1 }, "GOGO-LOW brick 1 (20-22)"],
  ["low-2", "GOGO-LOW", { state: "DARK", bricksOut: 2 }, "GOGO-LOW brick 2 (24)"],
  ["x-dark", "GOGO-X", { state: "DARK" }, "GOGO-X DARK (23, 25, 26)"],
  ["win-shut", "WINDOW", { shutter: "shut" }, "WINDOW shut"],
  ["win-open", "WINDOW", { shutter: "open" }, "WINDOW open + brick (6b)"],
  ["win-slam", "WINDOW", { shutter: "slammed", state: "NIGHT" }, "WINDOW slammed (30a)"],
  ["yard", "YARD", { stone: 0.55, trail: 1 }, "YARD + stone t .55 (28)"],
];
const full = (inner, seed, threat) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}${LK.grade()}${LK.vignette()}${LK.grain(seed)}</svg>`;
function viewSvg(view, opts, seed) { const r = TG.layers(view, opts); return full(r.back + r.front + r.light, seed); }
LK.mood(0); TG.resetIds();
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: W, height: H } });
async function render(svg, file) {
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: H } }); writeFileSync(join(DIR, file + ".png"), png);
  const st = await pg.evaluate(async (b64) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const g = cv.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data; let t = 0, nb = 0; const N = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; t += l; if (l < 25.5) nb++; } return { L: t / N / 2.55, nb: nb / N * 100 }; }, png.toString("base64"));
  return { png, ...st };
}
const out = [];
for (const [file, view, opts, label] of CELLS) { TG.resetIds(); out.push({ file, label, ...(await render(viewSvg(view, opts, file.length * 7), file)) }); }
// sheet: every view 270 x 480, four per row
const CW = 270, CH = 480, LBL = 34, small = out; let s = "", ymax = 0;
const place = (c, x, y, w, h) => { s += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${c.png.toString("base64")}"/><text x="${x + 5}" y="${y + h + 14}" font-size="13" ${FONT} fill="#ffffff">${c.label}</text><text x="${x + 5}" y="${y + h + 28}" font-size="13" ${FONT} fill="${c.L >= 22 && c.nb <= 30 ? "#9fe09f" : "#ff8080"}">L ${c.L.toFixed(1)} %  near-black ${c.nb.toFixed(1)} %</text>`; ymax = Math.max(ymax, y + h + LBL); };

small.forEach((c, i) => place(c, (i % 4) * CW, Math.floor(i / 4) * (CH + LBL), CW, CH));
const HT = Math.ceil(ymax + 4), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HT}" viewBox="0 0 ${W} ${HT}"><rect width="${W}" height="${HT}" fill="#15152B"/>${s}</svg>`;
await pg.setViewportSize({ width: W, height: HT }); await pg.setContent(`<body style="margin:0">${svg}</body>`); await pg.waitForTimeout(300);
writeFileSync(OUT, await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: HT } })); await browser.close();
console.log(OUT); let ok = true;
for (const c of out) { const f = c.L >= 22 && c.nb <= 30; if (!f) ok = false; console.log(`${c.file.padEnd(12)} L ${c.L.toFixed(1)} %  near-black ${c.nb.toFixed(1)} %  ${f ? "" : "FAIL"}`); }
console.log(ok ? "PASS: mean L >= 22 % and near-black <= 30 % in every cell" : "FAIL: a cell is out of range");
