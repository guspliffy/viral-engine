// Gate board of the Manananggal's feet and legs (D2): climb with both casts, every state of the legs.   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/mnn-feet-proof.mjs
import * as MN from "../lib/legend-mnn-look.mjs";
import { climb, foot } from "../lib/folklore/cast/mnn-feet.mjs";
import { legs } from "../lib/folklore/cast/mnn-legs.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; let T = 0;
const L = (o) => legs({ ring: [520, 905], foot: [520, 1560], k: 270, ...o }).svg;
const SH = [["climb13", 2.4, (u, t) => climb(u, { t }).svg], ["climb34", 2.4, (u, t) => climb(u, { t, still: "nanay", mover: "yellow" }).svg], ["stand", 2, (u, t) => L({ t })], ["feel", 2, (u, t) => L({ t, state: "feel", u: Math.min(1, u * 3) })], ["flinch", 1, (u, t) => L({ t, state: "flinch", u })],
  ["mateoStand", 1, (u, t) => L({ t, kind: "mateo", ring: [520, 940] })], ["walk", 2, (u, t) => L({ t, u, kind: "mateo", yellow: true, wear: true, state: "walk", ring: [520, 940] })], ["ash", 2, (u, t) => L({ t, grey: Math.min(1, u * 4), ash: Math.max(0, (u - 0.22) / 0.78) })],
  ["curlRound", 1, (u, t) => foot({ t, view: "top34", x: 560, y: 1330, len: 640, toes: { name: "curlRound", u }, free: true }).svg], ["flinchClose", 1, (u, t) => foot({ t, x: 560, y: 1330, len: 640, toes: { name: "flinch", u } }).svg]];
for (const [id, d] of SH) { TIMELINE.push({ id, t0: T, t1: T + d, start: T, end: T + d }); T += d; }
export const DUR = T;
export function draw(t) {
  MN.resetIds(); MN.mood("lamp"); let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; const q = t - TIMELINE[i].t0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${MN.defs()}<rect width="1080" height="1920" fill="${MN.M.ground}"/>${SH[i][2](q / SH[i][1], q)}</svg>`;
}
