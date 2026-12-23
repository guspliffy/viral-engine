// The drowned samurai: proof sheets (A1). node tools/svg2d/lib/folklore/cast/ho-samurai-proof.mjs <sheet> [out.jpg]      sheets: gloves crabs heads seen poses motion      (HO_OUT = folder, default /tmp/ho-A1)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, copyFileSync } from "node:fs";
import * as HO from "../../legend-ho-look.mjs";
import { crab, crabWalk } from "./ho-crab.mjs";
import { samHead } from "./ho-samurai-head.mjs";
import { glove, print, carry } from "./ho-glove.mjs";
const OUT = process.env.HO_OUT ?? "/tmp/ho-A1"; mkdirSync(OUT, { recursive: true });
const REF = new URL("../../../../../storyboards/series/legend/hoichi/design/ref/", import.meta.url).pathname;
const img = (f, x, y, w, h, vb = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${vb ? `viewBox="${vb}"` : ""} preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" ${vb ? "" : `width="${w}" height="${h}"`}/></svg>`;
export async function shoot(svg, W, H, file, scale = 1) { const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } }); writeFileSync(`${OUT}/${file}.html`, `<body style="margin:0;background:#888"><svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${svg}</svg>`); await p.goto(`file://${OUT}/${file}.html`); await p.screenshot({ path: `${OUT}/${file}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log(`${OUT}/${file}.jpg`, (svg.length / 1024).toFixed(0) + " KB"); }
const label = (x, y, s, c = "#dff") => `<text x="${x}" y="${y}" font-size="20" font-family="sans-serif" fill="${c}">${s}</text>`, start = (m = "night") => { HO.resetIds(); return HO.mood(m); }, KB = (s) => (s.length / 1024).toFixed(0) + " KB";
const bg = (W, H, M, a = "sky") => `<rect width="${W}" height="${H}" fill="${M[a]}"/>`;
const ear = (x, y, k, d = 1) => `<g transform="translate(${x} ${y}) scale(${k * d / 100} ${k / 100})"><path d="M-10 -26C10 -40 24 -20 18 2C14 18 4 34 -8 28C-16 22 -14 -20 -10 -26Z" fill="${HO.E.ear}" stroke="${HO.E.ink}" stroke-width="3"/><path d="M-4 -16C6 -26 14 -12 8 2C6 10 0 14 -4 12" fill="none" stroke="${HO.E.earD}" stroke-width="3"/></g>`;
const mitt = (x, y, k) => `<path d="M${x - k * .5} ${y - k * .1}C${x - k * .2} ${y - k * .2} ${x + k * .1} ${y - k * .16} ${x + k * .16} ${y}C${x + k * .1} ${y + k * .14} ${x - k * .2} ${y + k * .12} ${x - k * .5} ${y + k * .12}Z" fill="${HO.M.skin}" stroke="${HO.E.ink}" stroke-width="6"/>`;
export const SHEETS = {
  async gloves() {
    const M = start(); let s = bg(2000, 2000, M, "skyLow"), i = 0; const cell = (f) => { const x = (i % 4) * 500, y = Math.floor(i / 4) * 500; i++; const [g, l] = f(x, y); s += g + label(x + 14, y + 490, l); };
    const G = (p, o, l, thing) => cell((x, y) => { const g = glove(p, { k: 300, t: 1.3, x: x + 200, y: y + 190, ang: 60, ...o, ...(o.gripAt ? { gripAt: [x + o.gripAt[0], y + o.gripAt[1]] } : {}), cuff: o.cuff ?? .5, log: false }); return [g.under + (thing ? thing(g.at) : "") + g.over, `${p} ${l ?? ""} ${KB(g.svg)}`]; });
    G("feel", { side: 1, ang: 52 }); G("feel", { side: 1, ang: 52, t: 1.9 }, "t 1.9"); G("slideBehind", { x: 400, y: 250, ang: 180, side: 1 }); G("rest", { ang: 90 });
    G("cup", { gripAt: [230, 260], ang: 205, side: -1, close: 0 }, "close 0", (a) => ear(a.grip[0], a.grip[1], 170)); G("cup", { gripAt: [230, 260], ang: 205, side: -1, close: .5, glow: .5 }, "close .5", (a) => ear(a.grip[0], a.grip[1], 170)); G("cup", { gripAt: [230, 260], ang: 205, side: -1, close: 1, glow: 1 }, "close 1", (a) => ear(a.grip[0], a.grip[1], 170)); G("curl", { gripAt: [250, 260], ang: -70, side: -1, close: .5, glow: .7 }, "35", (a) => ear(a.grip[0], a.grip[1], 330));
    G("lead", { ang: 100, x: 250, y: 130, close: .6 }, ".6", (a) => mitt(a.grip[0], a.grip[1], 220)); G("open", { x: 400, y: 200, ang: 190, side: -1 }); G("close", { x: 400, y: 200, ang: 190, side: -1, close: .5 }, ".5", (a) => mitt(a.palm[0] - 30, a.palm[1], 240)); G("close", { x: 400, y: 200, ang: 190, side: -1, close: 1 }, "1", (a) => mitt(a.palm[0] - 30, a.palm[1], 240));
    cell((x, y) => { const c = carry({ x: x + 250, y: y + 250, k: 260, t: 1, log: false }); return [c.svg, "carry " + KB(c.svg)]; });
    cell((x, y) => [`<path d="M${x} ${y + 150}L${x + 500} ${y + 130}L${x + 500} ${y + 380}L${x} ${y + 400}Z" fill="${M.skin}" stroke="#120e1c" stroke-width="7"/>` + print({ x: x + 250, y: y + 260, k: 200, ang: 90, u: 1, wrap: 0, t: 3 }), "print wrist"]);
    for (const u of [.35, 1]) cell((x, y) => [`<rect x="${x}" y="${y}" width="500" height="500" fill="${M.lute}"/>` + print({ x: x + 250, y: y + 230, k: 320, ang: -20, u, t: 4 }), "print " + u]);
    await shoot(s, 2000, 2000, "gloves", .6);
  },
  async crabs() {
    const M = start(); let s = bg(1800, 900, M, "floor");
    [[230, 0], [600, 1], [970, .55]].forEach(([x, m], i) => { const c = crab({ x, y: 260, r: 130, t: 1 + i, seed: i + 1, mouth: m, claws: m, walk: i * .3 }); s += c.svg + label(x - 60, 480, KB(c.svg)); });
    [[1230, 60, 40], [1400, 45, -20], [1540, 34, 0], [1640, 26, 90], [1720, 18, 0]].forEach(([x, r, a], i) => { s += crab({ x, y: 200, r, rot: a, t: i, seed: i + 5, mouth: .7, walk: i * .2 }).svg; });
    for (let i = 0; i < 14; i++) { const w = crabWalk(i / 6, { seed: 4 }); s += crab({ x: 1240 + (i % 7) * 85 - w.d * 4, y: 330 + 60 * Math.floor(i / 7), r: 14, walk: w.walk, t: i / 6, seed: 4 }).svg; }
    for (let i = 0; i < 6; i++) { const w = crabWalk(i / 6, { seed: 2 }); s += crab({ x: 150 + i * 300, y: 690, r: 80, walk: w.walk, t: i / 6, seed: 2, claws: .2 + .1 * i, mouth: i / 5, yaw: i * 12 - 30, rot: i * 6 - 15 }).svg; }
    await shoot(s, 1800, 900, "crabs", .66);
  },
};
Object.assign(SHEETS, {
  async heads() {
    const M = start(); let s = bg(2100, 2000, M, "sky"); const H = (x, y, k, o, l) => { const h = samHead({ x, y, k, t: 1.2, ...o, log: false }); s += h.svg + label(x - 150, y + k * .72 + 30, `${l ?? JSON.stringify(o).replace(/["{}]/g, "")} ${KB(h.svg)}`); return h; };
    s += img("crop-sam-face.jpg", 0, 0, 560, 880); H(850, 520, 600, {}, "search, k 600");
    [[25, 0, 0], [-42, 10, 10], [62, 8, 6]].forEach(([y, p, r], i) => H(1330 + i * 310, 240, 230, { yaw: y, pitch: p, roll: r }));
    [[-90, 0, 0], [150, 0, 0], [180, 10, 0]].forEach(([y, p, r], i) => H(1330 + i * 310, 640, 230, { yaw: y, pitch: p, roll: r }));
    [[0, 0, 40], [-20, 22, 48], [12, 10, 58], [30, 0, -35], [-55, 28, 24], [10, -20, 0], [0, 40, 0]].forEach(([y, p, r], i) => H(170 + i * 300, 1130, 230, { yaw: y, pitch: p, roll: r }));
    ["listen", "found", "speak", "sad", "tender"].forEach((e, i) => H(190 + i * 350, 1600, 290, { expr: e, yaw: [-15, 10, 0, 20, -10][i], talk: e === "speak" ? 1 : 0 }, e)); H(1880, 1480, 62, {}, "k 62"); H(2010, 1480, 62, { yaw: 40 }, ""); H(1920, 1730, 135, { yaw: -40, pitch: 25, roll: 30 }, "k 135");
    await shoot(s, 2100, 2000, "heads", .57);
  },
});
const [, , which, dest] = process.argv; if (which && process.argv[1].endsWith("ho-samurai-proof.mjs")) { await SHEETS[which](); if (dest) copyFileSync(`${OUT}/${which}.jpg`, dest); }
void img;
