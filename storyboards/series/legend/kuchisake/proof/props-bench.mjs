// K4 props bench (10 Dec 2026): every kind at phone size, threat 0 and .9.
//   node storyboards/series/legend/kuchisake/proof/props-bench.mjs            -> main sheet (sheets/props-bench.jpg on the mount: left half threat 0, right half .9, each 4 x 10 tiles of 150 x 120 px)
//   node .../props-bench.mjs --detail                                        -> two detail sheets (5 x 6 tiles of 240 x 200 each, threat 0 and .9) in OUT dir
// Deterministic. Tile = [label, kind, st, bbox cm [x0, y0, x1, y1] (y up negative), t].
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, "../../../../../tools/svg2d/lib");
const LK = await import(`${LIB}/legend-kuchi-look.mjs`), KP = await import(`${LIB}/legend-kuchi-props.mjs`);
const detail = process.argv.includes("--detail");
const OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/kuchisake/sheets";
const TILES = [
  ["bag strap", "candyBag", { state: "strap", n: 9 }, [-8, -12, 8, 24]],
  ["bag hand", "candyBag", { state: "hand", n: 9 }, [-8, -3, 8, 18]],
  ["bag empty", "candyBag", { state: "empty" }, [-8, -11, 8, 2]],
  ["candy wet", "candy", { wet: 1, lit: 0.6, rot: 0 }, [-1.8, -1.8, 1.8, 1.8]],
  ["candy stand", "candy", { rot: 70, spin: 40 }, [-1.8, -1.8, 1.8, 1.8]],
  ["scatter .5", "candyScatter", {}, [-200, -120, 200, 140], 0.5],
  ["scatter 1.9", "candyScatter", { picked: [1, 4] }, [-250, -110, 250, 180], 1.9],
  ["pick-up #3", "candyScatter", {}, [-5, -2.8, 5, 2.8], 2.2, 3],
  ["in air #5", "candyScatter", {}, [-12, -9, 12, 9], 1.02, 5],
  ["curve mirror", "curveMirror", {}, [-40, -290, 50, 5]],
  ["vending", "vending", {}, [-45, -180, 45, 5]],
  ["vending yaw 0", "vending", { yaw: 0 }, [-45, -180, 80, 5]],
  ["dagashi", "dagashi", {}, [-280, -270, 280, 8]],
  ["dagashi yaw 0", "dagashi", { yaw: 0 }, [-280, -270, 340, 8]],
  ["post box", "postBox", {}, [-32, -135, 32, 5]],
  ["tricycle", "tricycle", {}, [-45, -62, 45, 3]],
  ["pole+tf+arm", "pole", { tf: true, arm: 1, level: 1 }, [-90, -540, 190, 5]],
  ["pole yaw 90", "pole", { yaw: 90, arm: 1 }, [-90, -540, 190, 5]],
  ["lampHead", "lampHead", { level: 1 }, [-40, -40, 40, 20]],
  ["lampHead .3", "lampHead", { level: 0.3 }, [-40, -40, 40, 20]],
  ["wires", "wires", { to: 1, n: 3 }, [0, -10, 400, 40]],
  ["tube L5", "tube", { type: "L5" }, [-70, -16, 70, 8]],
  ["tube box", "tube", { type: "box" }, [-26, -10, 26, 10]],
  ["phone hung", "phone", {}, [-26, -24, 26, 8]],
  ["phone ear", "phone", { receiver: "ear" }, [-40, -50, 26, 8]],
  ["black hung", "blackPhone", {}, [-24, -19, 30, 20]],
  ["black ear", "blackPhone", { receiver: "ear" }, [-36, -44, 30, 20]],
  ["calendar", "calendar", { circle: 17 }, [-12, -2, 12, 35]],
  ["pendant", "pendant", {}, [-26, -4, 26, 84]],
  ["pendant off", "pendant", { level: 0, pull: 1 }, [-26, -4, 26, 84]],
  ["bar across", "bar", {}, [-65, -10, 65, 10]],
  ["bar lean", "bar", { state: "lean" }, [-30, -70, 40, 70]],
  ["getabako", "getabako", {}, [-55, -165, 55, 6]],
  ["milk box", "milkBox", {}, [-16, -30, 16, 4]],
  ["bicycle", "bicycle", {}, [-86, -108, 86, 4]],
  ["sandals", "sandals", {}, [-20, -9, 20, 9]],
  ["umbrellas", "umbrellas", {}, [-24, -112, 40, 6]],
];
const THR = [0, 0.9];
const fix = (kind, st) => (kind === "wires" ? { ...st, to: null } : st);
function tile(T, th, tw, tH, ox, oy) {
  LK.mood(th);
  const [label, kind, st0, [x0, y0, x1, y1], t = 0, focus] = T, pad = tw > 200 ? 14 : 8;
  const k = Math.min((tw - pad * 2) / (x1 - x0), (tH - pad * 2) / (y1 - y0)), cx0 = ox + tw / 2 - (x0 + x1) / 2 * k, cy0 = oy + tH / 2 - (y0 + y1) / 2 * k;
  let cx = cx0, cy = cy0; const st = { ...st0 };
  if (focus != null) { const r = KP.candyRest(focus, st), a = KP.candyAt(focus, t, st); cx -= (a.rest ? r.X : a.X) * k; cy -= ((a.rest ? r.Y : a.Y) * 0.55 - (a.rest ? 0 : a.h)) * k; } if (kind === "wires") st.to = [cx + 400 * k, cy + 18 * k];
  const clip = `<clipPath id="tc${ox}_${oy}_${th}"><rect x="${ox}" y="${oy}" width="${tw}" height="${tH}"/></clipPath>`;
  let g = `${clip}<g clip-path="url(#tc${ox}_${oy}_${th})"><rect x="${ox}" y="${oy}" width="${tw}" height="${tH}" fill="${LK.M.sky1}"/><rect x="${ox}" y="${oy + tH * 0.62}" width="${tw}" height="${tH * 0.38}" fill="${LK.M.road}"/>`;
  g += KP.prop(kind, cx, cy, k, st, t);
  g += `</g><text x="${ox + 3}" y="${oy + tH - 3}" font-family="monospace" font-size="${tw > 200 ? 11 : 9}" fill="#fff" opacity=".8">${label}</text>`;
  return g;
}
function sheet(file, W, H, place) {
  KP.resetIds();
  let body = ""; place((T, th, tw, tH, ox, oy) => { body += tile(T, th, tw, tH, ox, oy); });
  return { W, H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/>${body}</svg>`, file };
}
const sheets = [];
if (!detail) {
  sheets.push(sheet("props-bench.jpg", 1200, 1200, (add) => THR.forEach((th, h) => TILES.forEach((T, i) => add(T, th, 150, 120, h * 600 + (i % 4) * 150, Math.floor(i / 4) * 120)))));
} else {
  THR.forEach((th) => [0, 30].forEach((o, pg) => { if (o >= TILES.length) return; sheets.push(sheet(`props-detail-${th ? "t9" : "t0"}-${pg}.jpg`, 1200, 1200, (add) => TILES.slice(o, o + 30).forEach((T, i) => add(T, th, 240, 200, (i % 5) * 240, Math.floor(i / 5) * 200)))); }));
}
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/kp-`);
mkdirSync(OUT, { recursive: true });
for (const s of sheets) {
  const pg = await b.newPage({ viewport: { width: s.W, height: s.H } }), f = `${dir}/k.html`;
  writeFileSync(f, `<body style="margin:0">${s.svg}</body>`); await pg.goto("file://" + f, { waitUntil: "load" });
  await pg.screenshot({ path: `${OUT}/${s.file}`, type: "jpeg", quality: 88 }); await pg.close(); console.log("wrote", `${OUT}/${s.file}`);
}
await b.close();
