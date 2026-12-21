// Kelpie walk proof v1: each K4-b drawing beside its sheet crop (traced, palette sheet), then the walk cycle as a strip (side 4 drawings x2, front A / mirror) + leg gate.
//   node tools/svg2d/lib/folklore/cast/kelpie-walk-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-walk-proof-v3.png
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpieWalk } from "./kelpie-walk.mjs";
import { loadTraced } from "./traced.mjs";
import { judge, pairJudge } from "../../../legcheck.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const DIR = "/mnt/project-files/base-folklore/kelpie-cast", OUT = process.argv.slice(2).find((a) => a.endsWith(".png")) || `${DIR}/kelpie-walk-proof-v3.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/kelpie-walk-seeds.json", import.meta.url))), TR = new URL("./trace/kelpie-walk/", import.meta.url), sheet = `file://${cfg.sheet}`;
const W = 1800, PAPER = "#faede0", INK = "#6a3b2a"; let g = "", Y = 0;
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
// 1. each drawing beside its sheet crop (sheet px scale s; the sheet image is 1672 x 941)
const s = 0.62, VIEWS = [["w1", "walk 1"], ["w2", "walk 2"], ["w3", "walk 3"], ["w4", "walk 4"], ["f6", "front 6"]];
for (const [v, lab] of VIEWS) {
  const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s, top = Y + 26, T = loadTraced(TR, v);
  g += `<clipPath id="c${v}"><rect x="20" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${20 - bx * s}" y="${top - by * s}" width="${1672 * s}" height="${941 * s}"/></g>`;
  g += label(lab + " (sheet | trace)", 20, top - 8);
  const tx = 20 + w + 30 + (T.origin[0] / 4) * s * 1, ty = top + (T.origin[1] / 4) * s;
  g += drawKelpieWalk(v === "f6" ? "front" : "side", v === "f6" ? 0 : Number(v[1]) - 1, 20 + w + 30 + w / 2, top + h - 4, (T.Hpx / 4) * s, { id: "k" + v, palette: "sheet" });
  Y = top + h + 8;
}
// 2. the cycle as a strip, film colours; leg gate on every frame
const H = 34, gate = []; Y += 20; g += label("Walk cycle strip (film palette, H = " + H + " px; sides: drawings 1-4, then front A / mirror B); every frame logged to the leg gate", 20, Y + 4, 20); Y += 20;
const FR = [["side", 0], ["side", 1], ["side", 2], ["side", 3], ["front", 0], ["front", 1]];
const cw = 440, rowH = 8.2 * H + 40; let i = 0;
for (const [d, ph] of FR) {
  const col = i % 4, x = 20 + col * cw + 220 + (d === 'front' ? -60 : 0), y = Y + 7.6 * H + Math.floor(i / 4) * rowH;
  globalThis.__LEGLOG = []; g += drawKelpieWalk(d, ph, x, y, H, { id: "f" + i, t: i * 0.25 });
  const L = globalThis.__LEGLOG; globalThis.__LEGLOG = null; const fs = [];
  for (const e of L) for (const f of judge(e)) fs.push(`${e.owner.split(".")[1]} ${f.kind} ${f.text}`);
  for (const f of pairJudge(L)) fs.push(`pair ${f.kind} ${f.text}`);
  gate.push({ lab: `${d} ${ph}`, legs: L.length, fs }); g += label(`${d} ${ph}`, 20 + col * cw, y + 28, 14) + label(fs.length ? fs.length + " finding(s)" : "clean", 20 + col * cw, y + 44, 13); i++;
}
Y += 2 * rowH;
const Ht = Math.ceil(Y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kelpie-walk-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
for (const q of gate) { console.log(` ${q.fs.length ? "FINDINGS" : "clean   "} ${q.lab} (${q.legs} legs)`); for (const f of q.fs) console.log("      " + f); }
