// The Deacon of Dark River: THE DROWNED MAN. PLACEHOLDER (director, 22 Dec 2026): plain stand-in behind the final contract; D4 replaces the drawing, never the names.
// ============================== USAGE (the contract) ==============================
//   import { deaconHead, deaconBody, gripHands, fist, handSnow, holeHand } from "./deacon.mjs";   DR.mood() + DR.resetIds() first.
//   deaconHead({ x, y, k, yaw, pitch, roll, state: "bridegroom" | "buried", expr: "tender" | "happy" | "still" | "listen" | "puzzled" | "mute" | "bliss" | "rhyme", mute 0..1, look [lx, ly], talk 0..1, hat 0 | 1, wind -1..1 (+ = hair and water stream to screen LEFT, the gallop), t, seed, bodyYaw, past, dry 0..1 (water stops) }) -> { back, front, at: { crown, chin, mouth, eyeL, eyeR, nape, neckTop, hole } }   he never blinks
//   deaconBody(pose, { x, y (his head centre), k, t, ...targets }) -> { back, front, hands, at }   poses ride frontRide lift pull dragged door heldBehind (anchors and targets: dr-hug.mjs header, standIn) + back (7: bust from behind; at.coatL, at.coatR = where her two hands hold the cloth, y + 1.35 k) | stand (16B, front, whole figure, feet y + 6.4 k) | mute (18B, bust front)
//   gripHands({ x, y, k, u 0..1 (his hands: 0 above, 1 closed over hers), t, twitch 0..1 }) -> svg   her two warm hands with his two dead ones over them on dark cloth; centre x, y; width ~2.6 k
//   fist({ x, y, k, t, ang }) -> { back, front, at: { cloth } }   draw back, then the red cloth, then front (fingers over the cloth)
//   handSnow({ x, y (where it breaks the snow), k, u 0..1, t }) -> svg
//   holeHand({ hole: { x, y, rx, ry, ang }, rim: [x, y], rimAng, k, finger 0..1, out 0..1, waist: [x, y], t }) -> svg
import * as DR from "../../legend-dr-look.mjs";
import * as DH from "./dr-hands.mjs";
import { standIn } from "./dr-hug.mjs";
const { M } = DR;
export function deaconHead(o) {
  const { x, y, k, yaw = 0, roll = 0, talk = 0, hat = 0 } = o, side = yaw >= 0 ? 1 : -1, a = Math.min(180, Math.abs(yaw)) * Math.PI / 180, fx = side * Math.sin(a) * k * .2, f = Math.max(0, Math.cos(a) * .5 + .5), sw = k * .026;
  const s = `<g transform="rotate(${roll} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${k * .38}" ry="${k * .5}" fill="${M.bone}" stroke="${DR.INK}" stroke-width="${sw}"/>` + (f > .05 ? `<ellipse cx="${x + fx}" cy="${y + k * .04}" rx="${k * .3 * f}" ry="${k * .44}" fill="${M.dead}"/><circle cx="${x + fx * 1.6}" cy="${y}" r="${k * .05}" fill="#fff"/><ellipse cx="${x + fx * 1.7}" cy="${y + k * .27}" rx="${k * .08}" ry="${k * (.015 + talk * .05)}" fill="${M.dlip}"/>` : `<ellipse cx="${x}" cy="${y}" rx="${k * .1}" ry="${k * .12}" fill="${DR.INK}"/>`)
    + `<path d="M${x - k * .4},${y - k * .1} Q${x - k * .3},${y - k * .62} ${x},${y - k * .56} Q${x + k * .3},${y - k * .62} ${x + k * .4},${y - k * .1} Q${x},${y - k * .5} ${x - k * .4},${y - k * .1}Z" fill="${M.wet}"/>` + (hat ? `<ellipse cx="${x}" cy="${y - k * .36}" rx="${k * .85}" ry="${k * .13}" fill="${M.blackD}"/><rect x="${x - k * .36}" y="${y - k * .72}" width="${k * .72}" height="${k * .36}" fill="${M.blackD}"/>` : "") + `</g>`;
  return { back: "", front: s, at: { crown: [x, y - k * .5], chin: [x + fx, y + k * .5], mouth: [x + fx * 1.7, y + k * .27], eyeL: [x + fx - k * .12, y], eyeR: [x + fx + k * .12, y], nape: [x - fx, y + k * .3], neckTop: [x, y + k * .4], hole: [x - fx, y] } };
}
const coat = (x, y, k, h, w = 1) => `<path d="M${x - k * .16},${y + k * .4} L${x + k * .16},${y + k * .4} Q${x + k * .75 * w},${y + k * .7} ${x + k * .85 * w},${y + k * h} L${x - k * .85 * w},${y + k * h} Q${x - k * .75 * w},${y + k * .7} ${x - k * .16},${y + k * .4}Z" fill="${M.black}" stroke="${DR.INK}" stroke-width="${k * .026}"/>`;
export function deaconBody(pose, st) {
  if (["back", "stand", "mute"].includes(pose)) { const { x, y, k } = st, h = pose === "stand" ? 6 : 2.6; return { back: "", front: coat(x, y, k, h, pose === "stand" ? .8 : 1), hands: "", at: { neck: [x, y + k * .5], headAt: { x, y, k }, coatL: [x - k * .5, y + k * 1.35], coatR: [x + k * .5, y + k * 1.35], feet: [x, y + k * 6.4] } }; }
  return standIn(pose, st);
}
export function gripHands({ x, y, k, u = 1 }) { const h = (dx, dy, a, side, skin) => DH.hand("grip", { x: x + dx * k, y: y + dy * k, ang: a, k: k * 1.5, side, skin }).svg; return h(-.75, .2, -8, 1, "g") + h(.75, .25, 188, -1, "g") + h(-.95, -.05 - (1 - u) * .8, 4, 1, "d") + h(.95, 0 - (1 - u) * .8, 176, -1, "d"); }
export function fist({ x, y, k, ang = 60 }) { return { back: "", front: DH.hand("fist", { x, y, ang, k, side: 1, skin: "d" }).svg, at: { cloth: [x, y] } }; }
export function handSnow({ x, y, k, u = 1 }) { return DH.hand("open", { x, y: y + k * .5 * (1 - u), ang: -90 + 70 * Math.max(0, u - .6) / .4, k, side: 1, skin: "d" }).svg; }
export function holeHand({ rim, rimAng = 180, k, finger = 0, out = 0 }) { return DH.hand("curl", { x: rim[0], y: rim[1], ang: rimAng, k, side: 1, skin: "d", u: Math.min(1, finger * .8 + out * .2) }).svg; }
