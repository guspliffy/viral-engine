// Kelpie proof v2: each traced view beside its sheet crop (same scale), then the poses the shots need (POSES.md), each posed from the rig,
// and the leg gate (legcheck.mjs judge / pairJudge on every leg drawKelpie logs) for every pose shown.
//   node tools/svg2d/lib/folklore/cast/kelpie-proof.mjs [out.png] [--crops]  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-proof-v2.png
//   --crops also writes 2x crops of the leg joins, hooves, neck/head join and weeds next to it (<out>-crop-<n>.png)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpie, SHOT } from "./kelpie.mjs";
import { neckLow } from "./kelpie-rig.mjs";
import { loadTraced } from "./traced.mjs";
import { judge, pairJudge } from "../../../legcheck.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const DIR = "/mnt/project-files/base-folklore/kelpie-cast", args = process.argv.slice(2), OUT = args.find((a) => a.endsWith(".png")) || `${DIR}/kelpie-proof-v2.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/kelpie-seeds.json", import.meta.url)));
const TR = new URL("./trace/kelpie/", import.meta.url), sheet = `file://${cfg.src}`;
const W = 1800, PAPER = "#faede0", INK = "#6a3b2a"; let g = "", Y = 0;
const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
// 1. views beside the sheet
const views = ["stand", "bowl", "half", "tq", "tqhalf", "front"], s = 1.05;
for (const row of [views.slice(0, 3), views.slice(3)]) {
  let X = 20, hMax = 0; const top = Y + 34;
  for (const v of row) hMax = Math.max(hMax, (cfg.views[v].box[3] - cfg.views[v].box[1]) * s);
  for (const v of row) { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
    g += `<clipPath id="c${v}"><rect x="${X}" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${X - bx * s}" y="${top - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>`;
    const T = loadTraced(TR, v);
    g += label(v + " (sheet | trace, palette sheet)", X, top - 10, 18);
    g += drawKelpie({ view: v, x: X + (T.origin[0] / 4) * s, y: top + (T.origin[1] / 4) * s + hMax + 8, H: (T.Hpx / 4) * s, id: "k" + v, palette: "sheet" });
    X += w + 30; }
  Y = top + 2 * hMax + 30;
}
// 2. poses (film colours). [label, view, pose, flip]
const lowH = neckLow(1, "half"), lowB = neckLow(1, "bowl");
const POSES = [
  ["stand, side (shots 5, 8c, 11, 28)", "stand", { ground: true }],
  ["stand, neck LOW half (11, 28)", "stand", { ground: true, ...neckLow(1, "half") }],
  ["stand, neck 0.5 (11 lowering)", "stand", { ground: true, ...neckLow(0.5) }],
  ["half-kneel (12, 4)", "half", { ground: true }],
  ["bow / kneel (12, 13)", "bowl", { ground: true }],
  ["front stand (5, 8c)", "front", { ground: true }],
  ["3/4 stand (41)", "tq", { ground: true }],
  ["3/4 half-kneel (41)", "tqhalf", { ground: true }],
  ["3/4 stand, neck 0.5", "tq", { ground: true, neck: -25, head: 12 }],
  ["stand, mane + tail t = 0", "stand", { ground: true, t: 0 }],
  ["stand, mane + tail t = 1.5", "stand", { ground: true, t: 1.5 }],
  ["stand, near fore +10 / far hind -8", "stand", { ground: true, upperFN: 10, upperHF: -8 }],
];
const only = (process.env.POSES || "").split(",").filter(Boolean).map(Number);
const H = 34, colW = 450, gate = []; let n = 0; const rowsY = [];
const shown = POSES.map((p, i) => [p, i]).filter(([, i]) => !only.length || only.includes(i));
g += label("Poses from the rig (film palette, H = " + H + " px; every pose logged to the leg gate)", 20, Y + 24, 22);
Y += 40;
let col = 0, rowTop = Y, rowH = 7.2 * H + 70;
for (const [[lab, v, pose], i] of shown) {
  if (col === 4) { col = 0; rowTop += rowH + 10; }
  const x = 30 + col * colW + (v === "front" ? 4 * H : 4.4 * H), y = rowTop + 7.2 * H + 10;
  globalThis.__LEGLOG = []; g += drawKelpie({ view: v, x, y, H, pose, id: "p" + i });
  const L = globalThis.__LEGLOG; globalThis.__LEGLOG = null;
  const fs = []; for (const e of L) for (const f of judge(e)) fs.push(`${e.owner.split(".")[1]} ${f.kind} ${f.text}`);
  const pj = pairJudge(L); for (const f of pj) fs.push(`pair ${f.kind} ${f.text}`);
  gate.push({ lab, view: v, legs: L.length, fs });
  g += label(`${i + 1}. ${lab}`, 30 + col * colW, rowTop + 7.2 * H + 40, 15) + label(fs.length ? "gate: " + fs.length + " finding(s)" : "gate: clean", 30 + col * colW, rowTop + 7.2 * H + 58, 14);
  col++;
}
Y = rowTop + rowH + 10;
const Ht = Math.ceil(Y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kelpie-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
console.log("LEG GATE (legcheck judge + pairJudge, " + gate.reduce((a, q) => a + q.legs, 0) + " legs in " + gate.length + " poses)");
for (const q of gate) { console.log(` ${q.fs.length ? "FINDINGS" : "clean   "} ${q.lab} [${q.view}] (${q.legs} legs)`); for (const f of q.fs) console.log("      " + f); }
