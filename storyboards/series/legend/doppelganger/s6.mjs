// The Doppelgaenger, slice s6: shots 12, 13. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { DW, SC, MI, lin, seg, track, exprs, head, breath, punch, cam, G, Ma, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 12
const a12 = (t, x) => SC.scene(cam(punch("MAMA-LEAN", 1.2, [540, 760], [540, 860]), t, x, { z: 1.03, to: 41.2 }), t, { die: x.die, wreath: false, cast: [
    Ma("mama12", "leanIn", { st: { u: 0.6 * lin(t, 38.4, 28) }, head: head(t, { expr: "testing", look: (q) => track(q, [-0.55, 0.1], [39.75, [0.55, 0.1], 5], [40.6, [0, 0.1], 5]), yaw: (q) => track(q, -6, [39.85, 7, 10], [40.7, 0, 10]), talk: (q) => x.talk("L10", q) }) })] });
const b12 = (t, x) => { const V = cam("TWINS", t, x, { z: 1.03, from: 41.2 });
  return SC.scene(V, t, { die: x.die, door: 90, wreath: false, cast: SH.twins(V, t, x, { both: { st: { breath: 1, lean: 0.4 * breath(t, 3.4) }, head: head(t, { yaw: 0, expr: (q) => exprs(q, "wonder", [41.3, "puzzled", 6], [42.45, "cry", 10]), look: (q) => track(q, [0, -0.3], [42.35, [0, 0.9], 5]), pitch: (q) => track(q, -2, [42.45, 12, 10]), talk: (q) => x.talk("L11", q) }) } }) }); };
D[12] = (t, x) => t < 41.2 ? a12(t, x) : b12(t, x);

// ---------------------------------------------------------------- shot 13
const a13 = (t, x) => SC.scene(cam(punch("PAPA-FACE", 1.15, [540, 900], [540, 920]), t, x, { z: 1.02, to: 44.2 }), t, { die: x.die, door: 0, wreath: false, cast: [ Pa(at("papa", 128, 292, 178), "between", { st: { u: 0.5, sh: 0.2 * seg(t, 43.5, 6) }, head: head(t, { yaw: (q) => track(q, 4, [43.95, -70, 7]), expr: (q) => exprs(q, "doubt", [43.45, "idea", 5]), look: (q) => track(q, [0, 0.2], [43.8, [-0.9, -0.2], 3]), talk: (q) => x.talk("L12", q) }) }) ] });
const b13 = (t, x) => { const V = cam("WALL-OFF", t, x, { z: 1.03, from: 44.2, to: 45.2 }), o = x.cues.mirror_off, m0 = MI.mirrorSpin(0.14 * lin(t, o, 6)).m, off = lin(t, o + 0.02, 13), jk = Math.exp(-Math.max(0, t - o) * 7) * Math.sin(Math.max(0, t - o) * 34), m = { ...m0, tilt: (m0.tilt || 0) + 7 * off, at: [m0.at[0] + 9 * off + 2 * jk, m0.at[1] + 16 * off, m0.at[2] + 26 + 7 * lin(t, o, 5) - 5 * off] }, cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h);
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: { m, at: "wall" }, cast: [ Pa(at("papa", 172, 76, -90), "tear", { st: { u: Math.min(0.44, lin(t, o - 0.45, 45)), corners0: cor }, head: { talk: x.talk("L12", t), expr: "urgent" } }) ] }); };
const c13 = (t, x) => { const V = cam("SKIRT", t, x, { z: 1.04, at: [500, 900], from: 45.2 }), kl = at("klara", 60, 388, -30), ma = at("mama", 48, 360, -20), q = DW.place(V, kl), b = 1 - seg(t, 45.25, 8);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [
    Ma(ma, "skirt", { st: { point: [q.x + 0.1 * q.k, q.y - 4.35 * q.k], sway: 0.5 * breath(t) }, head: head(t, { expr: "guard", look: (z) => track(z, [-0.6, 0.6], [46.1, [0.7, -0.2], 4]) }) }),
    G(kl, "hideIn", { st: { x: q.x + (0.22 - 0.35 * b) * q.k, lean: 3 * (1 - b) }, head: { expr: "hide", yaw: 162, pitch: 12, roll: -8 } }, { z: 60 })] }); };
D[13] = (t, x) => t < 44.2 ? a13(t, x) : t < 45.2 ? b13(t, x) : c13(t, x);

export const shots = [{ shot: 12, draw: D[12] }, { shot: 13, draw: D[13] }];
