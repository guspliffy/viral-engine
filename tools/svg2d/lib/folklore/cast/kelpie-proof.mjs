// Kelpie proof: each traced view under its sheet crop (same scale), then the shot poses and the mane drift at two times.
//   node tools/svg2d/lib/folklore/cast/kelpie-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-proof-v1.png
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpie } from "./kelpie.mjs";
import { loadTraced } from "./traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const DIR = "/mnt/project-files/base-folklore/kelpie-cast", OUT = process.argv[2] || `${DIR}/kelpie-proof-v1.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/kelpie-seeds.json", import.meta.url)));
const TR = new URL("./trace/kelpie/", import.meta.url), sheet = `file://${cfg.src}`;
const W = 1800, PAPER = "#faede0", INK = "#6a3b2a"; let g = "", Y = 0;
const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const views = ["stand", "bowl", "half", "tq", "tqhalf", "front"], s = 0.62;
for (const row of [views.slice(0, 3), views.slice(3)]) {
  let X = 20, hMax = 0; const top = Y + 10;
  for (const v of row) { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s; hMax = Math.max(hMax, h);
    g += `<clipPath id="c${v}"><rect x="${X}" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${X - bx * s}" y="${top - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>`;
    const T = loadTraced(TR, v), ty = top + hMax + 20;
    g += drawKelpie({ view: v, x: X + (T.origin[0] / 4) * s, y: top + (T.origin[1] / 4) * s + hMax + 20 - 0, H: (T.Hpx / 4) * s, id: "k" + v, palette: "sheet" }).replace("<g id", "<g data-row=\"" + ty + "\" id");
    X += w + 20; }
  Y = top + 2 * hMax + 50;
}
// shot poses (film colours): H 40 px
const H = 40; let X = 150; const fy = Y + 6.5 * 5.6 * H / 5.6 * 1.0 + 40;
g += label("Shots: stand side | neck LOW (11) | stand, half-kneel, bow (12) | front stand (5) | 3/4 stand, half-kneel (41) | mane drift t=0, t=1.5", 20, Y + 24);
const shots = [["stand", { ground: true }], ["stand", { ground: true, neck: -35, head: -10 }], ["half", { ground: true }], ["bowl", { ground: true }], ["front", { ground: true }], ["tq", { ground: true }], ["tqhalf", { ground: true }], ["stand", { ground: true, t: 0 }], ["stand", { ground: true, t: 1.5 }]];
shots.forEach(([v, p], i) => { g += drawKelpie({ view: v, x: 130 + i * 195, y: fy, H: 30, pose: p, id: "s" + i }); });
Y = fy + 40;
const Ht = Math.ceil(Y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kelpie-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close(); console.log("wrote", OUT, W + "x" + Ht);
