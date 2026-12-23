// Hoichi: THE HEAD (A2, 23 Dec 2026). CONTRACT FIRST: the names are final, the drawing is a stand-in.
//   hoichiHead({ x, y (head centre px), k (px per hh, crown to chin), yaw (+ = faces picture right), pitch (+ down), roll (+ clockwise), expr: name | { from, to, u }, look, talk 0..1, blink 0..1, t, seed, ears: { L: 1 | 0, R: 1 | 0, glow 0..1, twitch 0..1 }, bandage 0 | 1, write 0..1, writeCheek 0..1, tear, sweat, wet, light }) -> { back, front, at }
//   at (px, L / R = HIS own): crown chin mouth eyeL eyeR earL earR nape
import * as HO from "../../legend-ho-look.mjs";
export const EXPR_NAMES = ["calm", "held", "play", "proud", "noble", "laugh", "fade", "touched", "lipsPart", "shutTight", "wait", "wrong", "numb", "wonder", "listen", "tender", "joy", "run"];
export function hoichiHead(o = {}) {
  const { M, E, n } = HO, k = o.k ?? 200, x = o.x ?? 540, y = o.y ?? 900, P = (u, v) => [x + u * k, y + v * k], c = Math.cos((o.yaw ?? 0) * Math.PI / 180), w = n(0.022 * k), g = (o.write ?? o.glass ?? 0) > 0.5;
  const el = (p, rx, ry, f, op = 1) => `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(rx * k)}" ry="${n(ry * k)}" fill="${f}" fill-opacity="${op}" stroke="${g ? E.glassLine : E.ink}" stroke-width="${w}"/>`, eL = P(0.38 * c, 0.08), eR = P(-0.38 * c, 0.08);
  return { back: "", front: ((o.ears?.L ?? 1) ? el(eL, 0.09, 0.15, E.ear) : "") + ((o.ears?.R ?? 1) ? el(eR, 0.09, 0.15, E.ear) : "") + el([x, y], 0.36, 0.5, g ? E.glass : M.skin, g ? 0.25 : 1), at: { crown: P(0, -0.5), chin: P(0, 0.5), mouth: P(0, 0.32), eyeL: P(0.165 * c, 0.02), eyeR: P(-0.165 * c, 0.02), earL: eL, earR: eR, nape: P(0, 0.35) } };
}
