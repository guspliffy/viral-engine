// The Doppelgaenger, slice s5: shots 9, 10, 11. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { SC, lin, seg, track, exprs, head, breath, punch, cam, G, Pa, at } = SH;
const D = {}, DG = at("dg", -56, 312, 6, -8);      // DG = the double in front of the door, seen from the yard (9, 10)
// ---------------------------------------------------------------- shot 9
const a9 = (t, x) => SC.scene(cam(punch("DOOR-OUT", 1.35, [620, 800], [600, 820]), t, x, { z: 1.03, to: 29.75 }), t, { die: x.die, door: 98, snowIn: 0.2, cast: [
    ...SH.guardPair(t, { step: lin(t, 29.13, 15), peek: seg(t, 29.3, 11), klara: { head: head(t, { expr: "fear", look: (q) => track(q, [0.6, 0], [29.5, [-0.5, 0.1], 4]) }) }, mama: { head: head(t, { expr: (q) => exprs(q, "dread", [29.4, "guard", 10]), look: [-0.4, 0.4] }) } }),
    G(at("dg", -56, 312, 6, -8), "back", { st: { lean: track(t, -4, [29.2, 1.5, 9, 0.1]), sway: track(t, 5, [29.2, -1, 16, 0.2]) } })] });
const b9 = (t, x) => { const V = cam("CANDLES", t, x, { z: 1.04, at: [540, 900], from: 29.75 });
  return SC.scene(V, t, { die: x.die, door: 98, snowIn: 0.25, room: { chair: false }, wreath: { lean: -1 }, cast: [
    ...SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: { expr: "stunned" } } })] }); };
D[9] = (t, x) => t < 29.75 ? a9(t, x) : b9(t, x);

// ---------------------------------------------------------------- shot 10
const a10 = (t, x) => SC.scene(cam(punch("DOOR-OUT", 1.75, [660, 700], [640, 860]), t, x, { z: 1.04, to: 33.6 }), t, { die: x.die, door: 98, snowIn: 0.25, cast: [
    ...SH.guardPair(t, { step: 0.85 + 0.15 * seg(t, 31.0, 9), peek: 1, mama: { head: head(t, { expr: "guard", talk: (q) => x.talk("L07", q), look: (q) => track(q, [-0.7, 0.3], [32.45, [0.1, 0.6], 4], [33.0, [-0.7, 0.3], 4]), roll: (q) => track(q, 0, [31.6, 4, 10], [32.9, -2, 12]), yaw: (q) => track(q, -18, [32.5, -8, 9], [33.0, -22, 9]) }) },
      klara: { head: head(t, { expr: "fear", look: (q) => track(q, [-0.8, 0], [32.2, [0.5, -0.8], 4], [33.0, [-0.8, 0], 4]) }) } }),
    G(DG, "back", { st: { lean: 0.5 * breath(t), sh: track(t, 0, [31.9, 0.4, 8]) } })] });
const b10 = (t, x) => { const V = cam("BASKET", t, x, { z: 1.04, at: [420, 900], from: 33.6 });
  return SC.scene(V, t, { die: x.die, door: 98, shutter: 0.1, cast: [
    G(at("dg", -108, 334, 120, -20), "plead", (p) => ({ flip: false, st: { lean: track(t, 0, [33.75, 3, 10, 0.1]), far: { elbow: track(t, [p.x + 0.6 * p.k, p.y - 2.6 * p.k], [33.7, [p.x + 0.8 * p.k, p.y - 2.88 * p.k], 14, 0.06]), grip: track(t, [p.x + 0.8 * p.k, p.y - 1.9 * p.k], [33.7, [p.x + 1.68 * p.k, p.y - 2.52 * p.k], 14, 0.08], [34.8, [p.x + 1.7 * p.k, p.y - 2.46 * p.k], 6]) } },
      head: head(t, { yaw: (q) => track(q, 46, [35.0, 62, 9]), look: (q) => track(q, [0.8, -0.2], [33.65, [0.5, 0.8], 4], [34.3, [0.9, -0.2], 4]), roll: (q) => track(q, 0, [34.2, 5, 10]), expr: "cry", talk: (q) => x.talk("L08", q) }) }))] }); };
D[10] = (t, x) => t < 33.6 ? a10(t, x) : b10(t, x);

// ---------------------------------------------------------------- shot 11
D[11] = (t, x) => { const V = cam(punch("PAPA-FACE", 0.8, [540, 900], [540, 960]), t, x, { z: 1.05, at: [540, 800] }), u = (q) => track(q, 0.12, [36.75, 0.86, 13, 0.06], [37.75, 0.4, 12]);
  return SC.scene(V, t, { die: x.die, door: 0, wreath: false, cast: [ Pa(at("papa", 128, 292, 178), "between", { st: { u: u(t) }, head: head(t, { yaw: (q) => -40 + 62 * u(q - 0.06), expr: "doubt", look: (q) => track(q, [-0.8, 0.5], [36.62, [0.8, 0.5], 4], [37.65, [0, 0.2], 4]), talk: (q) => x.talk("L09", q) }) }) ] }); };

export const shots = [{ shot: 9, draw: D[9] }, { shot: 10, draw: D[10] }, { shot: 11, draw: D[11] }];
