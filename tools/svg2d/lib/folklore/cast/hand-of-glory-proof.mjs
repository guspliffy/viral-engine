// Hand of Glory proof (T-HOG-F, DESIGN.md 6).   node tools/svg2d/lib/folklore/cast/hand-of-glory-proof.mjs [states|lit4|sputter|blaze|hissOut ...]
//   -> storyboards/series/legend/hand-of-glory/proof/hand-states.png             the 8 states at L 780 (2 rows of 4) and at L 190 (bottom row)
//   -> storyboards/series/legend/hand-of-glory/proof/hand-strip-<state>.png      24 frames each of lit4, sputter, blaze, hissOut at L 300
// Every cell: night wall + a fire-lit patch, the Hand's own light (screen blend) behind it, H.back, (held: a stand-in fist), H.front.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { handOfGlory, GLORY, HOLD_SPAN } from "./hand-of-glory.mjs";

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../../storyboards/series/legend/hand-of-glory/proof");
mkdirSync(OUT, { recursive: true });
const WALL = "#33295a", WARM = "#7d4a52", WOOD = "#6a4a3a", WOODS = "#4a3228", GREY = "#cfc8dc";
const label = (s, x, y, sz = 30) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
// a plain fist round the rag (stand-in for the thief's grip mitten: knit mitt + bare lobes), from HOLD_SPAN, with a sleeve leaving the cell
function fist(x, y, L) {
  const a = y - HOLD_SPAN[1] * L, b = y - HOLD_SPAN[0] * L, w = 0.19 * L, r = 0.05 * L;
  return `<path d="M${x - w * 0.5},${b - 4} L${x - w * 2.2},${b + L * 0.5} L${x - w * 0.6},${b + L * 0.62} L${x + w * 0.75},${b - 2} Z" fill="#2f2a4a" stroke="#1a1040" stroke-width="${Math.max(2, 0.012 * L)}" stroke-linejoin="round"/>`
    + `<rect x="${x - w}" y="${a}" width="${2 * w}" height="${b - a}" rx="${r}" fill="#dcae8a" stroke="#1a1040" stroke-width="${Math.max(2, 0.012 * L)}"/>`
    + `<rect x="${x - w}" y="${a}" width="${w * 1.1}" height="${b - a}" rx="${r}" fill="#3a3046"/>`
    + [0.33, 0.6].map((u) => `<path d="M${x - w + 2 * w * u},${a + 6} L${x - w + 2 * w * u},${b - 6}" stroke="#c39674" stroke-width="${Math.max(1.5, 0.006 * L)}" fill="none"/>`).join("");
}
// one cell: origin at (cx, oy) inside a W x H cell at (x0, y0)
function cell(x0, y0, W, H, L, o, name) {
  const cx = x0 + W / 2, oy = y0 + H - 0.2 * L - (o.state === "table" ? 0.2 * L : 0) - 30, uid = `c${x0}_${y0}`;
  let bg = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${o.state === "far" ? "#1c1838" : WALL}"/>`;
  if (o.state !== "far") bg += `<path d="M${x0 + W * 0.12},${y0 + H} L${x0 + W * 0.2},${y0 + H * 0.42} L${x0 + W * 0.45},${y0 + H * 0.2} L${x0 + W * 0.85},${y0 + H * 0.3} L${x0 + W * 0.92},${y0 + H} Z" fill="${WARM}" opacity="${o.state === "unlit" ? 0.35 : 0.8}"/>`;
  let H1, body = "";
  if (o.state === "table") {
    const ty = oy + 0.115 * L;
    H1 = handOfGlory({ ...o, x: cx + 0.36 * L, tableY: ty, L, id: uid });
    bg += `<rect x="${x0}" y="${ty}" width="${W}" height="${0.09 * L}" fill="${WOOD}"/><rect x="${x0}" y="${ty + 0.09 * L}" width="${W}" height="${H - (ty - y0) - 0.09 * L}" fill="${WOODS}"/>`;
    body = H1.back + H1.front;
  } else if (o.state === "far") {
    H1 = handOfGlory({ ...o, x: cx, y: y0 + H * 0.5 });
    const H3 = handOfGlory({ ...o, x: cx, y: y0 + H * 0.82, s: Math.max(1, L / 260) });
    body = H1.front + H3.front + label("s 1 (true size)", x0 + 14, y0 + H * 0.5 + 60, 20) + (L / 260 > 1 ? label(`s ${L / 260} (zoom)`, x0 + 14, y0 + H * 0.82 + 110, 20) : "");
  } else {
    H1 = handOfGlory({ ...o, x: cx + (o.dx ?? 0), y: oy, L, id: uid });
    body = H1.back + (o.state === "held" ? fist(cx + (o.dx ?? 0), oy, L) : "") + H1.front;
  }
  return `<svg x="${x0}" y="${y0}" width="${W}" height="${H}" viewBox="${x0} ${y0} ${W} ${H}">${bg}${H1.light}${body}</svg>` + label(name, x0 + 14, y0 + (W > 500 ? 40 : 24), W > 500 ? 30 : 18);
}
const STATES = [
  ["unlit (dark: cold rim)", { state: "unlit", dark: true, t: 1 }],
  ["lit4 (settled)", { state: "lit4", t: 1.2 }],
  ["sputter (f 9: nub, jerk, dip)", { state: "sputter", t: 1.3, st: 9 / 30, awake: 1 }],
  ["blaze (settled)", { state: "blaze", t: 1.37 }],
  ["hissOut (f 16)", { state: "hissOut", t: 1.5, st: 16 / 30 }],
  ["held (fist stand-in, rot 12)", { state: "held", t: 1.63, rot: 12 }],
  ["table (palm, unlit)", { state: "table", t: 1 }],
  ["far (5 flames)", { state: "far", t: 1.1 }],
];
const STRIPS = { lit4: 1, sputter: 1.5, blaze: 1, hissOut: 3 };

const want = process.argv.slice(2), jobs = [];
if (!want.length || want.includes("states")) {
  const W = 900, H = 1500, W2 = 450, H2 = 440; let g = "";
  STATES.forEach(([name, o], i) => { g += cell((i % 4) * W, Math.floor(i / 4) * H, W, H, 780, o, `${name}  L 780`); });
  STATES.forEach(([name, o], i) => { g += cell(i * W2, 2 * H, W2, H2, 190, o, `${name.split(" (")[0]}  L 190`); });
  jobs.push(["hand-states.png", 4 * W, 2 * H + H2, g]);
}
for (const [st, step] of Object.entries(STRIPS)) {
  if (want.length && !want.includes(st)) continue;
  const W = 340, H = 560; let g = "";
  for (let i = 0; i < 24; i++) g += cell((i % 8) * W, Math.floor(i / 8) * H, W, H, 300, { state: st, t: 2 + (i * step) / 30, st: (i * step) / 30, awake: 1 }, `${st} f ${i * step}`);
  jobs.push([`hand-strip-${st}.png`, 8 * W, 3 * H, g]);
}
if (!want.length || want.includes("table")) {   // Fable check 9: the table curl lit, at L 280; the 4 flame roots must stand >= 0.04 L apart
  const W = 620, H = 520, L = 280; let g = "";
  [["table unlit", { state: "table", t: 1 }], ["table lit4", { state: "table", fire: "lit4", t: 1.2 }], ["table blaze", { state: "table", fire: "blaze", t: 1.37 }], ["table hissOut f 16", { state: "table", fire: "hissOut", t: 1.5, st: 16 / 30 }], ["held rot 12", { state: "held", t: 1.63, rot: 12 }]].forEach(([name, o], i) => { g += cell(i * W, 0, W, H, L, o, `${name}  L ${L}`); });
  const fl = handOfGlory({ state: "table", fire: "lit4", t: 1.2, x: 0, tableY: 0, L }).flames.map((q) => q.root), ds = fl.slice(1).map((q, i) => Math.hypot(q[0] - fl[i][0], q[1] - fl[i][1]) / L);
  console.log("table lit4 flame roots apart (L):", ds.map((v) => v.toFixed(3)).join(" "), "dx:", fl.slice(1).map((q, i) => (Math.abs(q[0] - fl[i][0]) / L).toFixed(3)).join(" "), Math.min(...ds) >= 0.04 ? "OK" : "FAIL < 0.04");
  jobs.push(["hand-table.png", 5 * W, H, g]);
}
const browser = await chromium.launch();
for (const [file, W, H, g] of jobs) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg></body>`);
  writeFileSync(`${OUT}/${file}`, await pg.screenshot({ type: "png" })); await pg.close();
  console.log("wrote", `${OUT}/${file}`, `${W}x${H}`);
}
await browser.close();
