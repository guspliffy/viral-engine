// Proof sheets for set C (legend-dr-room.mjs) and the hand props. node tools/svg2d/lib/legend-dr-room-proof.mjs <outdir> [sheet|key|strip|props|one:<VIEW>[:t]|all]
//   sheet : room-views.jpg   every view (+ state variants), 4 across, grey ovals at the people's anchors, each svg's size printed
//   key   : room-key.jpg     SPLIT beside key-I6 at the same size
//   strip : room-strip.jpg   6 cells at 6 fps of the view that moves most (BOLT: tremble, bolt slides, lamp sinks)
//   props : room-props.jpg   hat (all angles, drips), hand lamp, rope end, breath, carved horse, peg
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node22/lib/node_modules/playwright");
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import * as RM from "./legend-dr-room.mjs";
import * as PR from "./legend-dr-props.mjs";

const out = process.argv[2] || "/tmp", what = process.argv[3] || "all";
fs.mkdirSync(out, { recursive: true });
const MOOD = { ROOM: "lamp", WATER: "lamp", SPLIT: "lamp", EARS: "lampLow", BOLT: "lamp" };
function frame(view, t, st, ovals = true) {
  DR.resetIds(); DR.mood(MOOD[view]);
  const r = RM.room(view, t, st);
  DR.mood(MOOD[view]);
  let g = r.back + r.mid;
  if (ovals) for (const p of ["g", "s", "d"]) { const a = r.at[p]; if (!a) continue; g += `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.k * 0.42}" ry="${a.k * 0.56}" fill="#8a8a96" opacity="0.7"/><ellipse cx="${a.x + (a.yaw > 0 ? 1 : -1) * 0}" cy="${a.y + a.k * 2.6}" rx="${a.k * 0.95}" ry="${a.k * 2.1}" fill="#8a8a96" opacity="0.35"/><text x="${a.x - 20}" y="${a.y + 14}" font-size="46" fill="#fff" font-family="sans-serif" font-weight="900">${p}</text>`; }
  g += r.front + r.over + DR.grade() + DR.vignette() + DR.grain(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DR.defs()}<clipPath id="fr"><rect width="1080" height="1920"/></clipPath><g clip-path="url(#fr)">${g}</g></svg>`;
}
async function shot(page, html, w, h, file, q = 82) { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:#111">${html}`); await page.screenshot({ path: file, type: "jpeg", quality: q }); }
const cell = (svg, x, y, w, h) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px">${svg.replace(/width="1080" height="1920"/, `width="${w}" height="${h}"`)}</div>`;

const b = await chromium.launch(), page = await b.newPage();
const V = [["ROOM", 0.4, {}], ["ROOM", 2.1, { door: 0.55, bolt: 0, lamp: 0.7, tremble: 0.5, water: 0.5 }], ["ROOM", 1.3, { lamp: 0.3, gapLight: 0.9, tremble: 0.2 }], ["WATER", 0.7, { water: 0.8 }], ["SPLIT", 0.9, {}], ["EARS", 0.5, {}], ["BOLT", 0.2, {}], ["BOLT", 1.1, { bolt: 0.35, tremble: 0.6, lamp: 0.55 }]];
if (what === "sheet" || what === "all") {
  let html = "", i = 0; const cw = 296, ch = 526;
  for (const [v, t, st] of V) { const svg = frame(v, t, st); console.log(`${v} t=${t} svg ${(svg.length / 1024).toFixed(0)} KB`); html += cell(svg, (i % 4) * (cw + 3), Math.floor(i / 4) * (ch + 3), cw, ch); i++; }
  await shot(page, html, 4 * (cw + 3), 2 * (ch + 3), path.join(out, "room-views.jpg"));
}
if (what === "key" || what === "all") {
  const svg = frame("SPLIT", 0.9, {}, false), key = `<img src="data:image/jpeg;base64,${fs.readFileSync(path.resolve("storyboards/series/legend/dark-river/design/ref/key-I6.jpg")).toString("base64")}" width="540" height="960" style="position:absolute;left:545px;top:0">`;
  await shot(page, cell(svg, 0, 0, 540, 960) + key, 1085, 960, path.join(out, "room-key.jpg"));
}
if (what === "strip" || what === "all") {
  let html = ""; const cw = 196, ch = 348;
  for (let i = 0; i < 6; i++) { const t = i / 6, st = { bolt: 1 - i / 5, tremble: 0.9, lamp: 1 - i * 0.1, door: i > 3 ? (i - 3) * 0.15 : 0 }; html += cell(frame("BOLT", t, st, false), i * (cw + 2), 0, cw, ch); }
  await shot(page, html, 6 * (cw + 2), ch, path.join(out, "room-strip.jpg"));
}
if (what === "props" || what === "all") {
  DR.resetIds(); const M = DR.mood("tender");
  let g = `<rect width="1080" height="640" fill="${M.sky2}"/><circle cx="820" cy="250" r="190" fill="${M.moon}"/>`;
  g += PR.hat(210, 160, 330, { rot: -22, t: 0.3 }) + PR.hat(560, 130, 260, { front: true, t: 0.9 }) + PR.hat(880, 220, 250, { tilt: -30, rot: 10, t: 0.5 });
  [0, 60, 120, 180, 240].forEach((sp, i) => (g += PR.hat(110 + i * 210, 480, 170, { spin: sp, t: 0.25 * i, rot: 14 * i })));
  DR.mood("lamp");
  g += `<rect y="640" width="1080" height="380" fill="${DR.M.wall}"/>` + PR.lampLight(150, 800, 220, 1) + PR.lamp(150, 680, 110, { t: 0.3 }) + PR.lamp(340, 680, 110, { t: 0.3, level: 0.3, swing: 0.5 }) + PR.ropeEnd(520, 650, 24, { t: 0.4, len: 220 }) + PR.horseToy(720, 880, 150) + PR.pegHat(900, 820, 70);
  DR.mood("cold"); g += `<rect y="1020" width="1080" height="180" fill="${DR.M.sky}"/>` + [0, 0.6, 1.4, 2.2].map((t, i) => PR.breath(100 + i * 250, 1120, 70, t, i % 2 ? -1 : 1)).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1200" width="1080" height="1200">${DR.defs()}${g}</svg>`;
  await shot(page, svg, 1080, 1200, path.join(out, "room-props.jpg"));
}
if (what.startsWith("one:")) { const [, v, t = "0"] = what.split(":"); const svg = frame(v, +t, JSON.parse(process.argv[4] || "{}")); fs.writeFileSync(path.join(out, `one-${v}.svg`), svg); console.log(`${v} svg ${(svg.length / 1024).toFixed(0)} KB`); const ps = +(process.env.PS || 0.5), ow = Math.round(1080 * ps), oh = Math.round(1920 * ps); await shot(page, cell(svg, 0, 0, ow, oh), ow, oh, path.join(out, `one-${v}.jpg`), 88); }
await b.close();
