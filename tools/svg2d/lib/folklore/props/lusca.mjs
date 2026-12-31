// The Lusca (Bahamas, about 1950) prop shelf entries (B3, 21 Dec 2026): hand props of legend-lusca-boat.mjs, picked by NAME from props/index.mjs.
//   lusca-knife    belt knife 28 cm (handle 11, blade 15): st.sheath true = in its leather sheath; grip = the middle of the handle, blade up (-y) at rot 0, turns with the hand
//   lusca-lantern  the boat lantern (24 cm body + ring): hangs plumb from the hand's grip (the bail ring); st.light 0..1 (.6), st.glow true adds the smooth radial halo (5 stops, #ffc45e, 250 px at k 150)
//   lusca-fish     one silver fish 28 cm lying flat (top view); st.flap -1..1 bends the tail; grip = the middle of the body
//   draw({ x, y, k (px per cm), rot, t, ... }) -> svg;  hold(k, st) -> the holdProp spec;  mood: LU.mood(...) is the clip's own (these read LU.M / LU.E live).
import * as LU from "../../legend-lusca-look.mjs";
import { knife, lantern, drawFish } from "../../legend-lusca-boat.mjs";
const ent = (kind, what, tags, keys, size, anchor, draw, hold) => ({ id: `lusca-${kind}`, kind, video: "lusca", what, tags: [...tags, "bahamas", "1950s"], keys, size, look: LU, anchor, draw, hold });
const lant = (k, st, x, y) => lantern({ x, y: y + 22 * k, k: k * 25.5 }, st.t ?? 0, { hook: { x, y }, light: st.light ?? 0.6, glow: st.glow ?? false, seed: st.seed });
const fishAt = (k, st, x, y, rot) => { const Q = { P: ([X, Y]) => ({ x: X * k, y: Y * k, s: k }) }; return `<g transform="translate(${x},${y}) rotate(${rot})">${drawFish(Q, [{ X: 0, Y: 0, ang: 0, flap: st.flap ?? 0, i: 0 }])}</g>`; };
export const LUSCA = [
  ent("knife", "belt knife 28 cm: bone-brown handle, brass guard, bright blade (st.sheath: in its leather sheath); grip = the middle of the handle, blade up at rot 0", ["knife", "blade", "tool", "belt", "cut"], ["sheath"], { len: 28, w: 6 }, "centre",
    (st = {}) => knife(st.k ?? 1, { sheath: st.sheath }).draw(st.x ?? 0, st.y ?? 0, st.rot ?? 0), (k, st = {}) => knife(k, { sheath: st.sheath })),
  ent("lantern", "boat lantern, brass hat + glass + a flame that flickers (st.t), hangs plumb from its ring; origin = the ring (the grip); light 0..1", ["lantern", "lamp", "light", "flame", "fire", "hang"], ["light", "glow", "t"], { len: 36, w: 14 }, "top",
    (st = {}) => lant(st.k ?? 1, st, st.x ?? 0, st.y ?? 0).toString(), (k, st = {}) => ({ id: "lantern", grip: [0, 0], len: 36 * k, k: 1, turn: false, rot0: 0, draw: (x, y) => lant(k, st, x, y).body })),
  ent("fish", "one silver fish 28 cm, flat (top view), tail flaps with st.flap; origin = the middle of the body", ["fish", "silver", "catch", "sea"], ["flap"], { len: 28, w: 7 }, "centre",
    (st = {}) => fishAt(st.k ?? 1, st, st.x ?? 0, st.y ?? 0, st.rot ?? 0), (k, st = {}) => ({ id: "fish", grip: [0, 0], len: 28 * k, k: 1, turn: true, rot0: 0, draw: (x, y, rot) => fishAt(k, st, x, y, rot) })),
];
