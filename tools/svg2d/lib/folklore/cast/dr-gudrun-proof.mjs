// D2 proof sheets: node dr-gudrun-proof.mjs <sheet ...> [--out dir]   sheets: hands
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
  let s = ""; const W = 1080, H = 1600, z = 0.55; [["ride", "tender", "I1", 1.22, 64, -135], ["coat", "cold", "I8", 1.026, 590 - 688 / 1.026, 437 - 705 / 1.026]].forEach(([m, mood, kn, sc, ox, oy], i) => {
    DR.mood(mood); const q = hugShot(m, { t: 0.05 }); console.log(m, Math.round(q.svg.length / 1024) + " KB, miss", (q.H.at.miss ?? 0).toFixed(1));
    s += `<svg x="${i * 2 * W * z}" width="${W * z - 4}" height="${H * z}" viewBox="0 250 ${W} ${H}">${moonBg(M.sky2)}${q.svg}</svg><svg x="${(i * 2 + 1) * W * z}" width="${W * z - 4}" height="${H * z}" viewBox="0 250 ${W} ${H}"><image href="${key(kn)}" x="${-ox * sc}" y="${-oy * sc}" width="${1080 * sc}" height="${1920 * sc}"/></svg>`; });
  return [4 * W * z, H * z, s];
};
SHEETS.standins = () => { DR.mood("cold"); const V = DP.VIEWS; return grid(STANDINS.map((p) => { const k = { lift: 42, door: 48, dragged: 46, ride: 60, heldBehind: 70 }[p] ?? 70, b = standIn(p, { x: p === "dragged" ? 200 : 150, y: 60, k }), o = oval(b.at.headAt), a = b.at, c = p === "door" ? redCoat("overArm", { a: a.coatA, b: a.coatB, k: k * 0.95 }) : null; return [p, o.back + b.back + b.front + (c ? c.back + c.front : "") + (b.farHand ?? "") + (b.arm ?? "") + (b.hand ?? "") + o.front + b.hands]; }), 4, 300, 330); };
export const page = ([w, h, body], bg = "#20285f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
if (process.argv[1]?.endsWith("dr-gudrun-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/node_modules/playwright/")("/opt/node-tools/node_modules/playwright"), av = process.argv.slice(2), oi = av.indexOf("--out"), out = oi >= 0 ? av.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dark-river/sheets"; mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const n of av) { DR.resetIds(); const S = SHEETS[n](), p = await b.newPage({ viewport: { width: Math.ceil(S[0]), height: Math.ceil(S[1]) } }), svg = page(S); await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: `${out}/${n}.jpg`, type: "jpeg", quality: 86 }); await p.close(); console.log(n, S[0], S[1], Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}
