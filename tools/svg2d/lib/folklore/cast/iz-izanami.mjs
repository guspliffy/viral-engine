// Izanami: THE GODDESS (heads, hair, robe, poses). A2, 22 Dec 2026. izanami-sheet, key-I4, key-I6 + DESIGN.md are the truth. Tall, noble, still; never a monster.
// ============================== USAGE ==============================
//   import { izHead, izanami, izBlink } from "./folklore/cast/iz-izanami.mjs";   IZ.resetIds(); IZ.mood(...) first in every frame. CONTRACT FIRST (simple drawings), the art follows under the same names.
//   const f = izanami(pose, { x, y, k, t, seed, light, head: { yaw, pitch, roll, expr, look: [lx, ly], talk, blink, broken, dark, tear, snake: { wake, out } }, armR: { to: [x, y], hand } , ...pose numbers }) -> { back, front, hands, at }
//   draw back, front, hands. x, y = HEAD CENTRE in every pose (also the full figures: feet come back as at.foot).
//   POSE         numbers (all 0..1)                 shot
//   kneelBack    rise, laugh                        13
//   turnedAway   whole: true = full figure; armR.to 14A (bust), 14B (whole)
//   sleeve       sink                               16
//   bust         armR optional                      17, 18B
//   tall         stand, snakes: 0..1, look: [x, y]  19
//   walk         phase (steps, 1 = one step), home  24
//   inGap        -                                  26
//   reachOut     out, armR.to                       27, 28
//   slit         width (px)                         29A
//   izHead(o) -> { back, front, at }   o = { x, y, k, yaw, pitch, roll, expr, look, talk, blink, t, seed, light, broken: 0..1 (default 1), dark: "half" | null, tear 0..1, snake: { wake, out } }
//   expr: joy plead smile fallen hurt noble tender ask left cold calm, or { from, to, u }
//   at = { head, crown, chin, mouth, eyeL, eyeR (HER left / right), eyeHole, ear, neck, shoulderL, shoulderR, wristL, wristR, gripL, gripR, foot }
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import { snake } from "./iz-snake.mjs";
const { M, E, clamp } = IZ, r = (v) => Math.round(v * 10) / 10;
export const izBlink = (t, seed = 1) => { const c = (t + seed * 1.37) % 3.7; return c < .2 ? Math.sin(c / .2 * Math.PI) : 0; };
const P = (p, c, w = 6) => `<path d="M${p.map((q) => `${r(q[0])},${r(q[1])}`).join("L")}Z" fill="${c}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
export function izHead(o) {
  const { x, y, k } = o, T = (a, b) => [x + a * k, y + b * k], bk = Math.abs(o.yaw ?? 0) > 110, w = Math.max(3.5, .02 * k), dx = .12 * Math.sin((o.yaw ?? 0) * Math.PI / 180);
  const at = { head: { x, y, k }, crown: T(0, -.5), chin: T(dx, .5), mouth: T(dx, .29), eyeL: T(.13 + dx, .02), eyeR: T(-.13 + dx, .02), eyeHole: T(-.14, .04), ear: T(-.28, .05), neck: T(0, .6) };
  const hair = P([T(0, -.5), T(.4, -.2), T(.55, 2.4), T(-.55, 2.4), T(-.4, -.2)], M.hair, w);
  if (bk) return { back: "", front: hair, at };
  let s = P([T(-.27, -.25), T(0, -.4), T(.27, -.25), T(.24, .25), T(dx, .5), T(-.24, .25)], M.wskin, w);
  if (o.dark === "half") s += P([T(-.3, -.42), T(dx, -.42), T(dx, .5), T(-.3, .4)], M.gapDark, 0);
  else if ((o.broken ?? 1) > 0) s += P([T(-.27, -.25), T(0, -.4), T(-.02, .2), T(-.12, .4), T(-.24, .25)], M.shell, w / 2) + P([T(-.24, -.1), T(-.05, -.12), T(-.06, .2), T(-.22, .22)], M.void, w / 2);
  s += `<ellipse cx="${at.eyeL[0]}" cy="${at.eyeL[1]}" rx="${.07 * k}" ry="${.03 * k}" fill="${E.iris}"/><ellipse cx="${at.mouth[0]}" cy="${at.mouth[1]}" rx="${.05 * k}" ry="${.02 * k}" fill="${M.lip}"/>`;
  return { back: hair, front: s, at };
}
export function izanami(pose, st) {
  const { x, y, k } = st, T = (a, b) => [x + a * k, y + b * k], w = Math.max(3.5, .02 * k), full = pose === "tall" || pose === "walk" || st.whole, kn = pose === "kneelBack", foot = kn ? 3 + 4 * (st.rise ?? 0) : pose === "walk" ? 4.8 : 7.1;
  const bkv = kn || pose === "turnedAway", h = izHead({ yaw: kn ? 180 : bkv ? 140 : 0, ...st, ...(st.head ?? {}), x, y, k, dark: st.head?.dark ?? (["sleeve", "inGap", "reachOut", "slit"].includes(pose) ? "half" : null) });
  if (pose === "slit") { const id = IZ.uid("sl"), W = (st.width ?? 90) / 2, e = h.at.eyeL; return { back: "", front: `<clipPath id="${id}"><path d="M${e[0] - W},${e[1] - 500}H${e[0] + W}V${e[1] + 500}H${e[0] - W}Z"/></clipPath><g clip-path="url(#${id})">${h.back}${h.front}</g>`, hands: "", at: h.at }; }
  const body = P([T(-.6, .85), T(.6, .85), T(full || kn ? 2.1 : 1, foot), T(full || kn ? -2.1 : -1, foot)], M.robe, w), to = st.armR?.to ?? T(-1.4, 2), sh = T(-.55, 1);
  const arm = st.armR || pose === "reachOut" ? `<path d="M${sh}L${to}" stroke="${M.robeL}" stroke-width="${.4 * k}" stroke-linecap="round"/><circle cx="${to[0]}" cy="${to[1]}" r="${.17 * k}" fill="${M.wskin}"/>` : "";
  return { back: bkv ? "" : h.back, front: bkv ? body + h.front : body + h.front, hands: arm, at: { ...h.at, shoulderL: T(.55, 1), shoulderR: sh, wristL: T(1.4, 2), wristR: to, gripL: T(1.5, 2), gripR: to, foot: T(0, foot) } };
}
