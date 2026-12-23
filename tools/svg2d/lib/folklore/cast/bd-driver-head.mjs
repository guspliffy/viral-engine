// Only in the mirror: THE DRIVER'S HEAD (about 45, round tired face, grey temples, thin moustache). A2, 23 Dec 2026. (first version: contract with a simple drawing)
// ============================== USAGE ==============================
//   import { driverHead, DRIVER_EXPR, blinkAt } from "./folklore/cast/bd-driver-head.mjs";      BD.resetIds() + BD.mood() first
//   driverHead({ x, y (head centre), k (px per hh), yaw, pitch, roll, expr, look: [lx, ly], talk, blink, t, seed, past, rim, wet, sweat, tear, grey }) -> { back, front, at }
//   Bodies: use driver() of bd-driver.mjs, it places this head by itself.
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import { logHead } from "../../limbs.mjs";
export { blinkAt } from "./kun-heads.mjs";
const { M, E } = BD;
export const DRIVER_EXPR = Object.fromEntries("calm eyesUp forced whisper dread relief dadSmile smileDies shutTight brake laughCry puzzled knows guilt torn shutCalm open sorry grey".split(" ").map((q) => [q, {}]));
export function driverHead(o) {
  const { x, y, k } = o, yaw = o.yaw ?? 0, s = Math.sin(yaw * Math.PI / 180), P = (u, v) => [x + u * k, y + v * k], el = (u, v, a, b, c) => { const p = P(u, v); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${a * k}" ry="${b * k}" fill="${c}" stroke="${E.ink}" stroke-width="${0.02 * k}"/>`; };
  const front = el(-.33 - s * .1, .12, .06, .12, M.skinS) + el(.33 - s * .1, .12, .06, .12, M.skinS) + el(0, -.05, .36, .45, M.hair) + (Math.abs(yaw) < 110 ? el(s * .06, .08, .29, .41, M.skin) + el(-.14 + s * .16, 0, .065, .042, E.white) + el(.14 + s * .16, 0, .065, .042, E.white) + el(s * .2, .27, .13, .02, M.hair) : "");
  const at = { crown: P(0, -.5), chin: P(s * .06, .5), mouth: P(s * .2, .33), eyeL: P(-.14 + s * .16, 0), eyeR: P(.14 + s * .16, 0), earL: P(-.33, .12), earR: P(.33, .12), neckTop: P(0, .38) };
  logHead({ owner: o.owner ?? "driver", head: [x, y], rot: o.roll ?? 0, headH: k, headW: .74 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: o.neckBase ?? [at.neckTop[0], at.neckTop[1] + .3 * k], k: 1, view: Math.abs(yaw) < 60 ? "front" : Math.abs(yaw) < 110 ? "side" : "back", hidden: true });
  return { back: "", front, at };
}
