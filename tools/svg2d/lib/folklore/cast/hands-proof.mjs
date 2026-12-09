// Hand macros proof: each traced hand beside its X1 sheet crop (same scale), then the flip/rotate variants.
//   node tools/svg2d/lib/folklore/cast/hands-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/hands-proof-v1.png
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawHand, HANDS } from "./hands.mjs";
import { loadTraced } from "./traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/base-folklore/kelpie-cast/hands-proof-v1.png";
const cfg = JSON.parse(readFileSync(new URL("./trace/hands-seeds.json", import.meta.url)));
const sheet = "file:///mnt/project-files/base-folklore/sheets/kelpie/X1-x4.png";
const PAPER = "#faede0", INK = "#6a3b2a";
const S = Number(process.env.SCALE || 0.78), W = Math.round(1800 * S / 0.9);   // sheet px * S; SCALE=2 for detail crops
let g = "", Y = 0;

const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const rows = [["index", "pocket"], ["knife", "stump"], ["cuff"]];
let id = 0;
for (const row of rows) {
  let X = 20, hMax = 0;
  for (const n of row) {
    const v = cfg.views[n], [bx, by, bx1, by1] = v.box, w = (bx1 - bx) * S, h = (by1 - by) * S; id++;
    g += label(n + " sheet", X, Y + 18) + `<clipPath id="c${id}"><rect x="${X}" y="${Y + 26}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${id})"><image href="${sheet}" x="${X - bx * S}" y="${Y + 26 - by * S}" width="${1536 * S}" height="${1024 * S}"/></g>`;
    const X2 = X + w + 20;
    g += label(n + " traced", X2, Y + 18) + `<rect x="${X2}" y="${Y + 26}" width="${w}" height="${h}" fill="${PAPER}"/>`;
    // the traced origin (x4 crop px) sits at the same place the sheet crop's wrist anchor is
    const Hs = v.Hpx / 4 * S, ax = X2 + v.cx / 4 * S, ay = Y + 26 + v.anchorY / 4 * S;
    g += drawHand(n, ax, ay, Hs, { id: "p" + id });
    hMax = Math.max(hMax, h); X = X2 + w + 40;
  }
  Y += hMax + 50;
}
// mirror + turn: the same drawings placed by drawHand (wrist anchor on the cross)
{
  g += label("flip -1 / rot (drawHand), red cross = wrist anchor", 20, Y + 18); const cy = Y + 30 + 330 * S, k = S / 0.9, mk = (x, y) => `<path d="M${x - 8} ${y}h16M${x} ${y - 8}v16" stroke="#c33" stroke-width="2"/>`;
  const set = [["stump", 130, { flip: -1 }], ["index", 400, { flip: -1, rot: -20 }], ["knife", 700, { rot: 25 }], ["cuff", 980, { flip: -1 }]];
  for (const [n, x, o] of set) { const v = cfg.views[n]; g += drawHand(n, x, cy, v.Hpx / 4 * S, { ...o, id: "t" + n }) + mk(x, cy); }
  Y += 30 + 570 * S;
}
const Ht = Math.ceil(Y + 20);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const tmp = mkdtempSync(tmpdir() + "/hp-") + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.waitForTimeout(500);
await pg.screenshot({ path: OUT }); await b.close(); console.log("wrote", OUT, W, Ht);
