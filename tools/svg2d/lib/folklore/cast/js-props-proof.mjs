// Jiangshi: proof sheets of the breath, the yellow paper and the props (C1). USAGE: node js-props-proof.mjs <breath|paper|props|motion|zoom|phone> out.svg   -> prints "w h KB"; then node SCRATCH/shot.cjs out.svg out.jpg w h
import * as JS from "../../legend-js-look.mjs";
import * as B from "./js-breath.mjs";
import * as JX from "../../legend-js-props.mjs";
import { writeFileSync } from "fs";
const { M, E } = JS, what = process.argv[2] ?? "breath", file = process.argv[3] ?? "out.svg"; JS.resetIds();
const cells = [], W0 = {}; let WW = 0, HH = 0;
const cell = (x, y, w, h, mood, zoom, svg, bg) => { JS.mood(mood); const s = typeof svg === "function" ? svg() : svg, id = JS.uid("cell"); cells.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg ?? M.wall}"/><g transform="translate(${x} ${y}) scale(${zoom})">${s}</g></g>`); WW = Math.max(WW, x + w); HH = Math.max(HH, y + h); return s.length; };
const face = (x, y, r, f = 1) => `<path d="${JS.smoothPath([[x - r * 0.75 * f, y - r * 0.9], [x + r * 0.35 * f, y - r], [x + r * 0.7 * f, y - r * 0.4], [x + r * 0.78 * f, y - r * 0.05], [x + r * 1 * f, y + r * 0.12], [x + r * 0.8 * f, y + r * 0.28], [x + r * 0.84 * f, y + r * 0.45], [x + r * 0.76 * f, y + r * 0.6], [x + r * 0.7 * f, y + r * 0.95], [x, y + r * 1.0], [x - r * 0.9 * f, y + r * 0.3]], true, 1)}" fill="${M.skin}" stroke="${M.ink}" stroke-width="7"/>`;
let max = 0;
if (what === "breath") {
  const US = [0.08, 0.2, 0.36, 0.55, 0.72, 0.88], cw = 200, ch = 180, z = 0.5; let y = 0;
  const row = (f, moods = ["night"], h = ch) => { for (const m of moods) { US.forEach((u, i) => { max = Math.max(max, cell(i * cw, y, cw - 3, h - 3, m, z, () => f(u, i))); }); y += h; } };
  row((u) => face(40, 230, 90) + B.cloud({ x: 112, y: 268, dir: -15, u, size: 230 }), ["night", "awake", "dead"]);
  row((u, i) => face(40, 230, 90) + B.cloud({ x: 112, y: 268, dir: -40, u, size: 200, seed: 7 + i * 0 }), ["hush"]);
  row((u) => face(10, 190, 80) + face(330, 170, 90, -1) + B.parts({ x: 75, y: 220, dir: -8, u, size: 300, round: [330, 170, 82, 92] }), ["awake"]);
  row((u) => B.thread({ from: [60, 300], via: [[170, 210], [230, 120]], to: [330, 20], u: u * 1.12, t: u * 2 }), ["night"]);
  row((u) => B.ribbon({ from: [40, 400], via: [170, 330], to: [340, 60], u: u * 1.6, end: (u - 0.6) * 3, t: u * 1.5 }), ["dead"], 230);
  row((u) => B.gulp({ from: { x: 40, y: 250, dir: -20, size: 260, u: 0.45 }, to: [360, 60], u: [0, 0.2, 0.4, 0.6, 0.8, 0.92][US.indexOf(u)] }), ["dead"]);
}
const dadFace = (x, y, k, yaw = 0) => { const s = Math.sin(yaw * Math.PI / 180), P = (L) => JS.smoothPath(L.map(([a, b]) => [x + a * k, y + b * k]), true, 1), q = s * 0.17; return `<path d="${P([[-0.36, -0.1], [-0.2, -0.26], [0.2, -0.26], [0.36, -0.1], [0.37, 0.25], [0.29, 0.58], [0.12, 0.76], [-0.12, 0.76], [-0.29, 0.58], [-0.37, 0.25]])}" fill="${M.waxF}" stroke="${M.ink}" stroke-width="${Math.min(9, k * 0.024)}"/><path d="${P([[-0.27 + q, 0.13], [-0.16 + q, 0.09], [-0.05 + q, 0.13], [-0.16 + q, 0.17]])}${P([[0.27 + q, 0.13], [0.16 + q, 0.09], [0.05 + q, 0.13], [0.16 + q, 0.17]])}${P([[-0.17 + q, 0.57], [0 + q, 0.5], [0.17 + q, 0.57], [0 + q, 0.65]])}" fill="${M.maw}"/><path d="${P([[-0.04 + q * 0.5, 0.1], [0.04 + q * 0.5, 0.1], [0.1 + q * 1.3, 0.4], [0 + q * 1.3, 0.44], [-0.1 + q * 1.3, 0.4]])}" fill="${M.waxL}" stroke="${M.waxS}" stroke-width="4"/>`; };
if (what === "paper") {
  const L = [["flat"], ["hangL"], ["sucked", 0.45], ["sucked", 1], ["loose1"], ["loose2"], ["last"], ["last", 0, { draught: 1, t: 0.25 }], ["finger", 0.35], ["finger", 0.7], ["finger", 1], ["held"], ["burn", 0.2], ["burn", 0.5], ["burn", 0.8], ["hangL", 0, { yaw: -35 }], ["sucked", 1, { yaw: -35 }], ["loose2", 0, { yaw: 55 }], ["last", 0, { yaw: 70 }], ["sucked", 1, { yaw: -65 }]];
  L.forEach(([st, u = 0, o = {}], i) => { const X = i % 5 * 238, Y = Math.floor(i / 5) * 290; max = Math.max(max, cell(X, Y, 235, 287, "night", 1, () => { const f = !["held", "burn"].includes(st), p = JX.paper({ x: 118, y: f ? 78 : 30, k: 205, state: st, u, t: 0.4, ...o }); console.error(st, u, Math.round(p.svg.length / 102.4) / 10); return (f ? dadFace(118, 78, 205, o.yaw ?? 0) : "") + p.svg + (st === "finger" ? `<circle cx="${p.at.finger[0]}" cy="${p.at.finger[1]}" r="5" fill="${M.jac}"/>` : ""); })); });
}
if (what === "phone") {                                          // three frames as a phone shows them (360 x 640)
  const H = await import("./js-heads.mjs"), hd = (h) => h.back + h.front, c = (i, m, f) => cell(i * 363, 0, 360, 640, m, 1 / 3, f);
  c(0, "night", () => dadFace(540, 780, 780) + JX.paper({ x: 540, y: 780, k: 780, state: "sucked", u: 1 }).svg);
  c(1, "awake", () => { const h = H.girlHead({ x: 300, y: 1050, k: 330, yaw: 45, expr: "worry", talk: 0.5, t: 0.4, seed: 1 }); return hd(h) + B.cloud({ x: h.at.mouth[0], y: h.at.mouth[1], dir: -15, u: 0.45, size: 260 }); });
  c(2, "dead", () => { const h = H.momHead({ x: 380, y: 1420, k: 340, yaw: 20, roll: -60, expr: "asleep", t: 0.4, seed: 1 }); return hd(h) + B.ribbon({ from: h.at.mouth, via: [430, 1090], to: [620, 760], u: 1, t: 0.4 }); });
}
if (what === "zoom") { const L = [["loose1", 0], ["last", 0], ["finger", 1], ["sucked", 1], ["sucked", 0.5, { yaw: -35 }], ["burn", 0.4]]; L.forEach(([st, u, o = {}], i) => cell(i % 3 * 400, Math.floor(i / 3) * 560, 397, 557, i === 5 ? "awake" : "night", 1, () => { const f = st !== "burn"; return (f ? dadFace(200, 130, 390, o.yaw ?? 0) : "") + JX.paper({ x: 200, y: f ? 130 : 60, k: 390, state: st, u, t: 0.4, ...o }).svg; })); }
if (what === "props") {
  const c = (i, j, w, h, mood, f) => { max = Math.max(max, cell(i, j, w - 3, h - 3, mood, 1, f)); };
  [["night", null], ["night", 0.12], ["awake", 0.35], ["dead", -1]].forEach(([m, q], i) => c(i * 200, 0, 200, 240, m, () => q === -1 ? JX.bell({ x: 100, y: 190, k: 200, stand: true }).svg : JX.bell({ x: 100, y: 60, k: 200, ring: q }).svg));
  [["night", 0, 1], ["awake", 14, 1]].forEach(([m, q, on], i) => c(800 + i * 200, 0, 200, 240, m, () => JX.lantern({ x: 100, y: 18, k: 190, swing: q, on, t: 0.3 }).svg));
  [["night", 0], ["hush", 1], ["dead", 0]].forEach(([m, q], i) => c(i * 260, 240, 260, 260, m, () => JX.stool({ x: 130, y: 240, k: 125, push: q, t: 0.33 }).svg));
  c(780, 240, 210, 260, "awake", () => JX.tongue(60, 200, 120, { t: 0.2, seed: 1 }) + JX.tongue(150, 200, 90, { t: 0.5, seed: 3 })); c(990, 240, 210, 260, "night", () => JX.pasteFlake({ x: 100, y: 50, k: 300, u: 0.35, seed: 2 }));
  const U = [0.08, 0.25, 0.45, 0.7]; U.forEach((u, i) => { c(i * 300, 500, 300, 150, "dead", () => JX.dust({ x: 150, y: 125, k: 55, u })); c(i * 300, 650, 300, 170, "awake", () => JX.frostFlakes({ x: 75, y: 30, k: 110, u }) + JX.ash({ x: 225, y: 150, k: 110, t: u * 3 })); c(i * 300, 820, 300, 170, "dead", () => `<rect x="190" y="0" width="60" height="170" fill="${M.post}"/>` + JX.splinters({ x: 190, y: 70, k: 110, u })); });
}
if (what === "motion") {                                         // 12 fps strips
  const N = 14, cw = 86; let y = 0; const strip = (h, m, f) => { for (let i = 0; i < N; i++) max = Math.max(max, cell(i * cw, y, cw - 2, h - 2, m, 1, () => f(i / 12, i))); y += h; }, pf = (t, st, u, o = {}, face = true) => (face ? dadFace(43, 32, 74) : "") + JX.paper({ x: 43, y: 32, k: 74, state: st, u, t, ...o }).svg;
  strip(110, "night", (t) => B.cloud({ x: 6, y: 85, dir: -20, u: t / 1.2, size: 76 })); strip(110, "hush", (t) => B.breathing({ t: t * 1, x: 6, y: 85, dir: -20, size: 76, period: 0.9, words: [[0.05, 0.3], [0.45, 0.7], [0.75, 0.95]] }));
  strip(130, "night", (t) => B.thread({ from: [10, 118], via: [[45, 90], [38, 50]], to: [70, 6], u: t / 0.9, end: (t - 0.75) / 0.4, t, w: 7 })); strip(150, "dead", (t) => B.ribbon({ from: [8, 138], via: [40, 100], to: [66, 22], u: t / 0.6, end: (t - 0.55) / 0.5, t, w: 32 })); strip(110, "dead", (t) => B.gulp({ from: { x: 5, y: 95, dir: -20, size: 86 }, to: [80, 8], u: t / 0.9 }));
  strip(122, "night", (t) => pf(t, "sucked", t < 0.55 ? Math.min(1, t / 0.25) : Math.max(0, 1 - (t - 0.55) / 0.35))); strip(122, "night", (t) => pf(t, t < 0.5 ? ["flat", "loose1", t / 0.45] : ["loose1", "loose2", Math.min(1, (t - 0.5) / 0.45)], 0)); strip(122, "hush", (t) => pf(t, "finger", t / 1.08)); strip(200, "hush", (t) => pf(t, "off", t / 1.08, { drop: 2.6 })); strip(122, "awake", (t) => pf(t, "burn", t / 1.08, { y: 20 }, false));
}
writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}">${cells.join("")}</svg>`); console.log(WW, HH, "largest cell KB", Math.round(max / 102.4) / 10);
