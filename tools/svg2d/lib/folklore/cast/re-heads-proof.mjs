// Proof sheets of re-heads.mjs.  node re-heads-proof.mjs <sheet> [mood]  -> out/h1/<sheet>.svg + .png (sheets: jun lin parents yaw paper keys motion all)
import fs from "node:fs"; import { execFileSync } from "node:child_process";
import * as RE from "../../legend-re-look.mjs";
import * as H from "./re-heads.mjs";
const OUT = "/home/user/viral-engine/out/h1/", SHOT = "/tmp/claude-0/-home-user/41bd9d87-e648-50ff-a801-6b5724eeebc1/scratchpad/shot.cjs";
const FN = { jun: H.junHead, lin: H.linHead, mother: H.motherHead, father: H.fatherHead }, T = { jun: H.JUN_EXPR, lin: H.LIN_EXPR, mother: H.MOTHER_EXPR, father: H.FATHER_EXPR };
export const KEYS = {   // [who, key px x, y, hh, options]
  I1b: [["jun", 481, 577, 390, { yaw: 30, pitch: 20, roll: 13, expr: "lucky" }]],
  I4: [["jun", 160, 600, 165, { yaw: 32, roll: 14, expr: "bliss" }], ["lin", 217, 715, 160, { yaw: -32, roll: -10, expr: "bliss" }]],
  I6: [["jun", 110, 588, 148, { yaw: 86, roll: -18, expr: "plead", tears: .8 }], ["lin", 222, 276, 142, { yaw: 18, expr: "numb", tears: .8, paper: .5, from: "right" }]],
  I8: [["lin", 250, 450, 275, { yaw: 38, roll: 20, expr: "relief" }], ["jun", 428, 405, 298, { yaw: 8, roll: 3, paper: 1 }]] };
export const KIMG = { I1b: "key-I1b.jpg", I4: "key-I4.jpg", I6: "key-I6.jpg", I8: "key-I8.jpg" }, REF = "/home/user/viral-engine/storyboards/series/legend/red-envelope/design/ref/";
const nk = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .16 * k},${y - .1 * k}L${x - .17 * k},${y + .45 * k}L${x + .17 * k},${y + .45 * k}L${x + .16 * k},${y - .1 * k}Z" fill="${RE.M.skin}" stroke="${RE.E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (who, o) => { const h = FN[who](o); return h.back + nk(h, o.k) + h.front; };
const txt = (x, y, s) => `<text x="${x}" y="${y}" font-size="18" fill="#fff" font-family="sans-serif">${s}</text>`;
function save(name, W, H2, body) { const f = OUT + name; fs.writeFileSync(f + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H2}" viewBox="0 0 ${W} ${H2}"><rect width="${W}" height="${H2}" fill="${RE.M.wall}"/>${RE.defs()}${body}</svg>`); execFileSync("node", [SHOT, f + ".svg", f + ".png", W, H2]); console.log(name, W, H2, (body.length / 1024).toFixed(0) + " KB"); }
const S = {
  jun: () => grid("jun", [["jun", .0]]), lin: () => grid("lin"), parents: () => grid("parents"),
  yaw: () => { const Y = [-50, -35, -15, 0, 15, 35, 55, 90, 135, 180]; let b = ""; ["jun", "lin", "mother", "father"].forEach((w, j) => Y.forEach((y, i) => { b += one(w, { x: 64 + i * 119, y: 100 + j * 215, k: 100, yaw: y, t: 0 }) + txt(20 + i * 119, 18 + j * 215, y); })); save("heads-yaw", 1200, 870, b); },
  paper: () => { let b = ""; [0, .25, .5, .75, 1].forEach((p, i) => [0, 1].forEach((tk, j) => { b += one("lin", { x: 125 + i * 238, y: 135 + j * 370, k: 200, yaw: 18, expr: "numb", tears: .8, talk: tk, paper: p, from: "right" }) + txt(10 + i * 238, 20 + j * 370, `p ${p} talk ${tk}`); })); [0, .5, 1].forEach((p, i) => { b += one("jun", { x: 200 + i * 390, y: 900, k: 230, yaw: 8, expr: "empty", paper: p, from: "right" }) + txt(80 + i * 390, 775, `p ${p}`); }); save("heads-paper", 1200, 1100, b); },
  keys: () => { for (const [n, L] of Object.entries(KEYS)) { let b = ""; const z = 1; for (const [w, x, y, hh, o] of L) b += one(w, { x: x * z, y: y * z, k: hh * z, look: undefined, t: 0, ...o }); save("key" + n, 676, 1200, b); } },
};
function grid(name) { const L = name === "parents" ? [...Object.keys(T.mother).map((e) => ["mother", e]), ...Object.keys(T.father).filter((e) => e !== "calm").map((e) => ["father", e])] : Object.keys(T[name]).map((e) => [name, e]); let b = ""; const yw = { jun: 28, lin: 25, mother: -28, father: -28 }, rows = Math.ceil(L.length / 6); L.forEach(([w, e], i) => { const x = 100 + (i % 6) * 200, y = 130 + Math.floor(i / 6) * 270; b += one(w, { x, y, k: 170, yaw: yw[w], expr: e, tears: ["crying", "plead", "joy", "numb", "hurt", "no", "grief"].includes(e) ? .7 : 0, braid: { side: "front", len: .7 } }) + txt(x - 90, y - 108, w + " " + e); }); save("heads-" + name, 1200, rows * 270 + 20, b); }
const [, , which = "all", md = "calm"] = process.argv; RE.resetIds(); RE.mood(md); for (const n of which === "all" ? Object.keys(S) : which.split(",")) S[n]();
