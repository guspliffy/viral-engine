// Kelpie LONG back proof v3 (part 5: the growth rows start at 2.5 KH, the default minimum; v2 = v1 + Fable fixes 1-7: belly patch, tq K3 head, folded fore legs, kneel head 15 deg down, tq hind hooves on the ground at every stretch, withers line, limb underlay; 2x crops at the end): each K3-d drawing beside its sheet crop (same scale, sheet palette), then the back stretch at 25/50/75/100 %
// of the 1.0 -> 4.0 KH range (film palette), every pose logged to the leg gate (legcheck judge / pairJudge).
//   node tools/svg2d/lib/folklore/cast/kelpie-long-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-long-proof-v3.png (+ .partN.jpg, 1200 px wide)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpieLong, VIEWS, STRETCH0 } from "./kelpie-long.mjs";
import { loadTraced } from "./traced.mjs";
import { judge, pairJudge } from "../../../legcheck.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const DIR = "/mnt/project-files/base-folklore/kelpie-cast", args = process.argv.slice(2), OUT = args.find((a) => a.endsWith(".png")) || `${DIR}/kelpie-long-proof-v3.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/kelpie-long-seeds.json", import.meta.url)));
const TR = new URL("./trace/kelpie-long/", import.meta.url), sheet = "file:///mnt/project-files/base-folklore/sheets/kelpie/K3-d.png";
const W = 1800, PAPER = "#faede0", INK = "#6a3b2a"; let g = "", Y = 0;
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const gate = []; let RAW = 0;
function drawGate(lab, view, args) {
  globalThis.__LEGLOG = []; const s = drawKelpieLong(args); const L = globalThis.__LEGLOG; globalThis.__LEGLOG = null;
  // creature gate (the proposal of reports3/e-kelpie.md, applied here in the proof only): the human thigh/shin band is replaced by "thigh/shin vs the drawing's own"
  // (a rigid rig keeps its bone lengths, unposed = 0 change); FOOT_UP on a drawn fold (kneeling fore legs) is the drawing. Raw findings are counted in RAW.
  const fs = []; for (const e of L) for (const f of judge(e)) { RAW++;
    if (f.kind === "LEG_RATIO" && e.restRatio) { const r = Number(/thigh\/shin ([\d.]+)/.exec(f.text)[1]); if (Math.abs(Math.log(r / e.restRatio)) <= 0.12) continue; }
    if (f.kind === "FOOT_UP" && e.drawnFold) continue;
    fs.push(`${e.owner.split(".")[1]} ${f.kind} ${f.text}`); }
  for (const f of pairJudge(L)) fs.push(`pair ${f.kind} ${f.text}`);
  gate.push({ lab, view, legs: L.length, fs }); return [s, fs];
}
const ORDER = ["stand", "kneel", "tqkneel", "tq"], S0 = STRETCH0();
// 1. sheet | trace at the drawn stretch. sheet px = 1x, H 46.75 px
const SC = 1, GX = 910;
for (const v of ORDER) {
  const c = cfg.views[v], [bx, by, bx1, by1] = c.box, w = bx1 - bx, h = (by1 - by) * SC, top = Y + 30, Hs = c.Hpx / 4 * SC, T = loadTraced(TR, v), ch = VIEWS[v].joints.chest;
  g += `<clipPath id="c${v}"><rect x="10" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${10 - bx}" y="${top - by}" width="1672" height="941"/></g>`;
  g += label(`${v}: sheet (left) | traced + rigged, sheet palette, stretch ${S0[v]} KH (right)`, 10, top - 8);
  const ox = GX + T.origin[0] / 4 * SC + ch[0] * Hs, oy = top + T.origin[1] / 4 * SC;
  const [s, fs] = drawGate(`${v} as traced`, v, { view: v, x: ox, y: oy, H: Hs, pose: { ground: true }, id: "a" + v, palette: "sheet" });
  g += s + (fs.length ? label("gate: " + fs.length + " finding(s)", GX, top + h + 14, 14) : "");
  Y = top + h + 24;
}
// 2. stretch 25/50/75/100 % of 1.0..4.0 KH, film palette
const H = 34, PCT = [[0, 2.5], [1 / 3, 3], [2 / 3, 3.5], [1, 4]];
g += label(`Back stretch (film palette, H = ${H}): 2.5 / 3.0 / 3.5 / 4.0 KH (2.5 = the default minimum); each pose logged to the leg gate`, 10, Y + 26, 20); Y += 40;
for (const v of ORDER) {
  const hh = (v === "stand" ? 9.6 : v === "tq" ? 10.2 : v === "kneel" ? 7.0 : 8.4) * H + 40;
  for (let i = 0; i < 4; i += 2) {
    for (let j = 0; j < 2; j++) {
      const [p, st] = PCT[i + j], x0 = 10 + j * 900, ox = x0 + 12.4 * H;
      const [s, fs] = drawGate(`${v} ${st} KH`, v, { view: v, x: ox, y: Y + hh - 34, H, stretch: st, pose: { ground: true }, id: `s${v}${i + j}` });
      g += s + label(`${v} ${st} KH  gate: ${fs.length ? fs.length + " finding(s)" : "clean"}`, x0, Y + hh - 8, 14);
    }
    Y += hh;
  }
}
// 3. mane/tail drift + a stretch that animates (one view, 3 frames)
g += label("Back growing 2.5 -> 3.0 -> 4.0 KH + mane/tail drift (stand, t = 0 / 1 / 2)", 10, Y + 24, 20); Y += 34;
{ const hh = 9.6 * H + 30;
  [[2.5, 0], [3, 1], [4, 2]].forEach(([st, t], j) => { const x0 = 10 + (j % 2) * 900; if (j === 2) { Y += hh; }
    const [s, fs] = drawGate(`stand ${st} KH t=${t}`, "stand", { view: "stand", x: x0 + 12.4 * H, y: Y + hh - 30, H, stretch: st, pose: { ground: true }, t, id: "m" + j });
    g += s + label(`stand ${st} KH t=${t} gate: ${fs.length ? fs.length + " finding(s)" : "clean"}`, x0, Y + hh - 6, 14); });
  Y += hh; }
// 4. 2x crops (H 68 = 2 x the cast H 34): kneel + tqkneel fore legs, stand belly root + fore legs
g += label("2x crops (H = 68, film palette): kneel + tqkneel folded fore legs, stand belly / fore-leg root and fore legs (stretch 2.5 KH)", 10, Y + 24, 20); Y += 34;
{ const wins = [["kneel", [2.1, -0.08, 6.1, 1.4], "kneel fore legs"], ["tqkneel", [1.1, -0.08, 5.5, 1.4], "tqkneel fore legs"], ["stand", [4.7, 3.3, 6.1, 4.6], "stand belly root (H 100)", 100], ["stand", [6.2, 0.0, 7.4, 3.9], "stand fore legs"], ["kneel", [7.0, 0.9, 9.6, 3.4], "kneel head (H 68)"], ["tq", [4.1, 6.4, 6.5, 9.6], "tq head"]];
  let x0 = 10, rowH = 0;
  wins.forEach(([v, [a, b, c, d], lab, hs], i) => { const H2 = hs ?? 68, w = (c - a) * H2, h = (d - b) * H2; if (x0 + w > W - 10) { x0 = 10; Y += rowH + 30; rowH = 0; }
    const ax = VIEWS[v].joints.chest[0], oy = Y + 20 + h + b * H2, ox = x0 + (ax - a) * H2;   // window top-left = (x0, Y + 20)
    g += `<clipPath id="w${i}"><rect x="${x0}" y="${Y + 20}" width="${w}" height="${h}"/></clipPath><rect x="${x0}" y="${Y + 20}" width="${w}" height="${h}" fill="#e9dccb"/><g clip-path="url(#w${i})">` + drawKelpieLong({ view: v, x: ox, y: oy, H: H2, stretch: 2.5, pose: { ground: true }, id: "w" + i }) + "</g>" + label(lab, x0, Y + 14, 13);
    x0 += w + 16; rowH = Math.max(rowH, h + 20); });
  Y += rowH + 30; }
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kelpie-long-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
console.log("RAW human-band findings (not counted): " + RAW);
console.log("LEG GATE, creature check (" + gate.reduce((a, q) => a + q.legs, 0) + " legs in " + gate.length + " poses)");
for (const q of gate) { console.log(` ${q.fs.length ? "FINDINGS" : "clean   "} ${q.lab} (${q.legs} legs)`); for (const f of q.fs) console.log("      " + f); }
