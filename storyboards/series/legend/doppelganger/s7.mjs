// The Doppelgaenger, slice s7: shots 14, 15, 16. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import * as OS from "../../../../tools/svg2d/lib/legend-dg-outside.mjs";
const { DW, SC, MI, lin, track, exprs, head, breath, punch, cam, G, Ma, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 14
D[14] = (t, x) => { const V = cam("DOOR-FACE", t, x, { z: 1.05, at: [540, 860] }), w = lin(t, 47.0, 36);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, over: "", cast: [ G("dg16", "stand", { st: { turn: 0.25, wipe: w, lean: 0.5 * breath(t), sh: track(t, 0.5, [48.2, 0, 14]) }, head: head(t, { yaw: (q) => track(q, 8, [48.35, -3, 12]), pitch: (q) => track(q, 12, [48.25, -6, 14, 0.08]), expr: (q) => exprs(q, "wipe", [48.2, "hope", 12]), look: (q) => track(q, [0, 0.7], [48.1, [-0.3, -0.2], 5], [48.9, [0.1, -0.1], 5]) }) })] }); };

// ---------------------------------------------------------------- shot 15
D[15] = (t, x) => { const V = cam("MIRROR", t, x, { z: 1.05, at: [520, 900], from: 50.0 }), rise = 1 - SH.seg(t, x.t0, 15), s0 = MI.mirrorSpin(1), s = { ...s0, glare: 0.3 + 0.6 * rise, m: { ...s0.m, at: [s0.m.at[0], s0.m.at[1], s0.m.at[2] - 26 * rise], tilt: (s0.m.tilt || 0) + 5 * rise } }, cor = DW.mirrorPoly(V, s.m, DW.MIRROR.w, DW.MIRROR.h), L = SH.lens(V, "MIRROR");
  return SC.scene(V, t, { die: x.die, door: 80, snowIn: 0.2, wreath: false, mirror: { m: s.m, ...MI.GLASS15, zoom: 0.5, pan: [-8, 110], glare: s.glare, dz: -30 }, cast: [
    ...SH.familyPair(t, { pin: { klara: L(850, 2380, 290), mama: L(1070, 2400, 268) } }),
    { spot: "dg15", z: 95, draw: (p) => SC.girl({ ...p, ...L(150, 2440, 315) }, "back", { double: 1, st: { lean: track(t, 0, [50.3, 1.5, 20], [52.2, -1, 10]) } }) },
    Pa("papa15", "holdMirror", { st: { corners: cor }, head: head(t, { expr: (q) => exprs(q, "urgent", [50.6, "shock", 14]), look: (q) => track(q, [0.3, 0.6], [50.7, [-0.8, 0.3], 5], [51.7, [0.6, 0.5], 5]), pitch: 6 }) }, { mirror: false })] }); };

// ---------------------------------------------------------------- shot 16
const a16 = (t, x) => { const V = cam(punch("DOOR-FACE", 1.15, [540, 780], [600, 900]), t, x, { z: 1.05, at: [600, 900], to: 54.95 }), sl = [205, 1130];
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [
    G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, lean: 0.3 * breath(t) }, head: head(t, { yaw: 0, expr: "stunned", look: (q) => track(q, [-0.1, 0.1], [53.75, [-0.7, 0.5], 5], [54.2, [0.2, 0.75], 6], [54.5, [0, 0.1], 5]) }) })),
    Ma(at("mama", 52, 377, 200), "standBack", (p) => ({ st: { sway: 0.3 * breath(t) } }))],
    over: OS.flake([[420, 330], [330, 620], [240, 900], sl], lin(t, 53.1, 34), { r: 13, settle: true, seed: 2 }) + OS.flake([[800, 260], [760, 760], [790, 1300], [770, 2000]], lin(t, 53.75, 50), { r: 13, seed: 5 }) }); };
const b16 = (t, x) => SC.scene(cam(punch("CANDLES", 1.25, [700, 950], [560, 1000]), t, x, { z: 1.05, at: [560, 1000], from: 54.95 }), t, { die: x.die, door: 98, snowIn: 0.3, room: { chair: false }, wreath: { lean: -1 }, cast: SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: head(t, { expr: "stunned", yaw: (q) => track(q, -80, [55.3, -40, 12]) }) } }) });
D[16] = (t, x) => t < 54.95 ? a16(t, x) : b16(t, x);

export const shots = [{ shot: 14, draw: D[14] }, { shot: 15, draw: D[15] }, { shot: 16, draw: D[16] }];
