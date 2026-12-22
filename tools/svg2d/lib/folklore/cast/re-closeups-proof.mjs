// Proof sheets of the props, close-ups and parents (C1). node re-closeups-proof.mjs props|c1|c2|parents|motion <out.svg>   -> prints "w h"
import { writeFileSync } from "node:fs";
import * as RE from "../../legend-re-look.mjs";
import * as RC from "./re-closeups.mjs";
import { parent } from "./re-parents.mjs";
import * as RX from "../../legend-re-props.mjs";
const [, , what, out] = process.argv; let W = 1200, H = 900, s = "";
const cell = (x, y, w, h, bg, inner) => { const id = RE.uid("cell"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${inner}</g>`; };
RE.resetIds();
if (what === "props") {
  W = 1200; H = 1200; RE.mood("calm"); const M = RE.M, k = 300, put = (n, o) => { const p = RX[n](o); console.error(n, p.svg.length); return p.svg; };
  s += cell(0, 0, 600, 400, M.wall, put("envelope", { x: 110, y: 230, k: 260, open: 0 }) + put("envelope", { x: 300, y: 250, k: 260, open: 0.65, ring: true, notes: 0.5 }) + put("envelope", { x: 490, y: 260, k: 260, open: 1, ring: true, hair: true, notes: 1, ang: 8 }));
  s += cell(600, 0, 600, 400, M.wallD, [[0, 0], [40, 0], [80, 0], [130, 0], [66, -90], [75, -60]].map(([yaw, dir], i) => put("ring", { x: 700 + (i % 3) * 200, y: 105 + (i > 2) * 190, r: 78, yaw, dir, roll: -60, glint: i === 1 ? 0.5 : null })).join(""));
  RE.mood("threat"); s += cell(0, 400, 600, 400, M.wall, put("oilLamp", { x: 130, y: 770, k: 330, t: 1 }) + put("oilLamp", { x: 320, y: 770, k: 330, t: 1.4, dip: 0.8 }) + put("oilLamp", { x: 500, y: 770, k: 330, t: 1, out: 0.7 }));
  RE.mood("door"); s += cell(600, 400, 600, 400, M.stone, (() => { const f = RX.fireBowl({ x: 760, y: 770, k: 260, t: 2 }); return f.back + RX.paperHouse({ x: 760, y: 690, k: 260, t: 2, burn: 0.45 }).svg + f.front; })() + put("paperHouse", { x: 1050, y: 640, k: 260 }) + put("shoes", { x: 1050, y: 770, k: 300 }));
  RE.mood("calm"); s += cell(0, 800, 600, 400, M.table, put("bowl", { x: 150, y: 1120, k: 420 }) + put("notes", { x: 430, y: 1000, k: 420 }) + put("shoes", { x: 440, y: 1150, k: 420, one: true }));
  RE.mood("lane"); s += cell(600, 800, 600, 400, M.house, put("hairLock", { x: 700, y: 840, k: 330 }) + put("hairLock", { x: 860, y: 840, k: 330, swing: 26 }) + [0.15, 0.4, 0.7, 0.9].map((b, i) => put("paperHouse", { x: 1000 + (i % 2) * 130, y: 980 + (i > 1) * 190, k: 140, burn: b, t: i })).join(""));
}
// frames of the whole 1080 x 1920 picture, small: G = [[mood, bg key, fn, opts], ...]
const board = (G, cols, z = 1 / 3.6) => { const w = 1080 * z, h = 1920 * z; W = Math.round(cols * w); H = Math.round(Math.ceil(G.length / cols) * h); G.forEach(([mood, bg, fn, o], i) => { RE.mood(mood); const p = typeof o === "number" ? RC[fn](o) : RC[fn](o), size = p.svg.length; console.error(fn, JSON.stringify(o), Math.round(size / 1024) + " KB"); s += `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 3}" height="${h - 3}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${RE.M[bg]}"/>${p.svg}</svg>`; }); };
if (what === "parents") {
  W = 1200; H = 1200; const put = (w, p, o) => { const r = parent(w, p, { t: 1, ...o }); console.error(w, p, Math.round(r.svg.length / 1024) + " KB"); return r.svg; };
  RE.mood("door"); s += cell(0, 0, 600, 600, RE.M.houseLit, put("mother", "run", { x: 60, y: 575, k: 84, phase: 0.6, face: { expr: "joy", tears: 0.5 } }) + put("father", "run", { x: 270, y: 580, k: 86, phase: 1.2, face: { expr: "joy" } }));
  s += cell(600, 0, 600, 600, RE.M.house, put("mother", "stand", { x: 720, y: 570, k: 84, face: { expr: "tender" } }) + put("father", "stand", { x: 880, y: 570, k: 84, flip: true, face: { expr: "still" } }) + put("mother", "burst", { x: 1050, y: 570, k: 84, face: { expr: "scream", talk: 1 } }));
  s += cell(0, 600, 400, 600, RE.M.houseLit, put("mother", "bust", { x: 230, y: 860, k: 170, flip: true, face: { expr: "tender" } })) + cell(400, 600, 400, 600, RE.M.houseLit, put("mother", "bust", { x: 600, y: 860, k: 170, flip: true, look: 1, face: { expr: "fallen" } }));
  s += cell(800, 600, 400, 300, RE.M.houseLit, put("mother", "bust", { x: 1040, y: 740, k: 110, flip: true, act: "arm", face: { expr: "hope" } }));
  s += cell(800, 900, 400, 300, RE.M.stone, (() => { const f = RX.fireBowl({ x: 1090, y: 1185, k: 100, t: 2 }), a = put("father", "crouch", { x: 930, y: 1185, k: 95, u: 0.5, face: { expr: "grief" } }); return f.back + a + f.front; })());
}
if (what === "walk") { // 12 fps strips of what moves on the parents
  W = 1200; H = 1200; RE.mood("door"); const row = (y, w, p, f, x0 = 40, k = 40) => { for (let i = 0; i < 10; i++) s += cell(i * 120, y, 118, 238, RE.M.houseLit, parent(w, p, { x: i * 120 + x0, y: y + 228, k, t: i / 12, ...f(i) }).svg); };
  row(0, "mother", "run", (i) => ({ phase: i / 12 / 0.26 * 0.35, face: { expr: "joy" } }), 28, 32); row(240, "father", "run", (i) => ({ phase: i / 12 / 0.26 * 0.35, face: { expr: "joy" } }), 28, 32); row(480, "mother", "burst", (i) => ({ u: i / 6, face: { expr: "scream", talk: i / 9 } }), 50, 34); row(720, "father", "crouch", (i) => ({ u: i / 9, face: { expr: "grief" } }), 45, 40); row(960, "mother", "bust", (i) => ({ y: 960 + 120, look: i / 9, face: { expr: { from: "tender", to: "fallen", u: i / 9 } } }), 58, 58);
}
if (what === "motion") {
  const N = 12, w = 100, h = 133; W = 1200; H = 9 * h; const row = (r, m, bg, fn, f) => { for (let i = 0; i < N; i++) { RE.mood(m); const p = RC[fn](f(i / 12, i)); s += `<svg x="${i * w}" y="${r * h}" width="${w - 2}" height="${h - 2}" viewBox="0 420 1080 1436"><rect y="0" width="1080" height="1920" fill="${RE.M[bg]}"/>${p.svg}</svg>`; } };
  row(0, "lane", "houseD", "palmRing", (t) => ({ t, fall: t / 0.8 })); row(1, "lane", "houseD", "palmRing", (t) => ({ t: t + 1, fall: 1, close: t / 0.7 })); row(2, "lane", "houseD", "hairLift", (t) => ({ t, lift: t / 0.9, swing: 16 * Math.exp(-Math.max(0, t - 0.4) * 2) * Math.sin(t * 7) }));
  row(3, "threat", "wallD", "pull", (t) => ({ t, u: t / 0.6, tear: (t - 0.62) / 0.14 })); row(4, "threat", "wallD", "burnBoth", (t, i) => ({ t: t * 1.9, b: i / 8, away: (i - 8) / 3 })); row(5, "threat", "wall", "ringSlides", (t, i) => ({ t, u: i / 11 }));
  row(6, "after", "floor", "ringFloor", (t) => t); row(7, "after", "floor", "ringFloor", (t) => t + 1); row(8, "threat", "wallD", "creep", (t, i) => ({ t, p: i / 11 }));
}
const only = process.argv[4];
const SHEETS = {
  c1: [["lane", "houseD", "palmRing", { fall: 0.05 }], ["lane", "houseD", "palmRing", { fall: 0.4 }], ["lane", "houseD", "palmRing", { fall: 0.92 }], ["lane", "houseD", "palmRing", { fall: 1, close: 0.5 }], ["lane", "houseD", "palmRing", { fall: 1, close: 1 }],
    ["lane", "houseD", "hairLift", { lift: 0.1 }], ["lane", "houseD", "hairLift", { lift: 0.5, swing: -14 }], ["lane", "houseD", "hairLift", { lift: 1, swing: 10 }], ["door", "house", "drop", { u: 0 }], ["door", "house", "drop", { u: 0.3 }], ["door", "house", "drop", { u: 0.62 }], ["door", "house", "drop", { u: 0.95 }],
    ["lane", "house", "fistRing", { gap: 0 }], ["lane", "house", "fistRing", { gap: 0.5, phase: 0.2 }], ["lane", "house", "fistRing", { gap: 1, phase: 0.1, t: 0.5 }]],
  m: [],
  c2: [["calm", "wall", "ringOn", { u: 0 }], ["calm", "wall", "ringOn", { u: 0.45 }], ["calm", "wall", "ringOn", { u: 0.85 }], ["calm", "wall", "ringOn", { u: 1, crease: 1 }], ["threat", "wallD", "finger", { p: 0 }], ["threat", "wallD", "finger", { p: 0.5 }], ["threat", "wallD", "finger", { p: 1, turn: 1 }], ["threat", "wallD", "creep", { p: 0 }], ["threat", "wallD", "creep", { p: 0.25 }], ["threat", "wallD", "creep", { p: 0.6 }], ["threat", "wallD", "creep", { p: 1 }], ["threat", "wallD", "pull", { u: 0 }], ["threat", "wallD", "pull", { u: 1 }], ["threat", "wallD", "pull", { u: 1, tear: 1 }]],
  c3: [["threat", "wallD", "burnBoth", { b: 0 }], ["threat", "wallD", "burnBoth", { b: 0.35, t: 1 }], ["threat", "wallD", "burnBoth", { b: 1, t: 2 }], ["threat", "wallD", "burnBoth", { b: 1, away: 0.8, t: 2.3 }],
    ["threat", "wall", "ringSlides", { u: 0 }], ["threat", "wall", "ringSlides", { u: 0.3 }], ["threat", "wall", "ringSlides", { u: 0.6 }], ["threat", "wall", "ringSlides", { u: 1 }],
    ["fire", "wallD", "cuffSpark", { t: 1 }], ["after", "floor", "ringFloor", 0.2], ["after", "floor", "ringFloor", 1.1], ["after", "floor", "ringFloor", 2.1]],
};
if (SHEETS[what]) board(SHEETS[what].filter((g) => !only || only.split(",").includes(g[2])), 4);
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`); console.log(W, H);
