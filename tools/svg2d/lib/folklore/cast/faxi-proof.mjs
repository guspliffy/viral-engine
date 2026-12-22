// Faxi, the spade, the water: proof sheets. node faxi-proof.mjs <water|faxi|motion|gates> [out dir]  (PW = path of playwright)
import { createRequire } from "node:module"; import { writeFileSync, readFileSync } from "node:fs";
import * as DR from "../../legend-dr-look.mjs"; import * as WA from "./dr-water.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright");
const [, , what = "water", OUT = "."] = process.argv, M = DR.M, lab = (x, y, s, sz = 26) => `<text x="${x}" y="${y}" font-size="${sz}" fill="#fff" font-family="sans-serif">${s}</text>`;
export async function shot(body, w, h, file, scale = 1) { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * scale), height: Math.round(h * scale) } }); await p.setContent(`<body style="margin:0;background:#111"><svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}" viewBox="0 0 ${w} ${h}">${body}</svg>`); await p.screenshot({ path: `${OUT}/${file}`, type: file.endsWith("png") ? "png" : "jpeg", ...(file.endsWith("png") ? {} : { quality: 88 }) }); await b.close(); console.log(file); }
const cell = (x, y, w, h, vb, body) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`, KB = (s) => (s.length / 1024).toFixed(1) + " KB";
// a plain dark coat to run on
function coat(k, t, st = {}) {
  const X = (x, y) => [270 + x * k, 60 + y * k], P = (a) => a.map(([x, y]) => X(x, y)), body = P([[-0.5, 0], [0.5, 0], [0.8, 0.5], [0.95, 2.4], [-0.95, 2.4], [-0.8, 0.5]]);
  const paths = [[[-0.35, 0.3], [-0.45, 0.8], [-0.4, 1.3], [-0.5, 1.8]], [[0.1, 0.2], [0.05, 0.9], [0.12, 1.6], [0.08, 2.38]], [[0.5, 0.35], [0.62, 0.9], [0.55, 1.5]], [[-0.1, 0.9], [-0.16, 1.5], [-0.12, 2.38]]].map(P);
  const S = { t, k, ground: X(0, 3.05)[1], ...st }, w = WA.runWater(paths, S) + WA.icicles(P([[-0.95, 2.4], [-0.3, 2.42], [0.3, 2.42], [0.95, 2.4]]), { ...S, seed: 2 }) + WA.drips(P([[-0.8, 0.6], [0.8, 0.6]]), S);
  return { svg: `<path d="${DR.smoothPath(body, true, 0.3)}" fill="${M.black}" stroke="${DR.INK}" stroke-width="${0.03 * k}"/>` + w, w, paths };
}
if (what === "water") {
  DR.mood("cold"); let s = `<rect width="1200" height="1190" fill="${M.sky2}"/>`, kb = 0;
  for (let i = 0; i < 8; i++) { const t = 2 + i / 8, a = coat(250, t); kb = a.w.length; s += cell(i * 150, 0, 146, 290, "0 20 540 1072", `<rect x="-60" width="660" height="1200" fill="${M.mtnD}"/>` + a.svg) + lab(i * 150 + 6, 24, "k250 " + t.toFixed(2), 15); }
  for (let i = 0; i < 4; i++) s += cell(i * 300, 296, 296, 400, "-60 60 660 892", `<rect x="-60" width="660" height="1200" fill="${M.mtnD}"/>` + coat(470, 2 + i / 12, { beat: [2.12] }).svg) + lab(i * 300 + 8, 320, `k470 ${(2 + i / 12).toFixed(2)} beat 2.12`, 15);
  for (let i = 0; i < 8; i++) { const u = (i + 1) / 8; s += cell(i * 150, 702, 146, 210, "140 640 700 1007", `<rect y="600" width="1080" height="1200" fill="${M.floor}"/><rect y="600" width="1080" height="180" fill="${M.wall}"/>` + WA.trail({ pts: [[620, 790], [680, 960], [520, 1180], [470, 1450]], u, w0: 330, w1: 170, t: i / 3, k: 250 })) + lab(i * 150 + 6, 724, "trail u " + u.toFixed(2), 15); }
  for (let i = 0; i < 8; i++) { const u = (i + 1) / 8; s += cell(i * 150, 918, 146, 90, "0 0 600 370", `<rect width="600" height="370" fill="${M.snowS}"/>` + WA.puddle({ x: 300, y: 190, w: 520, h: 230, u, t: i / 3, k: 200 })) + lab(i * 150 + 6, 936, "puddle", 13); }
  console.log("water on him k250", KB({ length: kb })); let min = 99; for (let f = 0; f < 300; f++) { const P = coat(250, 0).paths; min = Math.min(min, WA.runMarks(P, null, { t: f / 30, k: 250, ground: 800 }).moving); } console.log("fewest moving marks, 4 streams, 10 s:", min);
  await shot(s.replace(/height="1190"/, 'height="1012"'), 1200, 1012, "water.jpg");
}
import * as FX from "./faxi.mjs"; import * as DP from "../../legend-dr-plan.mjs"; import { fileURLToPath } from "node:url";
const KEY = "data:image/jpeg;base64," + readFileSync(fileURLToPath(new URL("../../../../../storyboards/series/legend/dark-river/design/ref/key-I1.jpg", import.meta.url))).toString("base64");
if (what === "side") {   // the key's crop beside mine: same size
  DR.resetIds(); DR.mood("tender"); const t0 = +(process.argv[4] ?? 0.36 * FX.STRIDE), h = FX.faxi("side", { x: 637, y: 938, k: 193, t: t0 + FX.STRIDE * 4 }); console.log("side", KB(h.svg), "back", KB(h.back), "front", KB(h.front));
  const bg = `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1400" width="1080" height="520" fill="${M.water}"/>`;
  await shot(cell(0, 0, 1080, 1040, "0 880 1080 1040", `<image href="${KEY}" width="1080" height="1920"/>`) + cell(1090, 0, 1080, 1040, "0 880 1080 1040", bg + h.svg), 2170, 1040, "side.jpg", 0.553);
}
