// Proof board of Ada and Pa of Tailypo (P): every pose of cast/tp-people.mjs for 0.7 s, only for limbgate and headcheck.   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/tp-people-proof.mjs
import * as TP from "../lib/legend-tp-look.mjs";
import * as PP from "../lib/folklore/cast/tp-people.mjs";
const LIST = [...PP.ADA_POSES.map((p) => ["ada", p]), ...PP.PA_POSES.map((p) => ["pa", p]), ...PP.PAIR_POSES.map((p) => ["pair", p])];
export const W = 1080, H = 1920, FPS = 30, D = 0.7, TIMELINE = LIST.map(([, p], i) => ({ id: p, at: i * D, t0: i * D, t1: (i + 1) * D, start: i * D, end: (i + 1) * D })), DUR = LIST.length * D;
export function draw(t) {
  TP.resetIds(); TP.mood("fire"); const i = Math.min(LIST.length - 1, Math.floor(t / D + 1e-6)), [who, p] = LIST[i], x = t - i * D, u = TP.clamp(x / D), r = PP[who](p, { t: x, u: u * u * (3 - 2 * u) });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="${TP.M.wall}"/><g transform="translate(${p === "stoolSmall" ? -2000 : 0},0)">${r.all}</g></svg>`;
}
