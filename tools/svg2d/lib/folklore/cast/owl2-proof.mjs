// Proof sheets of La Lechuza (A1).   node tools/svg2d/lib/folklore/cast/owl2-proof.mjs <sheet> [outdir]     sheets: kit heads bodies frame0 motion states; size = KB of a whole owl
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import { kit } from "./owl2-feathers.mjs";
import * as O from "./owl2.mjs";
const { M, E } = LZ;
const require = createRequire("/home/user/viral-engine/x.js");
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const which = process.argv[2] ?? "", OUT = process.argv[3] || "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
export const lab = (s, x, y, z = 16) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
export const cell = (x, y, w, h, name, inner, vb = [w, h, 0, 0], c) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb[2] ?? 0} ${vb[3] ?? 0} ${vb[0]} ${vb[1]}"><rect x="${vb[2] ?? 0}" y="${vb[3] ?? 0}" width="${vb[0]}" height="${vb[1]}" fill="${c ?? "#2a1b4e"}"/>${inner}</svg>` + (name ? lab(name, x + 6, y + 18) : "");
export const img = (f, x, y, w, h) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"${h ? ` height="${h}"` : ""}/>`;
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LZ.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined in the svg:", svg.match(/.{80}(NaN|undefined).{30}/)?.[0]);
  const { chromium } = require("playwright");
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ow-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "90", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const HD = (o) => { const h = O.owlHead({ rim: { side: -1, col: E.moonRim, a: 1 }, candle: { side: -1, a: 1 }, ...o }), k = o.k, [x, y] = h.at.neckTop, b = [x + .02 * k, y + .75 * k]; return O.neck({ from: b, to: h.at.neckTop, dirFrom: -90, dirTo: h.at.neckDir - 180, k, w0: .3, w1: .215, wring: .3 + (o.tip ?? 0) / 40 + Math.abs(o.yaw ?? 0) / 240, candle: { side: -1, a: 1 }, rim: { side: 1, a: .8 } }) + h.back + h.front; };
const V = LP.VIEWS, MOON = { side: -1, col: E.moonRim, a: 1 }, CAN = { side: 1, col: E.rim, a: 1 };
const KEYS = [["sill", V.WIN, "crop-I1-her.jpg", 674, 1100, { smile: 1 }, { rim2: CAN, candle: { side: -1, a: 1 } }], ["back", V.NEIGH, "crop-I8-her.jpg", 1000, 1015, { smile: 1, breath: .8, tip: 22 }, {}], ["front", V.FRONT, "crop-front.jpg", 699, 1100, { smile: .9 }, {}], ["hang", V.SHEETS, "key-I3.jpg", 675, 1200, { smile: .9 }, { swing: 6 }], ["corner", V.WALL, "key-I6.jpg", 675, 1200, { smile: .9, look: [.6, .4] }, {}], ["wallTop", V.WALLTOP, "crop-back.jpg", 606, 1100, {}, { rim2: CAN }], ["bust", V.BREATH, "key-I4.jpg", 675, 1200, { breath: 1 }, { chest: 1 }], ["shadow", V.WALL, null, 0, 0, {}, {}]];
const SHEETS = {
  async bodies() {
    LZ.mood("moon"); let s = ""; const w = 300, h = 533;
    for (const [i, [p, v, f, fw, fh, hd, st]] of KEYS.entries()) { const X = (i % 4) * 2 * w, Y = Math.floor(i / 4) * h, o = O.owl(p, { ...v.heads.owl, t: 1, ...st }, hd); console.log(p, Math.round(o.svg.length / 1024) + " KB"); s += cell(X, Y, w, h, p, o.svg, [1080, 1920], p === "shadow" ? M.sheet : M.night); if (f) { const q = Math.min((w - 4) / fw, (h - 4) / fh); s += img(f, X + w, Y, fw * q, fh * q); } }
    await sheet("owl-bodies", 2400, 1066, s, 1600);
  },
  async heads() {
    LZ.mood("candle"); let s = img("crop-heads.jpg", 0, 0, 1200); const k = 262, c = (i, y, n, o, w = 300) => { s += cell(i * w, y, w, 448, n, HD({ x: w / 2, y: 191, k, t: .5, ...o })); };
    [["calm", {}], ["cry 1", { cry: 1 }], ["smile 1", { smile: 1 }], ["breath 1", { breath: 1 }]].forEach(([n, o], i) => c(i, 448, n, o));
    [["yaw -20", { yaw: -20, smile: 1 }], ["yaw 35", { yaw: 35, smile: 1 }], ["yaw 85", { yaw: 85 }], ["yaw 165", { yaw: 165 }]].forEach(([n, o], i) => c(i, 896, n, o));
    [["yaw 55 cry", { yaw: 55, cry: 1 }], ["tip 30, smile 1.15", { tip: 30, smile: 1.15, x: 110 }], ["smile .5", { smile: .5 }], ["smile + breath", { smile: 1, breath: 1, yaw: 10 }]].forEach(([n, o], i) => c(i, 1344, n, o));
    await sheet("owl-heads", 1200, 1792, s, 1400);
  },
  async kit() {
    LZ.mood("candle"); const F = kit({ k: 285, t: 1, rim: { side: -1, col: E.moonRim, a: 1 }, rim2: { side: 1, col: E.rim, a: 1 } }); let s = "";
    ["scale", "covert", "plain", "primary", "broken", "tuft"].forEach((q, i) => { for (let j = 0; j < 4; j++) s += F.feather(q, { x: 40 + i * 150 + j * 34, y: 30, len: [60, 130, 130, 210, 170, 70][i], w: [18, 28, 28, 17, 17, 20][i], seed: j * 3 + 1, rim: j === 0 ? 1 : 0 }); });
    const A = [[140, 280], [70, 420], [60, 620], [110, 800]], B = [[330, 270], [370, 420], [400, 600], [380, 760]];
    s += F.patch(A, B, [{ s: .05, n: 7, len: 80, kind: "scale", bow: .02 }, { s: .15, n: 7, len: 130, bow: .05 }, { s: .34, n: 7, len: 170, bow: .05 }, { s: .6, n: 8, len: 230, kind: "primary", bow: .05 }], { rimA: 1, rimB: 2 }) + F.bald(300, 420, 150, 28, 80, 2);
    s += F.field([[450, 290], [640, 280], [660, 520], [540, 560], [440, 480]], { len: 60, w: 17, kind: "scale", ang: (x) => 90 + (550 - x) * .2 });
    const L = F.leg({ hip: [560, 560], foot: [500, 860], bend: 1 }), R = F.leg({ hip: [720, 560], foot: [780, 860], bend: -1, rim: 1 }); s += L.svg + F.claw({ x: 500, y: 860 }).svg + R.svg + F.claw({ x: 780, y: 860, side: -1, grip: 1 }).svg;
    [0, 1, 2, 3, 4].forEach((i) => { s += F.sock(i, 720 + i * 85, 270, { swing: i * 8 - 16, len: 60 + (i % 2) * 40 }); }); s += F.rattle(1130, 270, { len: 130, swing: 6 }) + F.quill(850, 640, -30, 140) + F.quill(850, 690, 190, 100) + F.quill(950, 700, -80, 60);
    await sheet("wip-kit", 1200, 960, s + F.defs());
  },
};
if (import.meta.url === `file://${process.argv[1]}` && SHEETS[which]) await SHEETS[which]();
export { SHEETS };
