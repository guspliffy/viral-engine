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
if (what === "zoom") {   // [t in strides] [x y w h key px]
  const [, , , , ph = "0.36", x = 270, y = 880, w = 810, h = 560] = process.argv.map((v, i) => (i > 3 ? +v : v)); DR.resetIds(); DR.mood("tender"); const a = FX.faxi("side", { x: 637, y: 938, k: 193, t: (4 + ph) * FX.STRIDE });
  await shot(cell(0, 0, w, h, `${x} ${y} ${w} ${h}`, `<image href="${KEY}" width="1080" height="1920"/>`) + cell(0, h + 6, w, h, `${x} ${y} ${w} ${h}`, `<rect width="1080" height="1920" fill="${M.sky2}"/>` + a.svg), w, h * 2 + 6, "zoom.jpg", 1190 / (h * 2 + 6));
}
const SKY = (x, y, w, h, gy) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${M.sky2}"/><rect x="${x}" y="${gy}" width="${w}" height="${h}" fill="${M.ice}"/><rect x="${x}" y="${gy}" width="${w}" height="8" fill="${M.iceL}"/>`;
if (what === "motion") {
  DR.resetIds(); DR.mood("tender"); let s = `<rect width="1200" height="1100" fill="#111"/>`; const N = 7, cw = 1200 / N; const kb = {};
  for (let i = 0; i < N; i++) { const t = 1.4 + i * FX.STRIDE / N, h = FX.faxi("side", { x: 0, y: 0, k: 193, t }); s += cell(i * cw, 0, cw - 4, 190, "-470 -190 960 1066", SKY(-700, -300, 1600, 1500, 932) + h.svg) + lab(i * cw + 6, 20, `side ${(i / N).toFixed(2)}`, 14); kb.side = KB(h.svg); }
  for (let i = 0; i < N * 2; i++) { const t = 1.4 + i * FX.STRIDE / N, h = FX.faxi("whole", { x: 0, y: 0, k: 100, t }); s += cell((i % N) * cw, 194 + 184 * Math.floor(i / N), cw - 4, 180, "-390 -130 760 798", SKY(-700, -300, 1600, 1500, 483) + h.svg) + lab((i % N) * cw + 6, 212 + 184 * Math.floor(i / N), `whole ${(i / N).toFixed(2)}`, 14); kb.whole = KB(h.svg); }
  DR.mood("cold"); for (let i = 0; i < 8; i++) { const u = i / 7, h = FX.faxi("leap", { x: 0, y: 0, k: 105, t: 3 + u * 1.2, u }); const gx = lerpU(u); s += cell((i % 4) * 300, 566 + 268 * Math.floor(i / 4), 296, 264, "-430 -300 960 856", SKY(-700, -300, 1600, 1500, 507) + `<path d="M${gx},507h330l-20,400h-290Z" fill="${M.water}"/>` + h.svg + `<circle cx="${h.at.g.x}" cy="${h.at.g.y}" r="42" fill="none" stroke="#fff" stroke-width="3"/><circle cx="${h.at.d.x}" cy="${h.at.d.y}" r="46" fill="none" stroke="#fff" stroke-width="3"/>`) + lab((i % 4) * 300 + 8, 588 + 268 * Math.floor(i / 4), `leap u ${u.toFixed(2)}`, 16); kb.leap = KB(h.svg); }
  console.log(kb); await shot(s, 1200, 1100, "faxi-motion.jpg");
}
function lerpU(u) { return 330 - 900 * u; }
if (what === "gates") {   // steps per frame, leg lengths, foot slide, weights over a whole ride
  for (const [v, k] of [["side", 250], ["whole", 105], ["leap", 105], ["flank", 420], ["ears", 236], ["standing", 172]]) { let mx = {}, prev = null, kb = 0; for (let f = 0; f <= 36; f++) { DR.resetIds(); DR.mood("tender"); const t = 2 + f / 30, h = FX.faxi(v, { x: 500, y: 500, k, t, u: f / 36 }), a = h.at; kb = Math.max(kb, h.svg.length); const q = v === "ears" ? { earL: a.earL } : { eye: a.eye, seat: a.seat, g: [a.g.x, a.g.y], d: [a.d.x, a.d.y], ...a.hooves }; if (/NaN|undefined|Infinity/.test(h.svg)) throw new Error(v + " bad number at " + f); if (prev) for (const i in q) mx[i] = Math.max(mx[i] ?? 0, Math.hypot(q[i][0] - prev[i][0], q[i][1] - prev[i][1])); prev = q; } console.log(v, "k", k, (kb / 1024).toFixed(0) + " KB", "max px per frame:", Object.entries(mx).map(([i, x]) => `${i} ${x.toFixed(1)}`).join(" ")); }
  let m = 0; for (let f = 0; f < 60; f++) m = Math.max(m, Math.abs(FX.bounce((f + 1) / 30).dy - FX.bounce(f / 30).dy) * 250); console.log("bounce max", m.toFixed(1), "px a frame at k 250; beats 0-1 s", FX.hoofBeats(0, 1).map((x) => x.toFixed(2)).join(" "), "SPEED", FX.SPEED.toFixed(2), "hh/s");
}

if (what === "faxi") {
  DR.resetIds(); DR.mood("tender"); const T0 = 4.36 * FX.STRIDE, a = FX.faxi("side", { x: 637, y: 938, k: 193, t: T0 }), BOX = "0 880 1080 760", sea = `<rect y="880" width="1080" height="1040" fill="${M.sky2}"/><rect y="1400" width="1080" height="520" fill="${M.water}"/>`;
  let s = `<rect width="1200" height="1190" fill="#111"/>` + cell(0, 0, 598, 421, BOX, `<image href="${KEY}" width="1080" height="1920"/>`) + cell(602, 0, 598, 421, BOX, sea + a.svg) + lab(610, 22, "side, key crop, k 193", 16);
  const V = DP.VIEWS, fr = (x, y, w, body, name, h = w * 16 / 9) => cell(x, y, w, h, `0 ${1920 - 1080 * h / w} 1080 ${1080 * h / w}`, body) + lab(x + 6, y + 20, name, 14); const hd = (o, c) => `<ellipse cx="${o.x}" cy="${o.y}" rx="${o.k * 0.4}" ry="${o.k * 0.5}" fill="${c}" stroke="${DR.INK}" stroke-width="6"/>`;
  { const v = V.SIDE.at, h = FX.faxi("side", { ...v.withers, k: v.g.k, t: T0 }); s += fr(0, 426, 236, `<rect width="1080" height="1920" fill="${M.sky2}"/><circle cx="575" cy="585" r="400" fill="${M.moon}"/><rect y="1800" width="1080" height="200" fill="${M.ice}"/>` + h.back + hd(v.g, M.hair) + hd(v.d, M.dead) + h.front, "SIDE frame", 420); }
  { const v = V.SADDLE.at, h = FX.faxi("flank", { t: 2.2 }); s += fr(240, 426, 236, `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1380" width="1080" height="600" fill="${M.ice}"/>` + h.back + FX.spade({ ...v.spade, len: 1050, t: 2.2 }) + h.front + `<circle cx="420" cy="760" r="30" fill="none" stroke="#fff" stroke-width="6"/><circle cx="470" cy="1130" r="30" fill="none" stroke="#fff" stroke-width="6"/>`, "SADDLE: flank + spade", 420); console.log("flank", KB(h.svg), "spade", KB(FX.spade({ x: 0, y: 0, len: 1050, t: 2.2 }))); }
  DR.mood("cold"); { const v = V.FAR.at, h = FX.faxi("ears", { x: v.ears.x, y: v.ears.y, k: 236, t: 2.2 }); s += fr(480, 426, 236, `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1010" width="1080" height="1000" fill="${M.ice}"/><circle cx="660" cy="720" r="250" fill="${M.moon}"/>` + h.svg, "FAR: ears", 420); console.log("ears", KB(h.svg)); }
  { const v = V.LEAP.at, h = FX.faxi("leap", { x: 584, y: 1038, k: 104, t: 2.2, u: 0.5 }); s += fr(720, 426, 236, `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1500" width="1080" height="420" fill="${M.water}"/>` + h.back + hd({ ...h.at.g, k: 104 }, M.hair) + hd({ ...h.at.d, k: 110 }, M.dead) + h.front, "LEAP u .5", 420); }
  { const h = FX.faxi("standing", { x: 520, y: 1000, k: 172, t: 2.2 }); s += fr(960, 426, 238, `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1760" width="1080" height="200" fill="${M.snow}"/>` + h.svg, "standing", 420); console.log("standing", KB(h.svg)); }
  { const h = FX.faxi("whole", { x: 260, y: 160, k: 60, t: 2.2, flat: M.snowD }), g = FX.faxi("whole", { x: 660, y: 160, k: 60, t: 2.2, flip: true }); s += cell(0, 850, 598, 338, "0 0 900 508", `<rect width="900" height="508" fill="${M.snow}"/>` + h.svg + g.svg) + lab(8, 870, "whole: flat shadow, flip, k 60", 14); }
  s += cell(602, 850, 598, 338, "0 0 1200 678", `<rect width="1200" height="678" fill="${M.horse}"/>` + FX.spade({ x: 300, y: 330, len: 1050, ang: 90, swing: 0.6, t: 2.2 }).replace("<g>", '<g transform="translate(300 0)">') + FX.spade({ x: 1130, y: 560, len: 160, t: 2.2 })) + lab(610, 870, "spade 1050 and 160 px", 14);
  await shot(s, 1200, 1190, "faxi.jpg");
}
if (what === "one") {   // <view> <t> <x y k> [u]: one 1080 frame for a close look
  const [, , , , v, t, x, y, k, u] = process.argv; DR.resetIds(); DR.mood("tender"); const o = { t: +t, u: +(u ?? 0), ...(x !== undefined && x !== "-" ? { x: +x, y: +y, k: +k } : {}) }, h = v === "spade" ? { svg: `<rect width="1080" height="1920" fill="${M.horse}"/>` + FX.spade({ x: 540, y: 900, len: 1500, t: +t }) } : v === "flank" ? { svg: `<rect y="1380" width="1080" height="600" fill="${M.ice}"/>` + FX.faxi(v, o).back + FX.spade({ ...DP.VIEWS.SADDLE.at.spade, len: 1050, t: +t }) + FX.faxi(v, o).front } : FX.faxi(v, o); await shot(`<rect width="1080" height="1920" fill="${M.sky2}"/>` + h.svg, 1080, 1920, "one.jpg", 0.6);
}
if (what === "legs") { DR.resetIds(); DR.mood("tender"); let s = ""; for (let i = 0; i < 6; i++) { const h = FX.faxi("side", { x: 0, y: 0, k: 193, t: (4 + i / 6 + 0.05) * FX.STRIDE }); s += cell((i % 3) * 400, Math.floor(i / 3) * 420, 396, 416, "-760 -80 1300 1366", SKY(-900, -300, 1900, 1900, 932) + h.svg); } await shot(s, 1200, 840, "legs.jpg"); }
