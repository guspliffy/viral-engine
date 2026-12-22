// Proof sheets of La Sayona (A1).   node tools/svg2d/lib/folklore/cast/sayona-proof.mjs <sheet> [outdir]     sheets: see SHEETS below
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as SP from "../../legend-say-plan.mjs";
import * as S from "./sayona.mjs";
import { sayGlass, roundRect } from "./sayona-glass.mjs";
const { M, E } = SY, { sayHead } = S;
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const which = process.argv[2] ?? "heads", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/sayona/sheets";
const lab = (s, x, y, z = 16) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const bg = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c ?? M.night}"/>`;
const cell = (x, y, w, h, n, inner, c) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}">${bg(w, h, c)}${inner}${n === "" ? "" : lab(n, 6, 18)}</svg>`;
const neck = (h, k, bone) => { const [x, y] = h.at.neckTop, c = bone ? M.bone : M.sskin; return `<path d="M${x - .12 * k},${y - .1 * k} L${x - .13 * k},${y + .2 * k} H${x + .13 * k} L${x + .12 * k},${y - .1 * k}Z" fill="${c}" stroke="${E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y + .16 * k} H${x + .13 * k} V${y + .4 * k} Q${x + .5 * k},${y + .5 * k} ${x + .55 * k},${y + 1.4 * k} H${x - .6 * k} Q${x - .5 * k},${y + .5 * k} ${x - .13 * k},${y + .4 * k}Z" fill="${M.dress}" stroke="${E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (o) => { const h = sayHead({ t: 1.2, ...o }); return h.back + neck(h, o.k, (o.true ?? 0) > .6) + h.front; };
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined in the svg:", svg.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sy-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
export { sheet, cell, lab, bg, one, img, neck };
const SHEETS = {
  async try1() {
    SY.mood("amber"); let s = ""; const w = 300, h = 400, k = 190, o = { x: 150, y: 140, k };
    [[{ yaw: 0 }, "0"], [{ yaw: 32, expr: "amused" }, "32"], [{ yaw: 58 }, "58"], [{ yaw: 85, expr: "charmed" }, "85"], [{ yaw: 32, teeth: 3 }, "t3"], [{ yaw: 0, true: 1 }, "bone"], [{ yaw: 32, true: 1, teeth: 5 }, "bone 5"], [{ yaw: 0, true: 1, teeth: 5, jaw: .5 }, "jaw .5"], [{ yaw: 140 }, "140"], [{ yaw: 85, true: 1, teeth: 2 }, "85 bone"], [{ yaw: -40, true: 1, teeth: 5, jaw: .7, k: 120 }, "jaw -40"], [{ yaw: 0, true: .5 }, "true .5"]].forEach(([q, n], i) => { s += cell((i % 4) * w, Math.floor(i / 4) * h, w, h, n, one({ ...o, ...q })); });
    await sheet("try1", 1200, 1200, s);
  },
  async try2() {
    SY.mood("amber"); let s = ""; const w = 300, h = 500, k = 130, P = (pose, st, hd) => { const b = S.sayBody(pose, { x: 150, y: 110, k, t: 1, ...st }), q = sayHead({ t: 1, ...b.at.headAt, ...hd }); return q.back + b.back + b.front + q.front + b.hands; };
    const L = [["front", P("front", {}, { yaw: 30, expr: "amused" })], ["front chin", P("front", { armR: { pose: "touch", grip: [250, 190], aim: -30 } }, { yaw: 30 })], ["table", P("table", { tableY: 330 }, { yaw: -8, expr: "kitchen" })], ["over", P("over", { benchY: 330 }, { yaw: -22, teeth: 4 })], ["jaw", P("jaw", { flip: true, x: 130, benchY: 330 }, { yaw: -50, true: 1, teeth: 5, jaw: .6 })], ["sideL", P("sideL", { flip: true }, { yaw: -82, expr: "charmed" })],
      ["train", S.sayBody("train", { x: 280, y: 200, k: 50, t: 1 }).front], ["mirror", sayGlass("mirror", { rect: { x0: 10, y0: 100, x1: 286, y1: 210 }, head: { k: 110, y: 160 } }).svg], ["side", sayGlass("sideWindow", { rect: { x0: 10, y0: 30, x1: 286, y1: 480 }, head: { x: 140, y: 200, k: 170 }, teeth: 2, shh: 1 }).svg], ["fog", sayGlass("fog", { rect: { x0: 5, y0: 30, x1: 290, y1: 480 }, head: { x: 170, y: 200, k: 170 }, teeth: 3, jaw: .1, wiped: { path: [[20, 400], [120, 250], [280, 200]], w: 80, u: .7 } }).svg], ["pot", sayGlass("pot", { outline: Array.from({ length: 12 }, (_, i) => [146 + 135 * Math.cos(i * Math.PI / 6), 240 + 135 * Math.sin(i * Math.PI / 6)]), head: { x: 146, y: 210, k: 150 } }).svg], ["tooth", S.sayTooth({ x: 150, y: 250, k: 420, u: 1 }).svg]];
    L.forEach(([n, q], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, n, q, "#3a3a66"); }); await sheet("try2", 1800, 1000, s, 1500);
  },
};
if (process.argv[1]?.endsWith("sayona-proof.mjs")) await (SHEETS[which] ?? (() => { console.log("sheets:", Object.keys(SHEETS).join(" ")); }))();
