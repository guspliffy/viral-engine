// Hoichi: THE FIGURE (A2, 23 Dec 2026). CONTRACT FIRST: names, sizes and return values below are final; the drawing behind them is still a stand-in and is replaced in the same file.
// ============================== USAGE ==============================
//   import { hoichi, makeHoichi, POSES } from "./folklore/cast/ho-hoichi.mjs";        per frame: HO.resetIds(); HO.mood(...); then
//   const h = hoichi(pose, { x, y, k, yaw, t, ... })   -> { svg, back, front, hands, ears, at }      put back + front + hands (or svg = all three) into the picture; at.* in screen px, L / R = HIS own left / right (seen from the front his LEFT is on the picture's RIGHT)
//   x, y = the HEAD CENTRE in every pose (anchor: "floor" -> x, y = the floor point between his feet / knees). k = px per hh (his crown to chin).
//   poses: kneel  play  tune  press  collar  bow  walk  run  stand  stroke  takeOff  give  handsUp  hush  cheek  lie  sit      (u 0..1 = how far the pose's own gesture has gone; strength 0..1 = how hard he plays)
//   st = { x, y, k, yaw, t, seed, u, strength, lean, breath, anchor, wear: "robe" | "loin" | "under", glass 0..1 (= write), writeCheek 0..1, washOff 0..1, ears: { L, R, glow, twitch }, bandage 0 | 1, wet 0..1, print 0..1 (iron print on the right wrist),
//          head: { yaw, pitch, roll (added to the pose's own), expr: name | { from, to, u }, look, talk, blink, tear, sweat }, armL / armR: { to: [x, y] px, hand: pose name, u } | null, lute: true | false | { broken, snap, tremble, pluck, print }, light: { kind, from, a } }
//   at = { head: { x, y, k, yaw, pitch, roll }, crown, chin, mouth, eyeL, eyeR, earL, earR, neck, shoulderL, shoulderR, elbowL, elbowR, wristL, wristR, gripL, gripR, kneeL, kneeR, footL, footR, floor, lute: { bridge, peg, centre } | null }
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { hoichiHead } from "./ho-hoichi-head.mjs";
export const POSES = ["kneel", "play", "tune", "press", "collar", "bow", "walk", "run", "stand", "stroke", "takeOff", "give", "handsUp", "hush", "cheek", "lie", "sit"];
export function hoichi(pose, st = {}) {
  const { M, E, n } = HO, k = st.k ?? 200, stand = ["walk", "run", "stand", "stroke", "takeOff", "give"].includes(pose), H = stand ? 4.75 : 2.95, x = st.x ?? 540, y = st.anchor === "floor" ? (st.y ?? 1600) - H * k : st.y ?? 900, P = (u, v) => [x + u * k, y + v * k];
  const g = st.glass ?? st.write ?? 0, f = g > 0.5 ? E.glass : st.wear === "loin" ? M.skin : M.ochre, q = (L) => "M" + L.map((p) => p.map(n).join(" ")).join("L") + "Z";
  const body = q([P(-0.2, 0.45), P(-0.62, 0.8), P(-0.75, 2.0), P(-0.8, H), P(0.8, H), P(0.75, 2.0), P(0.62, 0.8), P(0.2, 0.45)]), h = hoichiHead({ ...st, ...(st.head ?? {}), x, y, k, yaw: (st.yaw ?? 0) + (st.head?.yaw ?? 0) });
  const front = `<path d="${body}" fill="${f}" fill-opacity="${g > 0.5 ? 0.25 : 1}" stroke="${g > 0.5 ? E.glassLine : E.ink}" stroke-width="${n(0.022 * k)}"/>` + h.front;
  return { svg: h.back + front, back: h.back, front, hands: "", ears: "", at: { ...h.at, head: { x, y, k, yaw: st.yaw ?? 0, pitch: 0, roll: 0 }, neck: P(0, 0.55), shoulderL: P(0.55, 0.85), shoulderR: P(-0.55, 0.85), elbowL: P(0.7, 1.6), elbowR: P(-0.7, 1.6), wristL: P(0.4, 2.1), wristR: P(-0.4, 2.1), gripL: P(0.35, 2.35), gripR: P(-0.35, 2.35), kneeL: P(0.35, 2.7), kneeR: P(-0.35, 2.7), footL: P(0.3, H), footR: P(-0.3, H), floor: P(0, H), lute: null } };
}
export const makeHoichi = (o = {}) => ({ id: "hoichi", ...o });
