// Mama + Papa proof sheet, 2000 x 1000 on the sheet's paper colour. Per adult (1000 px wide): [model sheet 3/4 | coded full figure + coded Resi at
// the SAME scale (her H is 0.93 of the adult's, so the stature gap is the sheets') | coded head close-up].
//   node tools/svg2d/lib/folklore/cast/adults-proof.mjs [v1]   -> /mnt/project-files/base-folklore/adults-proof-<tag>.png
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { drawMama } from "./mama.mjs";
import { drawPapa } from "./papa.mjs";
import { drawResi } from "./resi.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const tag = process.argv[2] || "v1", DIR = "/mnt/project-files/base-folklore", OUT = process.argv[3] || `${DIR}/adults-proof-${tag}.png`;
const W = 2000, Ht = 1000, FLOOR = 960, FIG = 640;                                  // adult full figure: 640 px tall
const sheets = { mama: readFileSync(`${DIR}/sheets/mama-sheet.png`).toString("base64"), papa: readFileSync(`${DIR}/sheets/papa-sheet.png`).toString("base64") };
// the sheet figure is scaled so its top (braid / dome) to sole height equals the coded figure's, and its soles stand on the same floor line
const crop = (who, T, x, id, s) => { const top = FLOOR - (T.floor - T.y) * s;
  return `<clipPath id="${id}"><rect x="${x}" y="${top}" width="${T.w * s}" height="${T.h * s}"/></clipPath><g clip-path="url(#${id})"><image href="data:image/png;base64,${sheets[who]}" x="${x - T.x * s}" y="${FLOOR - T.floor * s}" width="${1536 * s}" height="${1024 * s}"/></g>`; };
const label = (t, x) => `<text x="${x}" y="40" font-family="sans-serif" font-size="22" fill="#6a3b2a">${t}</text>`;
const who = [
  { n: "mama", x0: 0, draw: drawMama, S: 5.95, T: { x: 520, y: 95, w: 190, h: 412, floor: 500.7, top: 105 }, top: 6.05 },
  { n: "papa", x0: 1000, draw: drawPapa, S: 6.1, T: { x: 540, y: 85, w: 160, h: 372, floor: 451.7, top: 90 }, top: 6.1 },
];
let body = "";
for (const w of who) {
  const Ha = FIG / w.S, Hr = Ha * 0.93, Hh = 205;
  body += crop(w.n, w.T, w.x0 + 5, `t_${w.n}`, w.top * Ha / (w.T.floor - w.T.top)) + label(`${w.n} sheet 3/4`, w.x0 + 10) + label(`coded ${w.n} + Resi`, w.x0 + 340) + label("head", w.x0 + 790);
  body += drawResi({ view: "full", x: w.x0 + 655, y: FLOOR, H: Hr, id: `r_${w.n}` });
  body += w.draw({ view: "full", x: w.x0 + 475, y: FLOOR, H: Ha, id: `f_${w.n}` });
  const hx = w.x0 + 772, hy = 175;
  body += `<clipPath id="hc_${w.n}"><rect x="${w.x0 + 715}" y="100" width="282" height="${(w.n === "papa" ? 2.3 : 2.05) * Hh + 100}"/></clipPath><g clip-path="url(#hc_${w.n})">${w.draw({ view: "head", x: hx, y: hy, H: Hh, id: `h_${w.n}` })}</g>`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="#fbe0bd"/>${body}<line x1="1000" y1="0" x2="1000" y2="1000" stroke="#d8b894" stroke-width="2"/></svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
await pg.setContent(`<body style="margin:0">${svg}</body>`);
await pg.screenshot({ path: OUT });
await b.close();
console.log("wrote", OUT);
