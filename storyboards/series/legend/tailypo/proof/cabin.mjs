// Proof sheets of the cabin (C1).   node storyboards/series/legend/tailypo/proof/cabin.mjs <views | BED | RISE | UNDER | moods | motion | one VIEW[:shot] ...> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../../../../tools/svg2d/lib/legend-tp-look.mjs";
import * as PL from "../../../../../tools/svg2d/lib/legend-tp-plan.mjs";
import * as CB from "../../../../../tools/svg2d/lib/legend-tp-cabin.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const KB = [];
export function frame(view, { mood, dummies = 0, ...st } = {}) {
  const shot = st.shot ?? CB.shotOf(view); TP.mood(mood ?? CB.moodOf(shot)); const R = CB.set(view, { t: 1.3, ...st, shot }), V = PL.VIEWS[view], kb = Math.round((R.back + R.glow + R.mid + R.front + R.vig).length / 1024); KB.push([view, kb]);
  let d = ""; if (dummies) for (const [n, h] of Object.entries(V.heads ?? {})) d += `<ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.36}" ry="${h.k * 0.5}" fill="${n === "it" ? "#15121d" : n === "ada" ? TP.M.skin : TP.M.pskin}" opacity=".8" stroke="#fff" stroke-width="4"/>`;
  return { svg: `<g>${R.back}${R.glow}${R.mid}${d}${R.front}${R.vig}</g>${TP.grade()}${TP.vignette()}`, kb, R };
}
const cell = (x, y, w, inner, name = "") => `<svg x="${x}" y="${y}" width="${w - 6}" height="${Math.round((w - 6) * 16 / 9)}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>${inner}</svg>` + lab(name, x + 6, y + 20);
const key = (f) => `<image href="file://${REF}${f}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TP.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/cb-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, KB.map((q) => q.join(" ")).join(", "));
}
const S = {
  async BED() { await sheet("cabin-BED", 1500, 889, cell(0, 0, 500, key("key-I1.jpg"), "key I1") + cell(500, 0, 500, frame("BED").svg, "BED fire") + cell(1000, 0, 500, frame("BED", { shot: 26 }).svg, "26 gold")); },
  async RISE() { await sheet("cabin-RISE", 1000, 889, cell(0, 0, 500, key("key-I9.jpg"), "key I9") + cell(500, 0, 500, frame("RISE").svg, "RISE")); },
  async UNDER() { await sheet("cabin-UNDER", 1000, 889, cell(0, 0, 500, key("key-I8.jpg"), "key I8") + cell(500, 0, 500, frame("UNDER").svg, "UNDER")); },
  async moods() { let s = ""; Object.keys(TP.MOODS).forEach((m, i) => { const sh = [1, 6, 13, 16, 19, 12, 26][i]; s += cell(i * 300, 0, 300, frame("BED", { mood: m, shot: sh }).svg, `${m} (${sh})`); }); await sheet("cabin-moods", 2100, 533, s, 2100); },
  async motion() { let s = ""; [["POINT", { pan: 0 }], ["POINT", { pan: 1000 }], ["POINT", { pan: 2000 }], ["LOOKBACK", { door: 0.6 }], ["LOOKBACK", { door: 0.25 }], ["LOOKBACK", { door: 0 }], ["UNDER", { lift: 0 }], ["UNDER", { lift: 0.5 }], ["PINCH", { bulge: [[760, 1150, 190, 150, 70]] }], ["BED", { t: 1.3 }], ["BED", { t: 1.5 }], ["BED", { t: 1.7 }], ["ADA", {}], ["MORNING", {}]].forEach(([v, o], i) => { s += cell((i % 7) * 300, Math.floor(i / 7) * 534, 300, frame(v, o).svg, v + " " + JSON.stringify(o)); }); await sheet("cabin-motion", 2100, 1068, s, 2100); },
  async views(list = Object.keys(PL.VIEWS), name = "cabin-views", w = 276, n = 9, max = 2484, dummies = 0) { let s = ""; list.forEach((q, i) => { const [v, shot] = q.split(":"); s += cell((i % n) * w, Math.floor(i / n) * (w * 16 / 9 + 2), w, frame(v, { dummies, ...(shot ? { shot } : {}) }).svg, q + " " + (shot ?? CB.shotOf(v))); }); const m = Math.min(n, list.length); await sheet(name, m * w, Math.ceil(Math.ceil(list.length / n) * (w * 16 / 9 + 2)), s, max); },
};
if (process.argv[1].endsWith("cabin.mjs")) { if (S[arg[0]]) await S[arg[0]](); else await S.views(arg, "cabin-look", 400, 5, 1500, 1); }
