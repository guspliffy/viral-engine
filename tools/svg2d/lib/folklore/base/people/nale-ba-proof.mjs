// Come tomorrow: proofs of Asha, Ravi and Mom.  node tools/svg2d/lib/folklore/base/people/nale-ba-proof.mjs faces | turn | moves <name ...> | keys | one <move> <t> <view>   -> out/p1/*.svg (then node out/shot.cjs in.svg out.png w h [scale])
import { writeFileSync, mkdirSync } from "node:fs";
import * as NB from "../../../legend-nb-look.mjs";
import * as H from "../../cast/nb-heads.mjs";
import { camera, scene, resetIds } from "../figure.mjs";
import { MOVES } from "../moves.mjs";
import * as P from "./nale-ba.mjs";
const PEOPLE = () => ({ asha: P.makeAsha(), ravi: P.makeRavi(), mom: P.makeMom({ bag: !!process.env.BAG }) });
const OUT = "out/p1/", [what = "faces", ...arg] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
export const svg = (w, h, s, bg = "#8a5a44") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${NB.defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`;
const save = (n, w, h, s, bg) => { const d = svg(w, h, s, bg); writeFileSync(OUT + n + ".svg", d); console.log(`${OUT}${n}.svg ${w} ${h} ${(d.length / 1024).toFixed(0)} KB`); };
const label = (x, y, t, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" text-anchor="middle">${t}</text>`;
NB.resetIds(); NB.mood(process.env.MOOD ?? "night");
if (what === "faces") {
  const k = +(process.env.K ?? 150), W = k * 1.45, rows = [["asha", ["calm", "hushFear", "listening", "proud", "shout", "doubt", "thinking", "tearfulHope", "happyShut", "grin"]], ["ravi", ["calm", "joy", "hope", "giggle", "proud", "startled", "horror", "sad", "asleep"]], ["mom", ["calm", "loving", "serious", "playful", "hurry", "smileBack", "kiss"]]];
  let s = "", y = k * .8; for (const [w, L] of rows) for (const yw of [0, 40]) { L.forEach((e, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y, k, yaw: yw, expr: e, t: 0, seed: 1 }); s += h.back + h.front + (yw ? "" : label(W * (i + .5), y - k * .62, e, 16)); }); y += k * 1.35; }
  save("faces", W * 10, y - k * .5, s);
}
if (what === "headturn") { const k = 150, W = 200; let s = ""; ["asha", "ravi", "mom"].forEach((w, r) => [0, 20, 40, 65, 85, 110, 135, 160, 180, -60, -140].forEach((yw, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y: 120 + r * 210, k, yaw: yw, t: 0 }); s += h.back + h.front + label(W * (i + .5), 30 + r * 210, yw, 16); })); save("headturn", W * 11, 650, s); }
if (what === "head") { const [w, e, yw = 0, k = 700] = arg, h = H.HEADS[w]({ x: 540, y: 540, k: +k, yaw: +yw, expr: e, t: 0 }); save("head", 1080, 1080, h.back + h.front); }
if (what === "turn") {
  const k = +(process.env.K ?? 130), Y = PEOPLE(), W = k * 2.15, rows = [["mom", 6.6], ["asha", 5.4], ["ravi", 4.4]].filter(([w]) => !arg.length || arg.includes(w)); let s = "", y = 0;
  for (const [w, h] of rows) { y += h * k; const mv = MOVES.stand({ a: Y[w] }); for (let i = 0; i < 8; i++) { resetIds(); const f = mv.at(1.2 + 0.0 * i), r = scene(f.people, f.solids, camera({ x: W * (i + 0.5), y: y - 0.15 * k, k, yaw: i * 45 })); s += r.svg.replaceAll('"mb', `"${w}${i}`).replaceAll("#mb", `#${w}${i}`); if (process.env.SIZE) console.log(w, i, (r.svg.length / 1024).toFixed(0)); } }
  save("turn", W * 8, y + 0.15 * k, s);
}
