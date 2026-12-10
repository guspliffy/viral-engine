// Kuchisake-onna proof sheets (K1, 10 Dec 2026): renders the JPG sheets from the two proof boards (creature-faces.mjs, creature-moves.mjs).
//   node storyboards/series/legend/kuchisake/proof/creature-sheets.mjs [name ...] [--out <dir>]
// Each sheet = cells cut from board frames: { board, cells: [{ t, crop: [x, y, w, h] }], cols, cellW }. Long edge <= 1200 px.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const FB = await import("./creature-faces.mjs"), MB = await import("./creature-moves.mjs");
const args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args[oi + 1] : "/mnt/project-files/videos/folklore-legend/kuchisake/sheets/";
const only = args.filter((a, i) => !a.startsWith("--") && (oi < 0 || i !== oi + 1));
const shot = (B, id) => B.TIMELINE.find((s) => s.id === id || s.id.startsWith(id));
const span = (B, id, cnt, crop, a = 0, b = 1) => { const s = shot(B, id); return Array.from({ length: cnt }, (_, i) => ({ t: s.at + 0.001 + (s.end - s.at - 1 / 30) * (a + ((b - a) * i) / (cnt - 1)), crop })); };
const FACE = [290, 470, 500, 640], BODY = MB.CROP;
const SHEETS = {
  "creature-faces": { B: FB, cols: 5, cellW: 240, cells: ["face1", "face2", "face3", "face4", "face5"].map((id) => ({ t: shot(FB, id).at + 0.5, crop: FACE })) },
  "creature-faces-phone": { B: FB, cols: 3, cellW: 400, cells: ["face1", "face2", "face3", "face4", "face5", "lineup"].map((id) => ({ t: shot(FB, id).at + 0.5, crop: id === "lineup" ? [0, 380, 1080, 1440] : [0, 200, 1080, 1440] })) },
  "creature-mask-stretch": { B: FB, cols: 6, cellW: 200, cells: span(FB, "stretch", 6, FACE, 0.15, 0.7).concat(span(FB, "unmask-close", 6, [140, 330, 800, 1024], 0.1, 0.95)) },
  "creature-lineup": { B: FB, cols: 1, cellW: 800, cells: [{ t: shot(FB, "lineup").at + 0.5, crop: [0, 420, 1080, 1360] }] },
  "creature-views": { B: MB, cols: 1, cellW: 1200, cells: [{ t: shot(MB, "views").at + 0.4, crop: [0, 700, 1080, 1080] }] },
  "creature-keys": { B: MB, cols: 2, cellW: 600, cells: [{ t: shot(MB, "bend").at + 1.9, crop: [120, 760, 900, 960] }, { t: shot(MB, "kneelPick").at + 2.47, crop: [100, 1000, 900, 960] }] },
  "creature-bend": { B: MB, cols: 5, cellW: 240, cells: span(MB, "bend", 10, BODY.bend, 0, 0.75) },
  "creature-unmask": { B: MB, cols: 5, cellW: 240, cells: span(MB, "unmask", 10, BODY.unmask, 0.05, 0.75) },
  "creature-tilt": { B: MB, cols: 5, cellW: 240, cells: span(MB, "tilt", 10, BODY.tilt, 0, 0.9) },
  "creature-kneelPick": { B: MB, cols: 4, cellW: 300, cells: span(MB, "kneelPick", 12, BODY.kneelPick, 0, 1) },
  "creature-shadow": { B: MB, cols: 4, cellW: 300, cells: span(MB, "shadow", 8, BODY.shadow, 0, 1) },
  "creature-doorShadow": { B: MB, cols: 5, cellW: 240, cells: span(MB, "doorShadow", 10, BODY.doorShadow, 0, 1) },
  "creature-snip": { B: MB, cols: 5, cellW: 240, cells: span(MB, "snip", 10, BODY.snip, 0.1, 0.9) },
};
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const br = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/kuchi-`);
mkdirSync(OUT, { recursive: true });
for (const [name, S] of Object.entries(SHEETS)) {
  if (only.length && !only.includes(name)) continue;
  const cw = S.cellW, ch = Math.round((cw * S.cells[0].crop[3]) / S.cells[0].crop[2]), rows = Math.ceil(S.cells.length / S.cols), Wd = cw * S.cols, Hd = ch * rows;
  let g = `<rect width="${Wd}" height="${Hd}" fill="#14102a"/>`;
  S.cells.forEach((c, i) => {
    // every frame restarts its clip ids: prefix them per cell so the cells do not share ids in one document
    const fr = S.B.draw(c.t).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/id="/g, `id="c${i}_`).replace(/url\(#/g, `url(#c${i}_`);
    const x = (i % S.cols) * cw, y = Math.floor(i / S.cols) * ch, [vx, vy, vw, vh] = c.crop;
    g += `<svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">${fr}</svg>` +
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="${cw - 1}" height="${ch - 1}" fill="none" stroke="#14102a"/><text x="${x + 6}" y="${y + 16}" font-family="monospace" font-size="12" fill="#cfc8ff">${shot(S.B, S.B.shotAt(c.t).id).id} ${(c.t - S.B.shotAt(c.t).at).toFixed(2)}s</text>`;
  });
  const sc = Math.min(1, 1200 / Math.max(Wd, Hd)), pw = Math.round(Wd * sc), ph = Math.round(Hd * sc);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${Wd} ${Hd}">${g}</svg>`;
  const pg = await br.newPage({ viewport: { width: pw, height: ph } }), f = `${dir}/${name}.html`;
  writeFileSync(f, `<body style="margin:0">${svg}</body>`); await pg.goto("file://" + f, { waitUntil: "load" });
  await pg.screenshot({ path: resolve(OUT, `${name}.jpg`), type: "jpeg", quality: 86 }); await pg.close();
  console.log(`${name}.jpg ${pw}x${ph}`);
}
await br.close();
