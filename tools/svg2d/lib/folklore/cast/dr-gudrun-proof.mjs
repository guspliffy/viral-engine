// D2 proof sheets: node dr-gudrun-proof.mjs <sheet ...> [--out dir]   sheets: hands coat gudrun-poses hug coat-motion standins viewsA viewsB (every pose in its plan view); V=PULL:0.5 ... one = one view big (tear 0.5)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as DR from "../../legend-dr-look.mjs";
import * as DP from "../../legend-dr-plan.mjs";
import * as DH from "./dr-hands.mjs";
import { redCoat } from "./dr-coat.mjs";
import * as G from "./dr-gudrun.mjs";
import { hug, stack, standIn, STANDINS, oval, CLOCK } from "./dr-hug.mjs";
import { gudrunHead } from "./dr-heads.mjs";
const { M } = DR;
const REF = new URL("../../../../../storyboards/series/legend/dark-river/design/ref/", import.meta.url).pathname;
export const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}key-${n}.jpg`).toString("base64");
const txt = (s, x, y, z = 18, c = "#fff") => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="${c}">${s}</text>`;
const cell = (x, y, w, h, inner, lab, bg, vb = `0 0 ${w - 4} ${h - 4}`) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb}"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${bg ?? M.skyLow}"/>${inner}</svg>` + txt(lab, x + 6, y + 18, 15);
const grid = (L, cols, w, h, vb) => [cols * w, Math.ceil(L.length / cols) * h, L.map(([lab, inner, bg, v], i) => cell((i % cols) * w, Math.floor(i / cols) * h, w, h, inner, lab, bg, v ?? vb)).join("")];
export const SHEETS = {
  hands() {
    DR.mood("tender"); const L = [], w = 200, h = 190;
    for (const skin of ["g", "d"]) for (const p of DH.POSES) { const S = [-60, 190], q = p === "curl" ? { svg: `<ellipse cx="60" cy="105" rx="34" ry="62" fill="${M.blackD}"/>` + DH.hand(p, { x: 90, y: 105, ang: 0, k: 200, skin, u: 0.7 }).svg } : DH.limb(S, [70, 120], { k: 200, l: [0.5, 0.5], bend: 1, pose: p, ang: -10, skin, sleeve: skin === "d" ? "black" : "wool" }); L.push([p + " " + skin, q.svg]); }
    for (const [a, b] of [["rest", "reach"], ["open", "fist"], ["flat", "grip"]]) for (const u of [0.25, 0.5, 0.75]) L.push([`${a} > ${b} ${u}`, DH.limb([-60, 190], [70, 120], { k: 200, l: [0.5, 0.5], pose: a, to: b, u, ang: -10, skin: a === "flat" ? "d" : "g", sleeve: a === "flat" ? "black" : "coat" }).svg]);
    for (const u of [0.15, 0.3, 0.45, 0.6, 0.8, 1]) L.push([`curl ${u}`, `<ellipse cx="60" cy="105" rx="34" ry="62" fill="${M.blackD}"/>` + DH.hand("curl", { x: 90, y: 105, k: 200, skin: "d", u }).svg]);
    ["wool", "coat", "torn", "black", "bare"].forEach((sl, i) => [[[60, 40], [150, 130], -1], [[40, 60], [60, 150], -1], [[40, 60], [160, 60], 1]].forEach(([S, W, b], j) => L.push([`arm ${sl}`, DH.limb(S, W, { k: 85, sleeve: sl, bend: b, pose: ["rest", "fist", "reach"][j], skin: sl === "black" ? "d" : "g" }).svg])));
    return grid(L, 7, w, h);
  },
};
const coatOne = (n, st) => { const c = redCoat(n, st); return (c.back ?? "") + (c.panels ?? "") + (c.nearFur ?? "") + (c.lapel ?? "") + (c.front ?? "") + (c.collar ?? ""); };
SHEETS.coat = () => {
  DR.mood("tender"); const L = [], w = 230, h = 250, t = [0, 0.21, 0.4], U = [0, 0.5, 1];
  for (let i = 0; i < 3; i++) L.push([`flying t ${t[i]}`, coatOne("flying", { x: 165, y: 70, k: 48, t: t[i], gust: 0.3 + 0.35 * i })]);
  for (const u of U) L.push([`band tear ${u}`, coatOne("band", { a: [55, 90], b: [195, 82], k: 70, t: u, tear: u })]);
  for (const i of [0, 1, 2]) L.push([`drag t ${t[i]}`, coatOne("drag", { x: 40, y: 60, k: 55, ang: 25, t: t[i] })]);
  for (const i of [0, 1, 2]) L.push([`overArm ${i}`, coatOne("overArm", { a: [170, 60], b: [90, 55], k: 85, t: i, sway: i - 1 })]);
  for (const u of U) L.push([`lying sink ${u}`, coatOne("lying", { x: 112, y: 140, w: 180, sink: u })]);
  for (const u of U) L.push([`lift u ${u}`, coatOne("lift", { a: [85, 40], b: [145, 40], k: 58, u, t: u })]);
  for (const u of U) L.push([`worn tight ${u}`, coatOne("worn", { x: 113, y: 25, k: 46, tight: u, t: u })]);
  for (const i of [0, 1, 2]) L.push([`shared t ${t[i]}`, coatOne("shared", { x: 135, y: 30, k: 40, t: t[i] })]);
  for (const i of [0, 1, 2]) L.push([`hem t ${i}`, coatOne("hem", { x: 105, y: 110, w: 150, t: i })]);
  return grid(L, 6, w, h);
};
const PO = [["rideBack", 45, { expr: "blissful", wind: 1 }], ["rideBust", 70, { expr: "laugh", wind: 1 }], ["faceBust", 80, { expr: "freeze", wind: 1 }], ["lifted", 38, { expr: "startle" }], ["pull", 60, { expr: "strain" }], ["fallBack", 38, { expr: "fear" }, { u: 0 }], ["fallBack", 38, { expr: "fear" }, { u: 0.45 }], ["fallBack", 38, { expr: "fear" }, { u: 1 }], ["ground", 60, { expr: "breathless" }], ["kneelSide", 60, { expr: "broken" }], ["bolt", 42, { expr: "strain" }], ["doorLean", 42, { expr: "tearProfile" }], ["listen", 60, { expr: "listen" }], ["hold", 60, { expr: "torn" }], ["crouchLift", 60, { expr: "softLit" }], ["slipOn", 55, { expr: "closedSad" }, { u: 0.1 }], ["slipOn", 55, { expr: "closedSad" }, { u: 0.42 }], ["slipOn", 55, { expr: "closedSad" }, { u: 0.7 }], ["slipOn", 55, { expr: "closedSad" }, { u: 1 }], ["tug", 55, { expr: "strain" }, { tight: 0.8, tug: 1 }], ["front", 55, { expr: "understand" }], ["held", 45, { expr: "cry", wind: -1 }], ["draggedBack", 40, { expr: "cry", wind: -1 }, { u: 0.8 }]];
SHEETS["gudrun-poses"] = () => {
  DR.mood("tender"); const w = 300, h = 300, z = 1.0, L = PO.map(([p, k, hd, st = {}]) => [p + (st.u !== undefined ? " " + st.u : ""), G.person(p, { x: ["rideBack", "rideBust", "faceBust"].includes(p) ? 190 : p === "lifted" ? 190 : p === "held" ? 130 : 148, y: p === "draggedBack" ? 60 : p.startsWith("ride") || p === "faceBust" ? 90 : 62, k, t: 0.4, ...st }, hd).svg]);
  return grid(L, 4, w, h);
};
SHEETS.big = () => { DR.mood("tender"); const n = process.env.POSE ?? "rideBack", d = PO.filter((q) => q[0] === n), k = +(process.env.K ?? 230), L = d.map(([p, , hd, st = {}]) => [p, G.person(p, { x: 430, y: 210, k, t: 0.4, ...st }, hd).svg]); return grid(L, 1, 900, 1150); };
export const hugShot = (mode, st = {}) => { const H = hug(mode, st), t = st.t ?? 0; return { H, svg: stack(H, { g: gudrunHead({ ...H.headG, t, seed: 1, expr: mode === "ride" ? "blissful" : "cry", wind: mode === "ride" ? 1 : -1 }), d: oval(H.headD) }) }; };
const moonBg = (c) => `<rect width="1080" height="1920" fill="${c}"/><circle cx="575" cy="585" r="400" fill="${M.moon}"/>`;
SHEETS.hug = () => {
  let s = ""; const W = 1080, H = 1500, z = 0.4; [["ride", "tender", "I1", 1.22, 64, -135], ["coat", "cold", "I8", 1.026, 590 - 688 / 1.026, 437 - 705 / 1.026]].forEach(([m, mood, kn, sc, ox, oy], i) => {
    DR.mood(mood); const q = hugShot(m, { t: 0.05 }); console.log(m, Math.round(q.svg.length / 1024) + " KB, miss", (q.H.at.miss ?? 0).toFixed(1));
    s += `<svg y="${i * H * z}" width="${W * z - 4}" height="${H * z - 4}" viewBox="0 250 ${W} ${H}">${moonBg(M.sky2)}${q.svg}</svg><svg x="${W * z}" y="${i * H * z}" width="${W * z - 4}" height="${H * z - 4}" viewBox="0 250 ${W} ${H}"><image href="${key(kn)}" x="${-ox * sc}" y="${-oy * sc}" width="${1080 * sc}" height="${1920 * sc}"/></svg>`; });
  return [2 * W * z, 2 * H * z, s];
};
SHEETS.standins = () => { DR.mood("cold"); const V = DP.VIEWS; return grid(STANDINS.map((p) => { const k = { lift: 42, door: 48, dragged: 46, ride: 60, heldBehind: 70 }[p] ?? 70, b = standIn(p, { x: p === "dragged" ? 200 : 150, y: 60, k }), o = oval(b.at.headAt), a = b.at, c = p === "door" ? redCoat("overArm", { a: a.coatA, b: a.coatB, k: k * 0.95 }) : null; return [p, o.back + b.back + b.front + (c ? c.back + c.front : "") + (b.farHand ?? "") + (b.arm ?? "") + (b.hand ?? "") + o.front + b.hands]; }), 4, 300, 330); };
// every pose standing in its own view of the plan, with the stand-in: what the scenes get
const V = DP.VIEWS, bar = (x, y, w, h, c = M.wood) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#141228" stroke-width="7"/>`;
const gp = (p, v, st = {}, hd = {}) => G.person(p, { ...V[v].at.g, t: 0.4, ...st }, { yaw: V[v].at.g.yaw, ...hd }), dv = (p, v, st = {}) => { const b = standIn(p, { ...V[v].at.d, ...st }), o = oval({ ...b.at.headAt, yaw: V[v].at.d.yaw }); return { b, o }; };
export const VIEWSHOTS = {
  PAIR() { const a = V.PAIR.at, g = gp("rideBust", "PAIR", { gust: 0.6, armL: { grip: [a.hatHand.x, a.hatHand.y], pose: "press" } }, { expr: "laugh", wind: 1 }), d = dv("frontRide", "PAIR"); return g.h.back + g.b.back + g.b.front + g.h.front + d.b.front + d.o.front + g.b.hands; },
  HERFACE: () => gp("faceBust", "HERFACE", {}, { expr: "freeze", wind: 1 }).svg,
  PORCH() { const d = dv("lift", "PORCH", { take: [660, 860] }), g = gp("lifted", "PORCH", { armR: { grip: [672, 858] }, hem: 4.55 }, { expr: "startle" }); return d.b.back + d.b.front + d.o.front + g.svg; },
  PULL(tear = 0, t = 0.4) { const a = V.PULL.at, d = dv("pull", "PULL", { fists: [a.fists.x, a.fists.y] }), g = gp("pull", "PULL", { t, tear, fists: [a.fists.x, a.fists.y], armL: { tip: [a.rope.x, a.rope.y1 - 10] } }, { expr: "strain" }), b = redCoat("band", { a: [a.fists.x, a.fists.y], b: g.b.at.coatB, k: a.g.k, tear, t }); return bar(a.rope.x - 8, 0, 16, a.rope.y1, M.gold) + d.b.back + b.back + g.h.back + g.b.back + g.b.front + g.h.front + b.front + g.b.hands + d.b.front + d.o.front; },
  DRAG() { const a = V.DRAG.at, f = [600, 1010], d = dv("dragged", "DRAG", { fists: f, u: 0.7 }), c = redCoat("drag", { x: f[0], y: f[1], k: 150, ang: -12, t: 0.3 }), g = gp("fallBack", "DRAG", { u: 0.5 }, { expr: "fear" }); return c.back + c.front + d.b.back + d.b.front + d.o.front + g.svg; },
  MOUND: () => gp("ground", "MOUND", {}, { expr: "breathless" }).svg, TWO: () => gp("kneelSide", "TWO", {}, { expr: "broken" }).svg,
  ROOMbolt() { const a = V.ROOM.at; return bar(550, 1060, 380, 40, M.iron) + gp("bolt", "ROOM", { armR: { grip: [690, 1082] }, armL: { grip: [770, 1080] }, hem: 4.1 }, { expr: "strain", yaw: 118 }).svg; },
  SPLIT() { const a = V.SPLIT.at, d = dv("door", "SPLIT"), c = redCoat("overArm", { a: d.b.at.coatA, b: d.b.at.coatB, k: a.g.k, t: 0.2 }), g = gp("doorLean", "SPLIT", { wall: 512 }, { expr: "tearProfile", yaw: 88 }); return `<rect x="608" width="480" height="1920" fill="${M.sky2}"/>` + bar(512, -20, 96, 1960) + g.svg + d.b.front + c.back + c.front + d.o.front + d.b.hands; },
  EARS: () => bar(-20, -20, 280, 1960) + gp("listen", "EARS", { wall: 260 }, { expr: "listen" }).svg,
  BOLT: () => { const a = V.BOLT.at; return bar(600, 1305, 460, 50, M.iron) + gp("hold", "BOLT", { armR: { grip: [a.bolt.x - 40, a.bolt.y] } }, { expr: "torn" }).svg; },
  STEPlift() { const a = V.STEP.at, l = [430, 1290], r = [660, 1285], c = redCoat("lift", { a: l, b: r, k: a.g.k, u: 0.25, t: 0.4 }), g = gp("crouchLift", "STEP", { armR: { grip: l }, armL: { grip: r } }, { expr: "softLit" }); return bar(110, 1520, 860, 130, M.snowS) + g.h.back + g.b.back + g.b.front + g.h.front + c.back + c.front + g.b.hands; },
  STEPlying: () => { const a = V.STEP.at; return bar(110, 1520, 860, 130, M.snowS) + coatOne("lying", { x: a.coat.x, y: a.coat.y + 20, w: 640, t: 0 }); },
  WEAR() { const g = gp("front", "WEAR", { tight: 0.6 }, { expr: "understand" }), h = DH.hand("curl", { x: g.b.at.rim[0], y: g.b.at.rim[1], ang: g.b.at.rimAng, side: -1, k: 300, skin: "d", u: 0.8 }); return g.svg + h.svg; },
  WEARtug: () => gp("tug", "WEAR", { tight: 1, tug: 1 }, { expr: "strain" }).svg,
  PRINTS: () => { const a = V.PRINTS.at.hem; return coatOne("hem", { ...a, t: 0 }); },
};
const viewSheet = (names, cols) => { const w = 360, h = 640, L = names.map((n) => { DR.mood(/ROOM|SPLIT|EARS|BOLT|tug/.test(n) ? "lamp" : /PAIR|HERF/.test(n) ? "tender" : "cold"); return [n, VIEWSHOTS[n](), /ROOM|SPLIT|EARS|BOLT/.test(n) ? M.wall : M.sky2, "0 0 1080 1920"]; }); return grid(L, cols, w, h); };
SHEETS.viewsA = () => viewSheet(["PAIR", "HERFACE", "PORCH", "PULL", "DRAG", "MOUND", "TWO", "ROOMbolt"], 4);
SHEETS.viewsB = () => viewSheet(["SPLIT", "EARS", "BOLT", "STEPlying", "STEPlift", "WEAR", "WEARtug", "PRINTS"], 4);
SHEETS.one = () => { const [n, a] = process.env.V.split(":"); if (a) { const f = VIEWSHOTS[n]; VIEWSHOTS[n] = () => f(+a); } return viewSheet([n], 1).map((q, i) => (i < 2 ? q * 2 : `<g transform="scale(2)">${q}</g>`)); };
SHEETS["coat-motion"] = () => {   // 12 fps, 10 cells: every move in its own scale
  DR.mood("tender"); const w = 118, h = 170, rows = [
    ["flying", (t) => G.person("rideBack", { x: 88, y: 40, k: 27, t, gust: 0.7 }, { expr: "blissful", wind: 1 }).svg],
    ["lying > sink", (t, i) => coatOne("lying", { x: 57, y: 110, w: 96, t, sink: Math.max(0, (i - 2) / 7) })],
    ["tight", (t, i) => G.person("tug", { x: 57, y: 34, k: 30, t, tight: i / 9, tug: 0.5 - 0.5 * Math.cos(t * 7) }, { expr: "strain" }).svg],
    ["gallop hug", (t) => `<g transform="translate(-14 -30) scale(0.115)">${hugShot("ride", { t }).svg}</g>`],
    ["hand curls out", (t, i) => { const b = G.person("front", { x: 118, y: -28, k: 78, t, tight: 0.6 }, { expr: "understand" }); return b.svg + DH.hand("curl", { x: b.b.at.rim[0], y: b.b.at.rim[1], ang: b.b.at.rimAng, side: -1, k: 78, skin: "d", u: i / 9 }).svg; }],
    ["slip on", (t, i) => G.person("slipOn", { x: 57, y: 34, k: 30, t, u: i / 9 }, { expr: "closedSad" }).svg],
    ["fall back", (t, i) => G.person("fallBack", { x: 50, y: 34, k: 22, t, u: i / 9 }, { expr: "fear" }).svg],
    ["torn back", (t, i) => { DR.mood("cold"); const q = `<g transform="translate(6 -22) scale(0.09)">${hugShot("coat", { t, drag: i / 9 }).svg}</g>`; DR.mood("tender"); return q; }],
  ];
  return [10 * w, rows.length * h, rows.map(([lab, f], r) => Array.from({ length: 10 }, (_, i) => cell(i * w, r * h, w, h, f(0.3 + i / 12, i), i ? "" : lab)).join("")).join("")];
};
export const page = ([w, h, body], bg = "#20285f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
// the same moves as a small board, for limbgate and headcheck: node tools/svg2d/limbgate.mjs <this file>
const e01 = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const MV = [["hugRide", 1.5, (t) => hugShot("ride", { t }).svg], ["hugCoat", 2, (t) => hugShot("coat", { t, drag: e01(t, 0.8, 2) }).svg], ["pair", 1.2, () => VIEWSHOTS.PAIR()], ["porch", 1.2, () => VIEWSHOTS.PORCH()], ["pull", 2, (t) => VIEWSHOTS.PULL(e01(t, 0.8, 1.7), t)],
  ["fall", 1.2, (t) => gp("fallBack", "DRAG", { x: 560, t, u: e01(t, 0.1, 1.0) }, { expr: "fear" }).svg], ["mound", 1.5, (t) => gp("ground", "MOUND", { t }, { expr: "breathless" }).svg], ["two", 1.2, (t) => gp("kneelSide", "TWO", { t }, { expr: "broken" }).svg], ["bolt", 1.2, () => VIEWSHOTS.ROOMbolt()], ["split", 1.2, () => VIEWSHOTS.SPLIT()], ["ears", 1.2, () => VIEWSHOTS.EARS()],
  ["hold", 1.2, (t) => gp("hold", "BOLT", { t, lift: e01(t, 0.4, 0.8) }, { expr: "torn" }).svg], ["lift", 1.2, () => VIEWSHOTS.STEPlift()], ["slip", 2, (t) => gp("slipOn", "WEAR", { t, u: e01(t, 0.1, 1.8) }, { expr: "closedSad" }).svg], ["tug", 1.6, (t) => gp("tug", "WEAR", { t, tight: t / 1.6, tug: 0.5 - 0.5 * Math.cos(t * 7) }, { expr: "strain" }).svg], ["wear", 1.2, () => VIEWSHOTS.WEAR()]];
export const TIMELINE = []; { let a = 0; for (const [id, dur] of MV) { TIMELINE.push({ id, at: a, end: a + dur }); a += dur; } }
export const draw = (T) => { const i = Math.max(0, TIMELINE.findLastIndex((s) => T >= s.at - 1e-9)); DR.resetIds(); DR.mood("cold"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="${M.sky2}"/>${MV[i][2](T - TIMELINE[i].at)}</svg>`; };
if (process.argv[1]?.endsWith("dr-gudrun-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/node_modules/playwright/")("/opt/node-tools/node_modules/playwright"), av = process.argv.slice(2), oi = av.indexOf("--out"), out = oi >= 0 ? av.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dark-river/sheets"; mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const n of av) { DR.resetIds(); const S = SHEETS[n](), p = await b.newPage({ viewport: { width: Math.ceil(S[0]), height: Math.ceil(S[1]) }, deviceScaleFactor: Math.min(1, 1200 / Math.max(S[0], S[1])) }), svg = page(S); await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: `${out}/${n}.jpg`, type: "jpeg", quality: 86 }); await p.close(); console.log(n, S[0], S[1], Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}
