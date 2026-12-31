// The Deacon of Dark River: THE DROWNED MAN (contract: director; drawing: D4, 22 Dec 2026). Head = deacon-head.mjs, body and hands = deacon-body.mjs, proof = deacon-proof.mjs.
// ============================== USAGE (the contract) ==============================
//   import { deaconHead, deaconBody, gripHands, fist, handSnow, holeHand } from "./deacon.mjs";   DR.mood() + DR.resetIds() first.
//   deaconHead({ x, y, k, yaw, pitch, roll, state: "bridegroom" | "buried", expr: "tender" | "happy" | "still" | "listen" | "puzzled" | "mute" | "bliss" | "rhyme", mute 0..1, look [lx, ly], talk 0..1, hat 0 | 1, wind -1..1 (+ = hair and water stream to screen LEFT, the gallop), t, seed, bodyYaw, past, dry 0..1 (water stops) }) -> { back, front, at: { crown, chin, mouth, eyeL, eyeR, nape, neckTop, hole } }   he never blinks
//   deaconBody(pose, { x, y (his head centre), k, t, ...targets }) -> { back, front, hands, at }   poses ride frontRide lift pull dragged door heldBehind (anchors and targets: dr-hug.mjs header, standIn) + back (7: bust from behind; at.coatL, at.coatR = where her two hands hold the cloth, y + 1.35 k) | stand (16B, front, whole figure, feet y + 6.4 k) | mute (18B, bust front)
//   gripHands({ x, y, k, u 0..1 (his hands: 0 above, 1 closed over hers), t, twitch 0..1 }) -> svg   her two warm hands with his two dead ones over them on dark cloth; centre x, y; width ~2.6 k
//   fist({ x, y, k, t, ang }) -> { back, front, at: { cloth } }   draw back, then the red cloth, then front (fingers over the cloth)
//   handSnow({ x, y (where it breaks the snow), k, u 0..1, t }) -> svg
//   holeHand({ hole: { x, y, rx, ry, ang }, rim: [x, y], rimAng, k, finger 0..1, out 0..1, waist: [x, y], t }) -> svg
export { deaconHead, DEACON_EXPR, snail } from "./deacon-head.mjs";
export { deaconBody, gripHands, fist, handSnow, holeHand, pale, POSES } from "./deacon-body.mjs";
