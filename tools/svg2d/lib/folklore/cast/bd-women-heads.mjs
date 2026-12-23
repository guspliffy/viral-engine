// Only in the mirror: THE GIRL'S AND THE YOUNG WOMAN'S HEAD. A3, 23 Dec 2026. (contract, simple drawing; the real one follows, same names)
// ============================== USAGE ==============================
//   import { girlHead, womanHead, blinkAt } from "./folklore/cast/bd-women-heads.mjs";     BD.resetIds() + BD.mood() first, once per frame
//   const h = girlHead({ x, y (head centre px), k (px crown to chin), yaw, pitch, roll, expr, look: [lx, ly], talk, blink: blinkAt(t, 3), t, crown: 1, near: 0 })  -> { back, front, at }
//     expr: happy calls curious delighted worried sad puzzled | { from, to, u }
//   womanHead({ ...same, expr: "sad" | waveKind | crying | pleads | forgives, tears: 0..1 })
//   at = { crown, chin, mouth, eyeL, eyeR, earL, earR, neckTop }
import * as BD from "../../legend-bd-look.mjs";
const { M, E } = BD;
export { blinkAt } from "./kun-heads.mjs";
export const GIRL_EXPR = { happy: {}, calls: {}, curious: {}, delighted: {}, worried: {}, sad: {}, puzzled: {} }, WOMAN_EXPR = { sad: {}, waveKind: {}, crying: {}, pleads: {}, forgives: {} };
const simple = (o, skin) => { const { x, y, k } = o, e = (dx, dy, rx, ry, f) => `<ellipse cx="${x + dx * k}" cy="${y + dy * k}" rx="${rx * k}" ry="${ry * k}" fill="${f}" stroke="${E.ink}" stroke-width="${0.02 * k}"/>`, p = (dx, dy) => [x + dx * k, y + dy * k], s = Math.sin((o.yaw ?? 0) * Math.PI / 180) * .3;
  return { back: e(0, 0, .5, .55, M.bhair), front: e(0, 0, .48, .5, M.bhair) + e(s * .4, .08, .36, .42, skin) + e(-.15 + s, .08, .05, .07, E.iris) + e(.15 + s, .08, .05, .07, E.iris), at: { crown: p(0, -.5), chin: p(0, .5), mouth: p(s, .3), eyeL: p(-.15 + s, .08), eyeR: p(.15 + s, .08), earL: p(-.38, .1), earR: p(.38, .1), neckTop: p(0, .42) } }; };
export const girlHead = (o) => simple(o, M.gskin), womanHead = (o) => simple(o, M.yskin);
