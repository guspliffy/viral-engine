// Resi proof sheet: target crop | coded full figure | coded head close-up, 1600 x 1000 on the sheet's paper colour.
//   node tools/svg2d/lib/folklore/cast/resi-proof.mjs [v1]   -> /mnt/project-files/base-folklore/resi-proof-<tag>.png
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { drawResi } from "./resi.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const tag = process.argv[2] || "v1", DIR = "/mnt/project-files/base-folklore";
const target = readFileSync(`${DIR}/target-resi.png`).toString("base64");
const W = 1600, Ht = 1000, tw = Math.round(1000 * 542 / 801);       // target scaled to height 1000
const Hf = 880 / 5.4;                                                // full figure: 880 px tall
const fx = tw + 130, fy = 960;                                       // floor point of the full figure
const Hh = 340;                                                      // head close-up scale (H px); crop Y 5.45 ... 3.05
const hx0 = 1300 - 0.6 * Hh, hTop = 20 + 0.05 * Hh;                         // head top-left of the close-up
const full = drawResi({ view: "full", x: fx, y: fy, H: Hf, id: "pf" });
const head = drawResi({ view: "head", x: hx0, y: hTop, H: Hh, id: "ph" });
const cropTop = hTop - 0.05 * Hh, cropH = 2.4 * Hh;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
<rect width="${W}" height="${Ht}" fill="#fbe0bd"/>
<image href="data:image/png;base64,${target}" x="0" y="0" width="${tw}" height="${Ht}"/>
<clipPath id="cl"><rect x="950" y="${cropTop}" width="${W - 950}" height="${cropH}"/></clipPath>
${full}
<g clip-path="url(#cl)">${head}</g>
</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
await pg.setContent(`<body style="margin:0">${svg}</body>`);
await pg.screenshot({ path: `${DIR}/resi-proof-${tag}.png` });
await b.close();
console.log("wrote", `${DIR}/resi-proof-${tag}.png`);
