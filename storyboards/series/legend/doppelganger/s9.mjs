// The Doppelgaenger, slice s9: shots 20, 21. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import { holdHands } from "../../../../tools/svg2d/lib/folklore/cast/dg-parents.mjs";
const { SC, lin, track, exprs, head, breath, punch, cam, G, Ma, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 20
const a20 = (t, x) => { const V = cam(punch("DOOR-FACE", 0.72, [540, 800], [540, 900]), t, x, { z: 1.05, at: [540, 860], to: 70.75 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "cold", { st: { shiver: 0.5, lean: 0.4 * breath(t) }, head: head(t, { expr: (q) => exprs(q, "cold", [68.5, "cry", 12]), look: (q) => track(q, [0, 0.3], [69.35, [0.1, -0.35], 5]), pitch: (q) => track(q, 6, [69.4, -3, 12]), roll: (q) => track(q, 0, [69.5, 6, 14]), talk: (q) => x.talk("L19", q) }) })] }); };
const b20 = (t, x) => { const V = cam("FAR-DOOR", t, x, { z: 0.95, at: [40, 900], from: 70.75 });
  return SC.scene(V, t, { die: x.die, door: 98, shutter: 0.1, snowIn: 0.4, wreath: false, room: { lamp: [96, 352, 120] }, cast: [
    Ma(at("mama", 84, 384, 185), "stand", { st: { sway: 0.4 * breath(t, 4) }, head: { expr: exprs(t, "guard", [71.3, "torn", 20]) } }), Pa(at("papa", 130, 312, 185), "stand", { head: { expr: "stern" } }),
    G(at("dg", -40, 350, 0, -8), "back", { st: { lean: 0.5 * breath(t), sh: 0.8 + 0.12 * Math.sin(t * 38), near: { hide: true }, far: { hide: true } }, head: { pitch: 8, roll: 5 } })] }); };
D[20] = (t, x) => t < 70.75 ? a20(t, x) : b20(t, x);

// ---------------------------------------------------------------- shot 21
const a21 = (t, x) => { const V = cam("LETGO", t, x, { z: 1.04, at: [560, 800] }), pull = t < 74.7 ? 0.42 * lin(t, 73.05, 22) : 0.42 + 0.1 * lin(t, 75.0, 20);
  return SC.scene(V, t, { die: x.die, door: 98, light: 0.3, wreath: false, cast: SH.letGoPair(V, t, { pull, open: 0,
    mama: { head: head(t, { expr: (q) => exprs(q, "guard", [73.1, "torn", 12]), look: (q) => track(q, [-0.3, 0.2], [73.4, [0.6, 0.5], 4], [74.85, [-0.9, 0], 4]), yaw: (q) => track(q, -20, [73.6, 10, 9], [74.95, -26, 9]), talk: (q) => x.talk("L21", q) }) },
    klara: { head: head(t, { expr: "fear", look: (q) => track(q, [0.6, -0.6], [73.8, [0.8, -0.8], 4], [75.2, [0.3, -0.9], 4]) }) } }) }); };
const b21 = (t, x) => SC.scene(cam(punch("PAPA-FACE", 1.05, [540, 900], [580, 900]), t, x, { z: 1.03, from: 73.5, to: 74.7 }), t, { die: x.die, door: 98, wreath: false, cast: [ Pa(at("papa", 140, 288, 178), "shout", { st: { u: lin(t, 73.5, 9) }, head: head(t, { expr: "shout", talk: (q) => x.talk("L20", q), yaw: (q) => track(q, -10, [73.55, -34, 6, 0.08]) }) }) ] });
const c21 = (t, x) => { const h = x.cues.fingers_open, V = cam(punch("HANDS", 1.15, [540, 960], [560, 960]), t, x, { z: 1.05, at: [540, 960], from: 75.75 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [], over: () => holdHands({ p: [500, 960 + 5 * breath(t, 2.8)], k: 860, t, open: lin(t, h, 26), squeeze: 1 - lin(t, 75.75, 5), away: lin(t, h + 23 / 30, 14), mama: { colours: SH.mamaCol(), size: 0.88 }, girl: { colours: SH.klaraCol() } }).svg }); };
D[21] = (t, x) => t < 73.5 ? a21(t, x) : t < 74.7 ? b21(t, x) : t < 75.75 ? a21(t, x) : c21(t, x);

export const shots = [{ shot: 20, draw: D[20] }, { shot: 21, draw: D[21] }];
