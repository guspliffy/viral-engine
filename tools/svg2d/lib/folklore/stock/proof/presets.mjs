// Folklore stock cast: the PRESETS sheet (presets.mjs + layers.mjs + animals/cat.mjs, 10 Dec 2026). Rows 1-2 the 7 presets at 3/4 (35) and
// front (0), standing calm; row 3: headInBed t 0 / 2.5, the cat calm / at the hiss.
// (Original line-up header follows.)
// Folklore stock cast: the line-up sheet (round 5b). Rows 1-4 child / woman / man / elder, each front (yaw 0), 3/4 (35), profile (90), back (180),
// standing calm (actor(person).rest(0), as the board); row 5 = identity swap (second value of every SLOT, 3/4). One head height k for everybody, so sizes compare.
//   node tools/svg2d/lib/folklore/stock/proof/lineup.mjs [tag]  -> /mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/presets-<tag>.png
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, ".."), TAG = process.argv[2] ?? "v1";
const OUT = "/mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof";
process.argv[1] = "/tmp/x.mjs";   // armcheck / legcheck run their CLI only when they are the main script
const { makeStock, drawStock, resetIds, SLOTS } = await import(`${LIB}/stock.mjs`);
const { actor } = await import(`${LIB}/actions.mjs`);
const { preset, PRESETS } = await import(`${LIB}/presets.mjs`), { drawLayered, headInBed } = await import(`${LIB}/layers.mjs`), { cat, catScare } = await import(`${LIB}/animals/cat.mjs`);
const ac = await import(resolve(LIB, "../../../armcheck.mjs")), lc = await import(resolve(LIB, "../../../legcheck.mjs"));

const WALL = "#efe3d0", FLOOR = "#cdbba2", GREY = "#7a7068";
const KINDS = ["child", "woman", "man", "elder"], VIEWS = [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]];
const W = 2240, CW = 320, RH = 560, ROWS = 3, H = RH * ROWS, K = 76, FY = 500;   // floor line 500 px below each row's top
let findings = 0;
resetIds();   // once per SVG
function draw(person, pose, at, tag) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const svg = drawLayered(person, pose, at);
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(tag, x.kind, x.text); }
  return svg;
}
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const second = (kind) => Object.fromEntries(Object.entries(SLOTS[kind]).map(([s, v]) => [s, v[1] ?? v[0]]));
const pose = (p) => actor(p).rest(0).pose;   // F2 #5: the same rest stand as the board (actions.mjs upright)

let g = `<rect width="${W}" height="${H}" fill="${WALL}"/>`;
for (let r = 0; r < ROWS; r++) g += `<line x1="0" x2="${W}" y1="${r * RH + FY}" y2="${r * RH + FY}" stroke="${FLOOR}" stroke-width="3"/>`;
[35, 0].forEach((yaw, r) => PRESETS.forEach((name, c) => {
  const p = preset(name), x = c * CW + CW / 2, y = r * RH + FY;
  g += draw(p, pose(p), { x, y, k: K, yaw, on: "floor" }, `${name}@${yaw}`) + label(`${name} (yaw ${yaw})`, x, y + 30, 16);
}));
{
  const y = 2 * RH + FY, boy = preset("boy-nightshirt");
  g += headInBed(0, { person: boy, x: 980, y: y - 300, k: 150 }) + label("headInBed t 0", 980, y + 30, 16);
  g += headInBed(2.5, { person: boy, x: 1340, y: y - 300, k: 150 }) + label("headInBed t 2.5", 1340, y + 30, 16);
  g += cat({ x: 1700, y, k: 6, dir: 1, arch: 0, fur: 0, light: 0 }) + label("cat calm", 1700, y + 30, 16);
  g += catScare(0.8, { x: 2040, y, k: 6, dir: -1 }) + label("catScare t 0.8", 2040, y + 30, 16);
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
const tmp = mkdtempSync(`${tmpdir()}/lineup-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/presets-${TAG}.png` }); await b.close();
console.log(`${OUT}/presets-${TAG}.png`); console.log("findings", findings);
