// Proof sheets of the Doppelgaenger heads (K1).   node tools/svg2d/lib/folklore/cast/dg-heads-proof.mjs <sheet> [outdir]
//   sheets: views | girl | parents | motion | I1 | I6b | I7b | I4 (each beside its key) ; checks = numbers only    -> <outdir>/heads-<sheet>.jpg (default /tmp/dg-K1)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as LD from "../../legend-dg-look.mjs";
import { girlHead, mamaHead, papaHead, girlCol, MAMA_COL, PAPA_COL, blinkAt, GIRL_EXPR, MAMA_EXPR, PAPA_EXPR } from "./dg-heads.mjs";
const { chromium } = createRequire("/opt/node-tools/")("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/doppelganger/design/ref/", which = process.argv[2] ?? "views", OUT = process.argv[3] ?? "/tmp/dg-K1";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const ROOM = "#a85c30", NIGHT = "#2a3c80";
const neck = (h, k, c) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .115 * k},${y - .15 * k} L${x - .125 * k},${y + .3 * k} H${x + .125 * k} L${x + .115 * k},${y - .15 * k}Z" fill="${c.skinS}" stroke="${LD.INK}" stroke-width="${.02 * k}"/><path d="M${x - .5 * k},${y + .55 * k} Q${x - .4 * k},${y + .22 * k} ${x},${y + .22 * k} T${x + .5 * k},${y + .55 * k} V${y + 1.2 * k} H${x - .5 * k}Z" fill="${c.dress ?? "#b23a34"}" stroke="${LD.INK}" stroke-width="${.02 * k}"/>`; };
const F = { girl: girlHead, mama: mamaHead, papa: papaHead };
function person(who, o) { const base = who === "girl" ? girlCol(o.double) : who === "mama" ? MAMA_COL : PAPA_COL, c = LD.person(base, o.where ?? "in"), h = F[who]({ t: 1.2, colours: c, ...o }); return h.back + (o.bare ? "" : neck(h, o.k, { ...c, dress: who === "mama" ? "#6d3a5b" : who === "papa" ? "#2f4168" : "#b23a34" })) + h.front; }
const img = (f, x, y, w, h, vx, vy, vw, vh) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vx} ${vy} ${vw} ${vh}"><image href="file://${REF}${f}" width="941" height="1672"/></svg>`;
const cell = (x, y, w, h, bg, inner, n = "") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}${n ? lab(n, 6, 20, 17) : ""}</svg>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LD.defs()}<rect width="${W}" height="${H}" fill="#1a1530"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); mkdirSync("/tmp/dg-K1", { recursive: true });
  writeFileSync("/tmp/dg-K1/p.html", `<body style="margin:0">${svg}</body>`); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file:///tmp/dg-K1/p.html"); await p.screenshot({ path: "/tmp/dg-K1/p.png" }); await b.close();
  execFileSync("convert", ["/tmp/dg-K1/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/heads-${name}.jpg`]); console.log(`${OUT}/heads-${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB", /NaN|undefined/.test(svg) ? "NaN!" : "");
}
LD.resetIds(); LD.mood(4);
const S = {
  async views() { let s = ""; const Y = [0, 16, 32, 50, 68, 85, 110, 130, 155, 180]; ["girl", "mama", "papa"].forEach((w, r) => Y.forEach((y, i) => { s += cell((i % 5) * 300, r * 640 + Math.floor(i / 5) * 320, 300, 320, ROOM, person(w, { x: 150, y: 135, k: 200, yaw: y }), `${y}`); })); await sheet("views", 1500, 1920, s, 1500); },
  // ours beside the key, same size and place
  async I1() { let s = img("key-I1.full.jpg", 0, 0, 820, 700, 40, 440, 820, 700); s += cell(0, 700, 410, 700, NIGHT, person("girl", { double: 1, where: "out", x: 197, y: 206, k: 350, yaw: 87, bodyYaw: 87, expr: "wonder" })) + cell(410, 700, 410, 700, ROOM, person("girl", { x: 198, y: 209, k: 341, yaw: -87, bodyYaw: -87, expr: "softSmile" })); await sheet("I1", 820, 1400, s, 1400); },
  async I6b() { let s = img("key-I6b.full.jpg", 0, 0, 941, 600, 0, 690, 941, 600); s += cell(0, 600, 470, 600, NIGHT, person("girl", { double: 1, where: "out", x: 96, y: 240, k: 414, yaw: 87, expr: "trueSmile" })) + cell(470, 600, 471, 600, ROOM, person("girl", { x: 378, y: 238, k: 417, yaw: -87, expr: { name: "fear", mo: .07 } })); await sheet("I6b", 941, 1200, s); },
  async I7b() { let s = img("key-I7b.full.jpg", 0, 0, 700, 700, 225, 235, 350, 350) + img("key-I7b.full.jpg", 700, 0, 700, 700, 215, 900, 350, 350); const q = 2; s += cell(0, 700, 700, 700, "#2a3c80", person("girl", { x: 174 * q, y: 183 * q, k: 301 * q, yaw: 2, expr: "shout" })) + cell(700, 700, 700, 700, ROOM, person("mama", { x: 100 * q, y: 108 * q, k: 190 * q, yaw: 168, bare: 1 }) + person("girl", { double: 1, x: 246 * q, y: 137 * q, k: 185 * q, yaw: -3, roll: 8, expr: "trueSmile" })); await sheet("I7b", 1400, 1400, s, 1300); },
  async I4() { let s = img("key-I4.full.jpg", 0, 0, 600, 600, 240, 545, 170, 170) + img("key-I4.full.jpg", 600, 0, 600, 600, 265, 45, 250, 250) + img("key-I4.full.jpg", 1200, 0, 300, 600, 0, 850, 250, 500); let q = 600 / 170; s += cell(0, 600, 600, 600, ROOM, person("mama", { x: 95 * q, y: 85 * q, k: 128 * q, yaw: 33, expr: { from: "torn", to: "dread", u: .45 }, look: [.5, -.4] })); q = 600 / 250; s += cell(600, 600, 600, 600, ROOM, person("papa", { x: 121 * q, y: 132 * q, k: 193 * q, yaw: 33, roll: -10, expr: "doubt", look: [.7, -.4] })); q = 1.2; s += cell(1200, 600, 300, 600, NIGHT, person("girl", { x: 123 * q, y: 133 * q, k: 231 * q, yaw: 180 })); await sheet("I4", 1500, 1200, s, 1500); },
  async exprs() { let s = "", y = 0; for (const [w, T] of [["girl", GIRL_EXPR], ["mama", MAMA_EXPR], ["papa", PAPA_EXPR]]) { Object.keys(T).forEach((e, i) => { s += cell((i % 5) * 300, y + Math.floor(i / 5) * 300, 300, 300, ROOM, person(w, { x: 140, y: 145, k: 240, yaw: i % 2 ? 8 : 32, expr: e, t: 1.9 }), e); }); y += Math.ceil(Object.keys(T).length / 5) * 300; } await sheet("exprs", 1500, y, s, 1500); },
};
export { sheet, S, person, cell, img, lab, ROOM, NIGHT };
if (process.argv[1]?.endsWith("dg-heads-proof.mjs")) { if (!S[which]) throw new Error("no sheet " + which); await S[which](); }
