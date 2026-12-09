// Resi proof sheet: target crop | coded full figure | coded head close-up, 1600 x 1000 on the sheet's paper colour.
//   node tools/svg2d/lib/folklore/cast/resi-proof.mjs [v7]   -> /mnt/project-files/base-folklore/resi-proof-<tag>.png
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { drawResi } from "./resi.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const tag = process.argv[2] || "v7", DIR = "/mnt/project-files/base-folklore";
// targets: the producer's model sheet (sheets/resi-sheet.png): three-quarter standing view and the first portrait (bottom left)
const sheet = readFileSync(`${DIR}/sheets/resi-sheet.png`).toString("base64");
const W = 1600, Ht = 1000;
const T1 = { x: 540, y: 130, w: 160, h: 345 }, T2 = { x: 200, y: 770, w: 200, h: 254 };   // crops in sheet px (1536 x 1024)
const th1 = 860, tw1 = Math.round(th1 * T1.w / T1.h), s1 = th1 / T1.h;                   // 3/4 target: 860 px tall
const th2 = 500, tw2 = Math.round(th2 * T2.w / T2.h), s2 = th2 / T2.h;                   // portrait target: 560 px tall
const crop = (T, s, x, y, id) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${T.w * s}" height="${T.h * s}"/></clipPath><g clip-path="url(#${id})"><image href="data:image/png;base64,${sheet}" x="${x - T.x * s}" y="${y - T.y * s}" width="${1536 * s}" height="${1024 * s}"/></g>`;
const Hf = 820 / 4.72, fx = 575, fy = 930;                                       // full figure: 820 px tall
const Hh = 270, px0 = 715;                                                      // head close-up at H 260, crop Y 4.77 ... 2.6
const hOx = 1120 + 0.95 * Hh, hx0 = hOx - 0.6 * Hh, hTop = 130;
const full = drawResi({ view: "full", x: fx, y: fy, H: Hf, id: "pf" });
const head = drawResi({ view: "head", x: hx0, y: hTop, H: Hh, id: "ph" });
const cropTop = hTop - 0.05 * Hh, cropH = 2.15 * Hh, cx0 = 1115;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
<rect width="${W}" height="${Ht}" fill="#fbe0bd"/>
${crop(T1, s1, 10, 60, "t1")}${crop(T2, s2, px0, hTop - 0.05 * Hh, "t2")}
<clipPath id="cl"><rect x="${cx0}" y="${cropTop}" width="${W - cx0}" height="${cropH}"/></clipPath>
${full}
<g clip-path="url(#cl)">${head}</g>
</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
await pg.setContent(`<body style="margin:0">${svg}</body>`);
await pg.screenshot({ path: `${DIR}/resi-proof-${tag}.png` });
await b.close();
console.log("wrote", `${DIR}/resi-proof-${tag}.png`);
