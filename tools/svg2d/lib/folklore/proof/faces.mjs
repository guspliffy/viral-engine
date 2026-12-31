// Stock face sheet (base v2, 11 Dec 2026): close-ups of every stock kind + the video presets in each face state, front (yaw 0) and 3/4 (35).
// Columns: calm, talk .6, half lid (blink .5), lookUp, fear, look left, look right, scream. One row per person per yaw. Crop = the logged head.
//   node tools/svg2d/lib/folklore/proof/faces.mjs [tag]   -> /mnt/project-files/videos/folklore-legend/base-v2/proof/faces-<tag>.png
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { makeStock, resetIds } from "../stock/stock.mjs";
import { actor } from "../stock/actions.mjs";
import { preset } from "../stock/presets.mjs";
import { drawLayered } from "../stock/layers.mjs";
const TAG = process.argv[2] ?? "v1", OUT = "/mnt/project-files/videos/folklore-legend/base-v2/proof";
const PEOPLE = [["child", makeStock("child", { owner: "c" })], ["woman", makeStock("woman", { owner: "w" })], ["man", makeStock("man", { owner: "m" })],
  ["elder", makeStock("elder", { owner: "e" })], ["sister-nightshirt", preset("sister-nightshirt", { owner: "s" })],
  ["girl cream (HoG)", makeStock("child", { owner: "g", hair: "plait", garment: "nightshawl", palette: "cream" })],
  ["man linen (HoG)", makeStock("man", { owner: "f", hair: "nightcap", garment: "nightshirt", palette: "linen" })]];
const STATES = [["calm", "calm"], ["talk .6", { state: "talk", talk: 0.6 }], ["half lid", { state: "calm", blink: 0.5 }], ["lookUp", "lookUp"],
  ["fear", "fear"], ["look -1", { state: "calm", look: -1 }], ["look +1", { state: "calm", look: 1 }], ["scream", "scream"]];
const EXTRA = [["man", 50], ["man", 60], ["child", 50], ["child", 60]];   // F3: the 3/4 eye widths cross over between yaw 37 and 64
const C = 230, K = 300, LAB = 26, rows = PEOPLE.length * 2 + EXTRA.length, Wd = C * STATES.length + 170, Ht = rows * (C + LAB);
let g = `<rect width="${Wd}" height="${Ht}" fill="#efe3d0"/>`;
const label = (t, x, y, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Georgia, serif" font-size="17" fill="#5a524a">${t}</text>`;
let r = 0;
resetIds();   // once per SVG: ids must stay unique across tiles (a reset per tile re-used clip ids and hid irises)
const ROWS = [...PEOPLE.flatMap(([name, p]) => [[name, p, 0], [name, p, 35]]), ...EXTRA.map(([nm, y]) => [nm, PEOPLE.find((q) => q[0] === nm)[1], y])];
for (const [name, p, yaw] of ROWS) {
  const y0 = r * (C + LAB); g += label(`${name} ${yaw}`, 8, y0 + C / 2, "start");
  STATES.forEach(([sl, ex], c) => {
    globalThis.__HEADLOG = []; globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
    const pose = { ...actor(p).rest(0).pose, expr: ex, blink: typeof ex === "object" ? ex.blink ?? 0 : 0 };
    const body = drawLayered(p, pose, { x: 0, y: 0, k: K, yaw, on: "floor" }), h = globalThis.__HEADLOG.at(-1);
    const hx = h?.head[0] ?? 0, hy = h?.head[1] ?? -K * 4, s = 0.75 * K;
    g += `<svg x="${170 + c * C}" y="${y0}" width="${C}" height="${C}" viewBox="${hx - s} ${hy - s} ${2 * s} ${2 * s}">${body}</svg>`;
    if (r === 0) g += label(sl, 170 + c * C + C / 2, 18);
  });
  r++;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: Wd, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/faces-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/faces-${TAG}.png` }); await b.close();
console.log(`${OUT}/faces-${TAG}.png`);
