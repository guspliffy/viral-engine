// Wake the dead: proofs of Ola, Liv and Grandma.  node tools/svg2d/lib/folklore/base/people/draug-proof.mjs faces | headturn | head <who> <expr> [yaw] [k]  -> out/p1p/*.svg (then node out/shot.cjs in.svg out.png w h [scale])
import { writeFileSync, mkdirSync } from "node:fs";
import * as DR from "../../../legend-dr2-look.mjs";
import * as H from "../../cast/dr2-heads.mjs";
const OUT = "out/p1p/", [what = "faces", ...arg] = process.argv.slice(2), env = process.env; mkdirSync(OUT, { recursive: true });
const save = (n, w, h, s, bg = env.BG ?? "#3a3a66") => { const d = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${DR.defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`; writeFileSync(OUT + n + ".svg", d); console.log(`${OUT}${n}.svg ${w} ${h} ${(d.length / 1024).toFixed(0)} KB`); };
const label = (x, y, t, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" text-anchor="middle">${t}</text>`;
DR.resetIds(); DR.mood(env.MOOD ?? "home");
export const FACES = [["ola", ["calm", "listen", "shout", "runFear", "willI", "decided", "beg", "sleepless", "relief", "thanks", "proud", "smileDies"], { cap: false }], ["ola", ["proud", "smileDies", "thanks"], {}], ["liv", ["calm", "wave", "curious", "polite", "awe", "fright", "back", "wetFoot", "count", "brave"], {}], ["liv", ["asleep", "laugh", "wave"], { cap: false }], ["gran", ["calm", "warn", "laugh", "knows", "worried"], {}]];
if (what === "faces") {
  const k = +(env.K ?? 150), W = k * 1.45, N = 6; let s = "", x = 0, y = k * .85; const only = arg[0], L = FACES.filter(([w]) => !only || w === only).flatMap(([w, E, o]) => E.map((e) => [w, e, o]));
  L.forEach(([w, e, o]) => { for (const yw of [0, 40]) { const h = H.HEADS[w]({ x: W * (x + .5), y, k, yaw: yw, expr: e, t: 0.4, seed: 1, porridge: e === "laugh" ? 1 : 0, ...o }); s += h.back + h.front; } s += ""; });
  s = ""; L.forEach(([w, e, o], i) => { const c = i % N, r = Math.floor(i / N), Y = k * (.85 + r * 1.42); [0, 40].forEach((yw, j) => { const h = H.HEADS[w]({ x: W * (c * 2 + j + .5), y: Y, k, yaw: yw, expr: e, t: 0.4, seed: 1, porridge: e === "laugh" && w === "liv" ? 1 : 0, ...o }); s += h.back + h.front; }); s += label(W * (c * 2 + 1), Y - k * .66, `${w} ${e}`, 16); });
  save("faces", W * N * 2, k * 1.42 * Math.ceil(L.length / N) + k * .2, s);
}
if (what === "headturn") { const k = 150, W = 205; let s = ""; [["ola", {}], ["ola", { cap: false }], ["liv", {}], ["liv", { cap: false }], ["gran", {}]].forEach(([w, o], r) => [0, 20, 40, 65, 85, 110, 135, 160, 180, -60, -140].forEach((yw, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y: 130 + r * 220, k, yaw: yw, t: 0, ...o }); s += h.back + h.front + (r ? "" : label(W * (i + .5), 20, yw, 16)); })); save("headturn", W * 11, 1160, s); }
if (what === "head") { const [w, e, yw = 0, k = 700] = arg, h = H.HEADS[w]({ x: 540, y: 540, k: +k, yaw: +yw, expr: e, t: 0, ...(env.O ? JSON.parse(env.O) : {}) }); save("head", 1080, 1080, h.back + h.front); console.log((h.front.length / 1024).toFixed(1)); }
