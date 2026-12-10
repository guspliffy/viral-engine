// Kishi yard proof (builder B). node storyboards/series/legend/kishi/proof/yard-sheet.mjs [view,view,...]
// Renders each view at threat 0 and 0.8 (set only, no people), prints mean luminance + near-black % per frame, writes yard-sheet-N.png (<= 1200 px) + design/anchors-yard.json.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KY from "../../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const dir = new URL("./", import.meta.url).pathname;
const CFG = { "Y-BEHIND": [1, 1], "Y-FACE": [1, 1], "Y-GIRL": [1, 1], "Y-DOOR": [1, 1], "Y-INSERT": [1, 1], "Y-TWO": [1, 0.8], "Y-LOW": [1, 0.4], "G-BACK": [1, 0.4], "G-OUT": [1, 0, true],
  "Y-BETWEEN": [3, 0], "Y-FACE3": [3, 0], "Y-HANDS": [3, 0], "Y-GIRL3": [3, 0], "Y-BEADS": [3, 0, false, 0.5], "Y-BEHIND3": [3, 0], "Y-RUN": [3, 0], "R-CRACKWIDE": [1, 0], "R-CRACKTELE": [3, 0, true] };
const names = process.argv[2] ? process.argv[2].split(",") : Object.keys(CFG);
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const stats = []; const anchors = {}, cells = [];
for (const nm of names) for (const th of [0, 0.8]) {
  const [night, fire, fp, bu] = CFG[nm]; LK.resetIds(); LK.mood(th);
  const S = KY.yard({}, 1.3, { view: nm, night, fire, footprints: fp, beadsU: bu, door: night === 3 ? 0 : 1 });
  if (th === 0) anchors[nm] = S.at;
  if (th === 0) { const sparse = []; for (let cy = 0; cy < 1920; cy += 300) for (let cx = 0; cx < 1080; cx += 300) { const mid = cy + 150; if (mid < S.hy + 100 || mid > 1920 - 100) continue; const c = S.marks.filter(([x, y]) => x >= cx && x < cx + 300 && y >= cy && y < cy + 300).length; if (c < 3) sparse.push(`${cx},${cy}:${c}`); } if (sparse.length) console.log(`  sparse 300x300 ground cells ${nm}: ${sparse.join(" ")}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(3)}</svg>`;
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ type: "png" }), b64 = png.toString("base64");
  const st = await pg.evaluate(async (b) => { const im = new Image(); im.src = "data:image/png;base64," + b; await im.decode(); const c = document.createElement("canvas"); c.width = 270; c.height = 480; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 270, 480); const d = g.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0; const N = d.length / 4; for (let i = 0; i < d.length; i += 4) { const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += y; if (y < 24) nb++; } return { mean: +(s / N / 2.55).toFixed(1), nearBlack: +(nb / N * 100).toFixed(1) }; }, b64);
  stats.push(`${nm.padEnd(12)} th ${th} mean ${st.mean}% nearBlack ${st.nearBlack}%${S.missing.length ? " missing " + S.missing.join(",") : ""}`); console.log(stats[stats.length - 1]);
  cells.push({ nm, th, b64 });
}
writeFileSync(dir + "../design/anchors-yard.json", JSON.stringify(anchors, null, 1));
// contact sheets: 6 columns x (rows of 2 = threat 0 / 0.8 pairs) at 200 x 356
const per = 12;
for (let p = 0; p * per < cells.length; p++) {
  const sl = cells.slice(p * per, p * per + per), cw = 200, ch = 356, cols = 6, rows = Math.ceil(sl.length / cols);
  const html = `<body style="margin:0;background:#111;width:${cols * cw}px">` + sl.map((c) => `<div style="float:left;position:relative;width:${cw}px;height:${ch}px"><img src="data:image/png;base64,${c.b64}" width="${cw}" height="${ch}"><span style="position:absolute;left:3px;top:2px;font:11px monospace;color:#fff;text-shadow:0 0 3px #000">${c.nm} ${c.th}</span></div>`).join("") + "</body>";
  const pg2 = await browser.newPage({ viewport: { width: cols * cw, height: rows * ch } }); await pg2.setContent(html); writeFileSync(dir + `yard-sheet-${p + 1}.png`, await pg2.screenshot({ type: "png" })); await pg2.close();
}
await browser.close();
