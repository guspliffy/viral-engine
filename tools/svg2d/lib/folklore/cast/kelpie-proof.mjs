// Kelpie proof v5 (part 5: blend fades the from horse, low-neck throat at 200 H): each traced view beside its sheet crop (same scale), then the poses the shots need (POSES.md), each posed from the rig,
// and the leg gate (legcheck.mjs judge / pairJudge on every leg drawKelpie logs) for every pose shown.
//   node tools/svg2d/lib/folklore/cast/kelpie-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-proof-v5.png
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpie, blendKelpie, SHOT } from "./kelpie.mjs";
import { neckLow } from "./kelpie-rig.mjs";
import { loadTraced } from "./traced.mjs";
import { judge, pairJudge } from "../../../legcheck.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const DIR = "/mnt/project-files/base-folklore/kelpie-cast", args = process.argv.slice(2), OUT = args.find((a) => a.endsWith(".png")) || `${DIR}/kelpie-proof-v5.png`;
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
  ["3/4 stand, neck half-way to 3/4 half-kneel", "tq", { ground: true, ...neckLow(0.5, "tqhalf", "tq") }],
  ["stand, mane + tail t = 0", "stand", { ground: true, t: 0 }],
  ["stand, mane + tail t = 1.5", "stand", { ground: true, t: 1.5 }],
  ["stand, mane + tail t = 2.25", "stand", { ground: true, t: 2.25 }],
];   // (Fable fix 6: the K1 leg swing is locked to 0, no weight-shift pose any more: upperFN +10 / upperHF -8 is gone)
const only = (process.env.POSES || "").split(",").filter(Boolean).map(Number);
const H = 34, colW = 450, gate = []; let n = 0; const rowsY = [];
const shown = POSES.map((p, i) => [p, i]).filter(([, i]) => !only.length || only.includes(i));
g += label("Poses from the rig (film palette, H = " + H + " px; every pose logged to the leg gate)", 20, Y + 24, 22);
Y += 40;
let col = 0, rowTop = Y, rowH = 8.8 * H + 70;
for (const [[lab, v, pose], i] of shown) {
  if (col === 4) { col = 0; rowTop += rowH + 10; }
  const x = 30 + col * colW + (v === "front" ? 4 * H : v === "bowl" || v === "half" ? 5.6 * H : 4.4 * H), y = rowTop + 8.8 * H + 10;
  globalThis.__LEGLOG = []; g += drawKelpie({ view: v, x, y, H, pose, id: "p" + i });
  const L = globalThis.__LEGLOG; globalThis.__LEGLOG = null;
  const fs = [], cr = [];   // fs = legcheck.mjs judge as it is; cr = the creature check (reports3/e-kelpie.md 3): LEG_RATIO only when the thigh/shin drifts > 12 % from the drawing's own (restRatio), KNEE_BACK limit 0.06 x leg / H,
  // FOOT_UP not judged on a drawn fold (drawnFold); the rig keeps its bone lengths, so a change from the drawing is the real fault
  const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const e of L) { const th = dd(e.hip, e.knee), sh = dd(e.knee, e.ankle), nm = e.owner.split(".")[1];
    for (const f of judge(e)) { fs.push(`${nm} ${f.kind} ${f.text}`);
      if (f.kind === "LEG_RATIO") { if (Math.abs(Math.log(th / sh / e.restRatio)) > 0.12) cr.push(`${nm} LEG_RATIO drift ${(th / sh).toFixed(2)} vs drawn ${e.restRatio.toFixed(2)}`); }
      else if (f.kind === "KNEE_BACK") { if (f.v > 0.06 * (th + sh) / e.headH) cr.push(`${nm} ${f.kind} ${f.text}`); }
      else if (f.kind === "FOOT_UP" && e.drawnFold) { /* the drawn fold */ } else cr.push(`${nm} ${f.kind} ${f.text}`); } }
  const pj = pairJudge(L); for (const f of pj) fs.push(`pair ${f.kind} ${f.text}`);
  gate.push({ lab, view: v, legs: L.length, fs, cr });
  g += label(`${i + 1}. ${lab}`, 30 + col * colW, rowTop + 8.8 * H + 40, 15) + label((fs.length ? "gate: " + fs.length + " finding(s)" : "gate: clean") + ", creature check: " + (cr.length ? cr.length + " finding(s)" : "clean"), 30 + col * colW, rowTop + 8.8 * H + 58, 14);
  col++;
}
Y = rowTop + rowH + 10;
// 3. blends (Fable fix 7): a cross-fade of two drawings at 25 / 50 / 75 % (the blade counts differ 7 / 6 / 5: never morphed), aligned on the croup; every drawing is leg-gated above
g += label("Blends (cross-fade, croup aligned): stand > half > bow and 3/4 stand > 3/4 half-kneel at 25 / 50 / 75 %", 20, Y + 24, 22); Y += 40;
for (const [from, to] of [["stand", "half"], ["half", "bowl"], ["tq", "tqhalf"]]) {
  [0.25, 0.5, 0.75].forEach((u, i) => {
    const bx = 30 + i * colW + 4.8 * H, by = Y + 8.8 * H + 10;
    g += blendKelpie({ from, to, u, x: bx, y: by, H, id: `bl${from}${to}${i}` });
    g += label(`${from} > ${to} ${u * 100} %`, 30 + i * colW, Y + 8.8 * H + 40, 15);
  });
  Y += rowH + 10;
}
// 4. mane and tail at 2 x H (68 px), t = 0 / 1.5 / 2.25 (Fable fix 1-3, 7), cropped to the organ; then the low-neck pose's mane
const H2 = 68, cw = 590, ch = Math.round(4.4 * H2);
g += label("Mane (stand, 2 x H) at t = 0 / 1.5 / 2.25 and with the neck low; tail at t = 0 / 1.5 / 2.25", 20, Y + 24, 22); Y += 40;
const crop = (id, x0, y0, w, h, inner) => `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const mrow = Y;
[0, 1.5, 2.25].forEach((t, i) => {   // stand: the mane sits at x -0.9..3.4 H, y 5.7..8.5 H above the sole
  const X = 20 + i * (cw + 10), ox = X + 1.2 * H2, oy = mrow + 8.8 * H2 + 0 - 4.6 * H2 + 0;
  g += crop("m" + i, X, mrow, cw, ch, drawKelpie({ view: "stand", x: ox, y: mrow + 9.1 * H2, H: H2, pose: { ground: true, t }, id: "m" + i }));
  g += label("mane t = " + t, X + 6, mrow + 16, 14);
});
Y = mrow + ch + 10; const trow = Y;
[0, 1.5, 2.25].forEach((t, i) => {
  const X = 20 + i * (cw + 10);
  g += crop("t" + i, X, trow, cw, Math.round(5.1 * H2), drawKelpie({ view: "stand", x: X + 4.4 * H2, y: trow - 2.35 * H2 + 7.9 * H2, H: H2, pose: { ground: true, t }, id: "t" + i }));
  g += label("tail t = " + t, X + 6, trow + 16, 14).replace("<text ", '<text stroke="#faede0" stroke-width="3" paint-order="stroke" ');
});
Y = trow + Math.round(5.1 * H2) + 10; const lrow = Y;
[0, 1.5, 2.25].forEach((t, i) => {   // the low-neck pose (neck low 2.6 H reach, mane up-back)
  const X = 20 + i * (cw + 10);
  g += crop("l" + i, X, lrow, cw, Math.round(5.6 * H2), drawKelpie({ view: "stand", x: X + 0.2 * H2, y: lrow + 9.6 * H2, H: H2, pose: { ground: true, t, ...neckLow(1, "half") }, id: "l" + i }));
  g += label("neck low, mane t = " + t, X + 6, lrow + 16, 14);
});
Y = lrow + Math.round(5.6 * H2) + 10;
// 5. part 5: the low-neck throat / chest junction at 200 H (crop 480 x 340 = 2.4 x 1.7 H, plus the neck at 100 H), neck low 1 and 0.75
g += label("Low-neck throat at H = 200 (crop 2.4 x 1.7 H: throat-chest junction + throatlatch) for neck low 1.0 / 0.75 / 0.5, and the whole low neck at H = 100", 20, Y + 24, 22); Y += 40;
{ const H3 = 200, wx = 2.2, wy = 4.8, ww = 2.4, wh = 1.7, trow2 = Y;
  [1, 0.75, 0.5].forEach((u, i) => { const X = 20 + i * (ww * H3 + 20);
    g += crop("th" + i, X, trow2, ww * H3, wh * H3, drawKelpie({ view: "stand", x: X - wx * H3, y: trow2 + (wy + wh) * H3, H: H3, pose: { ground: true, ...neckLow(u, "half") }, id: "th" + i }));
    g += label("neck low " + u, X + 6, trow2 + 16, 14); });
  Y = trow2 + wh * H3 + 10;
  const H4 = 100; g += crop("thw", 20, Y, 4.6 * H4, 4.6 * H4, drawKelpie({ view: "stand", x: 20 - 0.9 * H4, y: Y + 8.4 * H4, H: H4, pose: { ground: true, ...neckLow(1, "half") }, id: "thw" }));
  Y += 4.6 * H4 + 10; }
const Ht = Math.ceil(Y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kelpie-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
console.log("LEG GATE (legcheck judge + pairJudge, " + gate.reduce((a, q) => a + q.legs, 0) + " legs in " + gate.length + " poses)");
for (const q of gate) { console.log(` ${q.fs.length ? "FINDINGS" : "clean   "} ${q.lab} [${q.view}] (${q.legs} legs)   creature check: ${q.cr.length ? q.cr.length + " finding(s)" : "clean"}`); for (const f of q.fs) console.log("      " + f); for (const f of q.cr) console.log("      CREATURE " + f); }
