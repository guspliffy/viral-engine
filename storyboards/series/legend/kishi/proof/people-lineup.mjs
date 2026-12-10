// Kishi villagers proof (builder TE). node storyboards/series/legend/kishi/proof/people-lineup.mjs
// people-lineup.png: rows girl / sister / grandma x yaw 0 / 35 / 90 / 180 (k 55, 1200 px wide);
// people-faces.png: head close-ups at yaw 0 and 35 (k 190; nose + blush need k >= 70), the girl in both looks (key | design).
// people-girl.png: the girl's story marks, one cell per state (k 105: on / lifted + beads / torn + no beads / on 35 deg / on from behind).
// Deterministic; gates: armcheck / legcheck judge each figure (0 findings printed).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, "../../../../../tools/svg2d/lib");
process.argv[1] = "/tmp/x.mjs";
const KP = await import(`${LIB}/legend-kishi-people.mjs`);
const { drawStock, resetIds } = await import(`${LIB}/folklore/stock/stock.mjs`);
const { actor } = await import(`${LIB}/folklore/stock/actions.mjs`);
const ac = await import(`${LIB}/../armcheck.mjs`), lc = await import(`${LIB}/../legcheck.mjs`);
const WALL = "#efe3d0", FLOOR = "#cdbba2", GREY = "#7a7068";
let findings = 0;
function draw(p, at, tag, pose = {}) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const svg = drawStock(p, { ...actor(p).rest(0).pose, ...pose }, at);
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(tag, x.kind, x.text); }
  return svg;
}
const label = (t, x, y, sz = 15) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const people = () => [["girl", KP.girl()], ["sister", KP.sister()], ["grandma", KP.grandma()]];
// sheet 1
const W1 = 1200, RH = 400, K1 = 55, FY = 372;
let g = `<rect width="${W1}" height="${3 * RH}" fill="${WALL}"/>`;
resetIds();
people().forEach(([name, p], r) => {
  g += `<line x1="0" x2="${W1}" y1="${r * RH + FY}" y2="${r * RH + FY}" stroke="${FLOOR}" stroke-width="3"/>`;
  [0, 35, 90, 180].forEach((yaw, c) => { const x = c * 300 + 150, y = r * RH + FY; g += draw(p, { x, y, k: K1, yaw, on: "floor" }, `${name}@${yaw}`) + label(`${name} yaw ${yaw}`, x, y + 28); });
});
const sheet1 = `<svg xmlns="http://www.w3.org/2000/svg" width="${W1}" height="${3 * RH}">${g}</svg>`;
// sheet 2
const CW = 400, K2 = 190;
const list = [...people(), ["girl design", KP.girl({ look: "design", owner: "girl2" })]];
let h = `<rect width="${CW * 4}" height="${CW * 2}" fill="${WALL}"/>`;
resetIds();
[0, 35].forEach((yaw, r) => list.forEach(([name, p], c) => {
  const x = c * CW + CW / 2, y = r * CW + 165 + p.def.prop.head * K2;
  h += `<svg x="${c * CW}" y="${r * CW}" width="${CW}" height="${CW}" viewBox="${c * CW} ${r * CW} ${CW} ${CW}">${draw(p, { x, y, k: K2, yaw, on: "floor" }, `${name}@${yaw}`)}</svg>` + label(`${name} ${yaw}`, x, r * CW + CW - 8);
}));
const sheet2 = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW * 4}" height="${CW * 2}">${h}</svg>`;
// sheet 3: the girl's wrap + bead states (pose.wrap / pose.beads)
const K3 = 105, CW3 = 300, FY3 = 800;
const cells = [["on, beads worn", 0, {}], ["lifted (shot 9)", 0, { wrap: "lifted" }], ["torn, beads gone", 0, { wrap: "torn", beads: "none" }], ["on, yaw 35", 35, {}], ["on, yaw 180", 180, {}]];
let q = `<rect width="${CW3 * cells.length}" height="${FY3 + 50}" fill="${WALL}"/><line x1="0" x2="${CW3 * cells.length}" y1="${FY3}" y2="${FY3}" stroke="${FLOOR}" stroke-width="3"/>`;
resetIds();
cells.forEach(([t, yaw, pose], i) => { const x = i * CW3 + CW3 / 2; q += draw(KP.girl(), { x, y: FY3, k: K3, yaw, on: "floor" }, `girl ${t}`, pose) + label(t, x, FY3 + 28); });
const sheet3 = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW3 * cells.length}" height="${FY3 + 50}">${q}</svg>`;
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/kp-`);
for (const [svg, w, hh, out] of [[sheet1, W1, 3 * RH, "people-lineup.png"], [sheet2, CW * 4, CW * 2, "people-faces.png"], [sheet3, CW3 * cells.length, FY3 + 50, "people-girl.png"]]) {
  const pg = await b.newPage({ viewport: { width: w, height: hh } }), f = `${dir}/${out}.html`;
  writeFileSync(f, `<body style="margin:0">${svg}</body>`); await pg.goto("file://" + f, { waitUntil: "load" });
  await pg.screenshot({ path: resolve(HERE, out) }); console.log(resolve(HERE, out));
}
await b.close(); console.log("findings", findings);
