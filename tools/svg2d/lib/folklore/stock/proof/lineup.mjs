// Folklore stock cast: the line-up sheet (round 5b). Rows 1-4 child / woman / man / elder, each front (yaw 0), 3/4 (35), profile (90), back (180),
// standing calm (actor(person).rest(0), as the board); row 5 = identity swap (second value of every SLOT, 3/4). One head height k for everybody, so sizes compare.
//   node tools/svg2d/lib/folklore/stock/proof/lineup.mjs [tag]  -> /mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/lineup-<tag>.png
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
const ac = await import(resolve(LIB, "../../../armcheck.mjs")), lc = await import(resolve(LIB, "../../../legcheck.mjs"));

const WALL = "#efe3d0", FLOOR = "#cdbba2", GREY = "#7a7068";
const KINDS = ["child", "woman", "man", "elder"], VIEWS = [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]];
const W = 2160, CW = 540, RH = 560, ROWS = 5, H = RH * ROWS, K = 76, FY = 500;   // floor line 500 px below each row's top
let findings = 0;
resetIds();   // once per SVG
function draw(person, pose, at, tag) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const svg = drawStock(person, pose, at);
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(tag, x.kind, x.text); }
  return svg;
}
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const second = (kind) => Object.fromEntries(Object.entries(SLOTS[kind]).map(([s, v]) => [s, v[1] ?? v[0]]));
const pose = (p) => actor(p).rest(0).pose;   // F2 #5: the same rest stand as the board (actions.mjs upright)

let g = `<rect width="${W}" height="${H}" fill="${WALL}"/>`;
for (let r = 0; r < ROWS; r++) g += `<line x1="0" x2="${W}" y1="${r * RH + FY}" y2="${r * RH + FY}" stroke="${FLOOR}" stroke-width="3"/>`;
KINDS.forEach((kind, r) => {
  const p = makeStock(kind, { owner: kind });
  VIEWS.forEach(([yaw, name], c) => {
    const x = c * CW + CW / 2, y = r * RH + FY;
    g += draw(p, pose(p), { x, y, k: K, yaw, on: "floor" }, `${kind}@${yaw}`) + label(`${kind} ${name} (yaw ${yaw})`, x, y + 30);
  });
});
KINDS.forEach((kind, c) => {
  const p = makeStock(kind, { owner: kind + "2", ...second(kind) }), x = c * CW + CW / 2, y = 4 * RH + FY;
  g += draw(p, pose(p), { x, y, k: K, yaw: 35, on: "floor" }, `${kind}2@35`) + label(`${kind} identity 2, 3/4`, x, y + 30);
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
const tmp = mkdtempSync(`${tmpdir()}/lineup-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/lineup-${TAG}.png` }); await b.close();
console.log(`${OUT}/lineup-${TAG}.png`); console.log("findings", findings);
