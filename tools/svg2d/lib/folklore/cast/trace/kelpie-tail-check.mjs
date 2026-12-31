// Kelpie tail check: per view the sheet's tail beside the traced tail (still, then t = 1.5 s), drawn in the sheet's palette.
//   node tools/svg2d/lib/folklore/cast/trace/kelpie-tail-check.mjs  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-tail-check-v1.png (+ -2x.png, the still tails at 2x)
// "still" = kelpie.mjs with the drift's t = 0 phase subtracted (proposed diff: t = 0 is then the sheet's drawing). Current kelpie.mjs
// drifts the blades already at t = 0 (4.6 deg * sin(2 pi * 0.37 n)); `--current` draws that instead.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
const CAST = new URL("../", import.meta.url), require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const abs = (s) => s.replace(/from "(\.[^"]*)"/g, (m, p) => `from "${new URL(p, CAST).href}"`).replaceAll("import.meta.url", `"${CAST.href}kelpie.mjs"`);
let src = readFileSync(new URL("../kelpie.mjs", import.meta.url), "utf8");
const cur = process.argv.includes("--current");
if (!cur) src = src.replace("4.6 * Math.sin(2 * Math.PI * ((p.t ?? 0) / 3 + ph))", "4.6 * (Math.sin(2 * Math.PI * ((p.t ?? 0) / 3 + ph)) - Math.sin(2 * Math.PI * ph))");
const tmp0 = mkdtempSync(`${tmpdir()}/kelpie-tail-`); writeFileSync(tmp0 + "/k.mjs", abs(src));
const { drawKelpie } = await import(tmp0 + "/k.mjs"), { loadTraced } = await import(new URL("../traced.mjs", import.meta.url).href);
const cfg = JSON.parse(readFileSync(new URL("./kelpie-seeds.json", import.meta.url))), TR = new URL("./kelpie/", import.meta.url), sheet = `file://${cfg.src.replace("-prep", "").replace("kelpie-cast", "kelpie-cast")}`;
const SHEET = `file://${cfg.sheet}`;   // original-size sheet (1536 x 1024 px): the x4 sheet / 4
const PAPER = "#faede0", INK = "#6a3b2a", views = ["stand", "bowl", "half", "tq", "tqhalf", "front"];
const label = (t, x, y, sz = 14) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const info = {};
for (const v of views) {   // tail bbox in the sheet's px (from the traced blades), origin of the trace in sheet px
  const V = cfg.views[v], T = loadTraced(TR, v), k = V.Hpx / 4, ox = V.box[0] + T.origin[0] / 4, oy = V.box[1] + T.origin[1] / 4; let b = [1e9, 1e9, -1e9, -1e9];
  for (const n of T.order) if (/^tail\d+$/.test(n)) for (const p of T.parts[n].paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) { const X = ox + c[i] * k, Y = oy - c[i + 1] * k; b = [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)]; }
  info[v] = { ox, oy, k, b: [b[0] - 24, b[1] - 24, b[2] + 30, b[3] + 24], nb: T.order.filter((n) => /^tail\d+$/.test(n)).length };
}
const cell = (v, kind, X, Y, z, t) => {   // a cell showing the tail box at zoom z: kind "sheet" | "trace"
  const I = info[v], [x0, y0, x1, y1] = I.b, w = (x1 - x0) * z, h = (y1 - y0) * z;
  let s = `<svg x="${X}" y="${Y}" width="${w}" height="${h}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${PAPER}"/>`;
  if (kind === "sheet") s += `<image href="${SHEET}" x="0" y="0" width="1536" height="1024"/>`;
  else s += drawKelpie({ view: v, x: I.ox, y: I.oy, H: I.k, pose: { t }, id: "k" + v + t, palette: "sheet" });
  return [s + "</svg>", w, h];
};
async function shoot(g, W, Ht, out) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="#fff"/>${g}</svg>`;
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } }), f = tmp0 + "/p" + Math.random().toString(36).slice(2) + ".html";
  writeFileSync(f, `<body style="margin:0">${svg}</body>`); await pg.goto("file://" + f, { waitUntil: "load" }); await pg.screenshot({ path: out }); await b.close(); console.log("wrote", out, W + "x" + Ht);
}
const OUT = "/mnt/project-files/base-folklore/kelpie-cast/kelpie-tail-check-v1";
// 1. moving check: per view [sheet | still | t = 1.5 | t = 3 (= still again)] at zoom z, 2 views per row
{ let g = "", Y = 0; const W = 1800, z = 1.0, pairs = [views.slice(0, 2), views.slice(2, 4), views.slice(4)];
  for (const row of pairs) { let X = 10, hMax = 0;
    for (const v of row) { const cells = [["sheet", 0], ["trace", 0], ["trace", 1.5], ["trace", 2.25]]; g += label(v + (cur ? " (current t = 0 drift)" : "") + ":  sheet | t = 0 | t = 1.5 | t = 2.25", X, Y + 14);
      for (const [kd, t] of cells) { const [s, w, h] = cell(v, kd, X, Y + 22, z, t); g += s; X += w + 6; hMax = Math.max(hMax, h); } X += 24; }
    Y += hMax + 40; }
  await shoot(g, W, Math.ceil(Y), OUT + (cur ? "-current" : "") + ".png"); }
// 2. 2x crops: sheet | still, 3 views per row
{ let g = "", Y = 0; const W = 1800, z = 2.0, rows = [views.slice(0, 3), views.slice(3)];
  for (const row of rows) { let X = 6, hMax = 0;
    for (const v of row) { g += label(v + ": sheet | trace t = 0 (2x)", X, Y + 14); for (const kd of ["sheet", "trace"]) { const [s, w, h] = cell(v, kd, X, Y + 22, z, 0); g += s; X += w + 4; hMax = Math.max(hMax, h); } X += 16; }
    Y += hMax + 40; }
  await shoot(g, W, Math.ceil(Y), OUT + "-2x.png"); }
console.log(JSON.stringify(Object.fromEntries(views.map((v) => [v, { blades: info[v].nb, box: info[v].b.map(Math.round) }]))));
