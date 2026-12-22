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
SM.resetIds(); const svg = S[what](); fs.writeFileSync(out, svg); console.log(what, Math.round(svg.length / 1024) + " KB", svg.match(/NaN|undefined/g)?.length ?? 0, "bad");
