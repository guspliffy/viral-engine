// Proof sheet for moments.mjs: Resi, Mama and Papa through walk, reach, turn, scream, sit at 6 times each.
//   node tools/svg2d/lib/folklore/cast/moments-proof.mjs [out.png]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import * as resi from "./resi.mjs";
import * as mama from "./mama.mjs";
import * as papa from "./papa.mjs";
import { drawCalum } from "./calum.mjs";
import { drawIsla } from "./isla.mjs";
import { walk, reach, turn, scream, sit, play } from "./moments.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/base-folklore/moments-proof-v1.png";
const ADULTS = [["Resi", resi.drawResi, resi, "sit"], ["Mama", mama.drawMama, mama, "sit"], ["Papa", papa.drawPapa, papa, "kneel"]];
// kids (Kelpie cast, arg 2 = kids): no walk drawing on their sheets yet, so no walk row; Isla has no sit key (holds the crouch)
const KIDS = [["Calum", drawCalum, null, "sit"], ["Isla", drawIsla, null, null]];   // boy K is a head (look.head donor), not a body
const cast = process.argv[3] === "kids" ? KIDS : ADULTS;
const H = 46, COL = 250, W = 30 + 6 * COL, ROW = 300, INK = "#6a3b2a";
const label = (t, x, y, s = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${s}" fill="${INK}">${t}</text>`;
const beats = (mod, key) => [
  ["walk", (x) => [walk(mod, { t0: 0, x0: x - 90, x1: x + 90, H })], [0.05, 0.25, 0.45, 0.65, 0.85, 1.05]],
  ["reach", () => [reach({ t0: 0 })], [0, 0.1, 0.2, 0.3, 0.45, 0.8]],
  ["turn", () => [turn({ t0: 0, from: "profile", to: "front" }), turn({ t0: 0.5, from: "front", to: "back", hold: 0.12 })], [0, 0.13, 0.26, 0.5, 0.62, 0.74]],
  ["scream", () => [scream({ t0: 0 })], [0, 0.05, 0.1, 0.2, 0.33, 0.6]],
  ["sit", () => [sit({ t0: 0, key })], [0, 0.1, 0.2, 0.3, 0.4, 0.6]],
];
let g = "", Y = 20;
for (const [name, draw, mod, key] of cast) for (const [beat, mk, ts] of beats(mod, key).filter(([b]) => (b !== "walk" || mod))) {
  g += label(`${name} - ${beat}`, 20, Y + 26); const fy = Y + ROW - 30;
  ts.forEach((t, i) => { const cx = 30 + i * COL + COL / 2, s = play(t, ...mk(cx));
    g += `<line x1="${30 + i * COL + 10}" x2="${30 + (i + 1) * COL - 10}" y1="${fy}" y2="${fy}" stroke="#a5806a" stroke-width="2"/>`;
    g += draw({ view: s.view ?? "tq", x: s.x ?? cx, y: fy, H, pose: s.pose, flip: s.flip ?? 1, id: `${name}${beat}${i}` }) + label(`t ${t}`, 30 + i * COL + 12, fy + 22, 16); });
  Y += ROW;
}
const Ht = Y + 10, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}"><rect width="${W}" height="${Ht}" fill="#faede0"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } }), tmp = mkdtempSync(`${tmpdir()}/mom-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
