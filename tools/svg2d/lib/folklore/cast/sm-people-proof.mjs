// The Sandman v2, people: proof sheets.  node tools/svg2d/lib/folklore/cast/sm-people-proof.mjs <heads|lids|views|hands|motion|poses> out.svg   -> then node out/tools/shot.cjs in.svg out.jpg w h
import fs from "node:fs";
import * as SM from "../../legend-sm-look.mjs";
import * as H from "./sm-heads.mjs";
const [, , what = "heads", out = "out/K1/p.svg"] = process.argv, S = {};
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${SM.defs()}<rect width="${w}" height="${h}" fill="#3a3560"/>${body}</svg>`;
const lab = (x, y, s) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="26" fill="#fff" text-anchor="middle">${s}</text>`;
const one = (h) => h.back + h.front;
S.heads = () => {
  SM.mood("night"); let b = ""; const C = 520, R = 600;
  const mi = [["asleep", 0], ["listen", -35], ["afraid", -20], ["count", 0], ["felt", -35], ["strain", -20], ["smile", 35], ["smileGoes", -35]], em = [["asleep", 0], ["loud", 35], ["joy", 0], ["puzzled", 20], ["beam", 0], ["pressed", 35], ["peace", 0], ["alarmed", 35]];
  mi.forEach(([e, y], i) => { const x = C * (i % 4 + .5), yy = 300 + R * Math.floor(i / 4); b += one(H.minaHead({ x, y: yy, k: 350, yaw: y, expr: e, t: i, seed: 2, sand: i < 3 ? 1 : 0 })) + lab(x, yy - 210, `Mina ${e} ${y}`); });
  em.forEach(([e, y], i) => { const x = C * (i % 4 + .5), yy = 300 + R * (2 + Math.floor(i / 4)); b += one(H.emilHead({ x, y: yy, k: 350, yaw: y, expr: e, t: i, seed: 3, sand: i < 2 ? 1 : 0, flat: e === "peace" ? 1 : 0 })) + lab(x, yy - 230, `Emil ${e} ${y}`); });
  return doc(C * 4, R * 4, b);
};
S.lids = () => {
  SM.mood("night"); let b = ""; const C = 700, R = 640, L = [["shut", { lids: 1 }], ["shut, looks left", { lids: 1, look: [-1, .4] }], ["shut, looks up right", { lids: 1, look: [1, -.8] }], ["slit .85", { lids: .85 }], ["half", { lids: .5 }], ["open", { lids: 0 }], ["flat", { flat: 1 }], ["sand", { lids: 1, sand: 1, tremble: 1 }], ["blue + brown", { lids: 0, iris: { L: "blue", R: "brown" } }]];
  L.forEach(([n, q], i) => { const x = C * (i % 3 + .5), y = 330 + R * Math.floor(i / 3), f = i > 5 ? H.emilHead : H.minaHead; b += one(f({ x, y, k: 560, yaw: i === 6 ? 25 : i % 2 ? 0 : -30, expr: i > 5 ? "peace" : "blank", t: 1, seed: 2, plaits: { hide: "both" }, ...q })) + lab(x, y - 295, n); });
  return doc(C * 3, R * 3, b);
};
S.angles = () => {
  SM.mood("sun"); let b = ""; const C = 520;
  [[H.minaHead, "relief", -60], [H.minaHead, "smile", -48], [H.minaHead, "desperate", -35], [H.minaHead, "glad", 60], [H.emilHead, "peace", 60], [H.emilHead, "quiet", -60], [H.emilHead, "quiet", 160], [H.emilHead, "beam", 30], [H.motherHead, "warm", 35], [H.motherHead, "tender", 0], [H.motherHead, "tender", 48], [H.motherHead, "tired", -30]].forEach(([f, e, y], i) => { const x = C * (i % 4 + .5), yy = 330 + 620 * Math.floor(i / 4); b += one(f({ x, y: yy, k: 370, yaw: y, expr: e, pitch: i > 7 ? 12 : 0, t: 1, seed: 2, plaits: { len: .5 }, rim: "left", light: { from: [x + 400, yy - 200], a: i < 4 ? .7 : 0 } })) + lab(x, yy - 260, e + " " + y); });
  return doc(C * 4, 1900, b);
};
SM.resetIds(); const svg = S[what](); fs.writeFileSync(out, svg); console.log(what, Math.round(svg.length / 1024) + " KB", svg.match(/NaN|undefined/g)?.length ?? 0, "bad");
