// The drowned samurai: proof sheets (A1). node tools/svg2d/lib/folklore/cast/ho-samurai-proof.mjs <sheet> [out.jpg]      sheets: gloves crabs heads seen poses motion      (HO_OUT = folder, default /tmp/ho-A1)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, copyFileSync } from "node:fs";
import * as HO from "../../legend-ho-look.mjs";
import { crab, crabWalk } from "./ho-crab.mjs";
import * as HP from "../../legend-ho-plan.mjs";
import { samurai, SAM_SEEN, samStep } from "./ho-samurai.mjs";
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
    const G = (p, o, l, thing) => cell((x, y) => { const g = glove(p, { k: 300, t: 1.3, x: x + 200, y: y + 190, ang: 60, ...o, ...(o.x !== undefined ? { x: x + o.x, y: y + o.y } : {}), ...(o.gripAt ? { gripAt: [x + o.gripAt[0], y + o.gripAt[1]] } : {}), cuff: o.cuff ?? .5, log: false }); return [g.under + (thing ? thing(g.at) : "") + g.over, `${p} ${l ?? ""} ${KB(g.svg)}`]; });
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
const doll = (x, y, k) => { const E = HO.E; return `<g fill="${E.glass}" fill-opacity=".28" stroke="${E.glassLine}" stroke-width="5"><path d="M${x - k * .3} ${y + k * .45}C${x - k * 1.2} ${y + k * .7} ${x - k * 1.3} ${y + k * 2} ${x - k * 1.2} ${y + k * 2.4}L${x + k * 1.2} ${y + k * 2.4}C${x + k * 1.3} ${y + k * 2} ${x + k * 1.2} ${y + k * .7} ${x + k * .3} ${y + k * .45}Z"/><ellipse cx="${x}" cy="${y}" rx="${k * .36}" ry="${k * .5}"/></g>` + ear(x - k * .38, y + 20, k * .3, -1) + ear(x + k * .38, y + 20, k * .3, 1); };
const scene = (o, x, y, sc, mid = "") => `<g transform="translate(${x} ${y}) scale(${sc})">${o.back}${o.front}${o.handsUnder}${mid}${o.handsOver}</g>`;
Object.assign(SHEETS, {
  async motion() {
    const M = start(); let s = bg(3600, 2500, M, "sea"); const strip = (row, n, sc, w, h, f, l) => { for (let i = 0; i < n; i++) { const id = HO.uid("cl"); s += `<clipPath id="${id}"><rect x="${i * w}" y="${row}" width="${w - 6}" height="${h - 6}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${i * w} ${row}) scale(${sc})">${f(i / (n - 1), i)}</g></g>`; } s += label(10, row + h - 16, l); };
    strip(0, 10, .33, 360, 420, (u) => { const g = samurai("SEEN", { ...SAM_SEEN, t: 1 + u * 2.5, reach: HO.clamp((u * 2.5 - .4) / 1.6), turn: HO.clamp(u * 1.2), head: { look: [Math.sin(u * 5), .2] }, log: false }); return g.svg; }, "SEEN over 2.5 s");
    strip(420, 10, .55, 360, 330, (u, i) => { const q = HO.clamp(u * 1.6), g = glove("cup", { gripAt: [330 + 250 * HO.clamp(u * 2.6 - 1.6), 300], ang: 205, side: -1, k: 420, close: q, t: u * 1.2, glow: q, log: false, cuff: .8 }); return g.under + ear(g.at.grip[0], g.at.grip[1], 190) + g.over; }, "cup 0 -> 1, then away");
    strip(750, 10, .5, 360, 400, (u) => samurai("BEND", { x: 250, y: 420, k: 135, deep: u, floorY: 780, t: 1 + u * 1.5, log: false }).svg, "BEND deep 0 -> 1");
    strip(1150, 10, .33, 360, 480, (u) => samurai("WALK", { x: 640 , y: 300, k: 153, floorY: 1390, phase: u * .9, t: u * 2.4, log: false }).svg, "WALK one cycle");
    strip(1630, 10, .55, 360, 330, (u) => { const g = glove("close", { x: 560, y: 260, ang: 190, side: -1, k: 420, close: HO.clamp(u * 1.3 - .1), t: u, log: false, cuff: .5 }); return g.under + mitt(g.at.palm[0] - 40, g.at.palm[1], 330) + g.over; }, "38 close 0 -> 1");
    strip(1960, 10, .3, 360, 520, (u) => samurai("BUST_SIDE", { x: 620, y: 760, k: 420, lower: u, t: 1 + u * 1.5, log: false }).svg, "BUST_SIDE lower");
    await shoot(s, 3600, 2500, "motion", .333);
  },
  async close() {
    const M = start("grave"); let s = bg(3240, 1920, M, "sea"); [["BEND", { x: 650, y: 740, k: 400, floorY: 1900 }], ["KNEEL", { x: 420, y: 760, k: 540, around: [760, 1130, 220] }], ["STAND", { x: 640, y: 480, k: 300, yaw: -14, low: 1, head: { pitch: 30 } }]].forEach(([p, st], i) => { const g = samurai(p, { t: 2.2, log: false, ...st }), id = HO.uid("cl"); s += `<clipPath id="${id}"><rect x="${i * 1080}" y="0" width="1076" height="1920"/></clipPath><g clip-path="url(#${id})">${scene(g, i * 1080, 0, 1, st.around ? ear(st.around[0], st.around[1], 440) : "")}</g>` + label(i * 1080 + 20, 1900, p + " " + KB(g.svg)); });
    await shoot(s, 3240, 1920, "close", .37);
  },
  async seen() {
    const M = start(); let s = bg(2160, 1920, M, "treeD") + `<rect width="1080" height="1920" fill="${M.sea}"/><circle cx="771" cy="886" r="64" fill="${M.moon}"/>`; const g = samurai("SEEN", { ...SAM_SEEN, t: 1.1, floorY: 1521, log: false }); s += g.back + g.front + doll(540, 985, 253) + g.hands + img("key-I1-google-v4.jpg", 1080, 0, 1080, 1920) + label(20, 1900, "SEEN " + KB(g.svg));
    await shoot(s, 2160, 1920, "seen", .555);
  },
  async poses() {
    const M = start("grave"); let s = bg(3240, 3000, M, "skyLow"); const P = (i, j, p, st, l) => { const id = HO.uid("cl"), g = samurai(p, { t: 1.4, log: false, ...st }); s += `<clipPath id="${id}"><rect x="${i * 648}" y="${j * 1000}" width="640" height="990"/></clipPath><g clip-path="url(#${id})"><rect x="${i * 648}" y="${j * 1000}" width="640" height="990" fill="${M.sea}"/>${scene(g, i * 648, j * 1000, .58, st.around ? ear(st.around[0], st.around[1], 440) : "")}</g>` + label(i * 648 + 10, j * 1000 + 975, `${p} ${l ?? ""} ${KB(g.svg)}`); return g; };
    P(0, 0, "STAND", { x: 540, y: 330, k: 190, yaw: 0 }, "front"); P(1, 0, "STAND", { x: 780, y: 560, k: 250, yaw: -28 }, "5"); P(2, 0, "STAND", { x: 640, y: 480, k: 300, yaw: -14, low: 1, head: { pitch: 30 } }, "24A"); P(3, 0, "WALK", { x: 690, y: 400, k: 153, floorY: 1490, armL: { to: [505, 1030] } }, "7"); P(4, 0, "AWAY", { x: 480, y: 440, k: 210 }, "29");
    P(0, 1, "BEND", { x: 500, y: 800, k: 135, floorY: 1230 }, "25A"); P(1, 1, "BEND", { x: 650, y: 740, k: 400, floorY: 1900 }, "26"); P(2, 1, "BUST_SIDE", { x: 700, y: 760, k: 420, lower: 0 }, "11"); P(3, 1, "BUST_SIDE", { x: 700, y: 760, k: 420, lower: 1 }, "11 lower"); P(4, 1, "KNEEL", { x: 420, y: 760, k: 540, around: [760, 1130, 220] }, "35");
    P(0, 2, "STAND", { x: 540, y: 760, k: 62, yaw: -5 }, "23"); P(1, 2, "STAND", { x: 960, y: 520, k: 380, yaw: -28 }, "6"); P(2, 2, "BEND", { x: 500, y: 800, k: 135, floorY: 1230, deep: 0 }, "deep 0"); P(3, 2, "WALK", { x: 690, y: 400, k: 153, floorY: 1490, phase: .3 }, ".3"); P(4, 2, "STAND", { x: 540, y: 620, k: 440, yaw: 30, head: { expr: "speak", talk: 1 } }, "bust 30");
    await shoot(s, 3240, 3000, "poses", .4);
  },
});
// ---------- as a board for the gates: node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/ho-samurai-proof.mjs
const cl = HO.clamp, V = HP.VIEWS, S0 = (a) => ({ x: a[0], y: a[1], k: a[2] }), sg = (x, y, k) => ({ x: x[0] ?? x, y, k });
const SHOTS = [
  ["S01", 2.5, (u) => samurai("SEEN", { ...SAM_SEEN, t: u, reach: cl((u - .4) / 1.6), turn: cl(u / 2.4), floorY: 1521 })],
  ["S05", 2, (u) => samurai("STAND", { ...S0(V.EVE.A.sam), yaw: -28, t: u, head: { pitch: 14 + 6 * cl(u - 1) } })],
  ["S07", 3, (u) => samurai("WALK", { x: 300 + samStep(153) * u, y: 560, k: 153, t: u, floorY: 1650, armL: { to: [115 + samStep(153) * u, 1190] } })],
  ["S11", 2, (u) => samurai("BUST_SIDE", { ...S0(V.DROWN.sam), t: u, lower: cl(u - .5) })],
  ["S23", 1.5, (u) => samurai("STAND", { ...S0(V.FAR.sam), yaw: -5, t: u })],
  ["S24", 1.5, (u) => samurai("STAND", { ...S0(V.LOOM.A.sam), yaw: -14, low: 1, t: u, head: { pitch: 30, expr: "speak", talk: 1 } })],
  ["S25", 1.5, (u) => samurai("BEND", { ...S0(V.SIDE.A.sam), t: u, floorY: 1235, deep: .8 })],
  ["S26", 2, (u) => samurai("BEND", { ...S0(V.SIDE.B.sam), t: u, deep: cl(.6 + .4 * u), floorY: 2080 })],
  ["S27", 2, (u) => glove("cup", { gripAt: [780, 1000], ang: 205, side: -1, k: 520, close: cl(u / .5 - .6), t: u, from: [1250, 1220] })],
  ["S29", 3, (u) => samurai("AWAY", { ...S0(V.BOY.B.sam), t: u })],
  ["S35", 2, (u) => samurai("KNEEL", { ...S0(V.EAR.sam), t: u, sink: cl(u / 1.7), around: [735, 1160, 220] })],
  ["S38", 2, (u) => glove("close", { x: 830, y: 1230, ang: 190, side: -1, k: 400, close: cl(u - .8), t: u, from: [1150, 1100] })],
];
let acc = 0; export const TIMELINE = SHOTS.map(([id, d]) => ({ id, at: acc, end: (acc += d) })), DUR = acc, FPS = 30;
export function draw(t) { HO.resetIds(); HO.mood("night"); const i = Math.max(0, TIMELINE.findIndex((v) => t < v.end)), g = SHOTS[i][2](t - TIMELINE[i].at); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${HO.defs()}${g.svg}</svg>`; }
void sg;
const [, , which, dest] = process.argv; if (which && process.argv[1]?.endsWith("ho-samurai-proof.mjs")) { await SHEETS[which](); if (dest) copyFileSync(`${OUT}/${which}.jpg`, dest); }
void img;
