// The Doppelgaenger, slice s4: shots 7, 8. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { SC, lin, seg, track, exprs, head, breath, view, punch, cam, G, Ma, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 7
D[7] = (t, x) => { const m = x.cues.mama_at_glass, V = cam("GLASS-NEAR", t, x, { z: 1.05, at: [540, 800] });
  return SC.scene(V, t, { die: x.die, frost: 0.45, wreath: false, cast: [ Ma(at("mama", track(t, 56, [24.0, 26, 12, 0.05]), 122, 180), "glassFront", { st: { u: lin(t, 25.15, 24), lean: breath(t) * 0.5 },
    head: head(t, { expr: (q) => exprs(q, "loving", [m, "peer", 8], [m + 0.45, "dread", 16]), look: (q) => track(q, [-0.5, 0.2], [m, [0.3, 0.1], 5], [m + 0.35, [0, 0.12], 5], [25.35, [0.7, 0.4], 5]), roll: (q) => track(q, -4, [m + 0.3, 2, 14]) }) })] }); };

// ---------------------------------------------------------------- shot 8
const a8 = (t, x) => { const o = x.cues.door_opens, u = clamp((t - 26.1) / 1.9), y = 205 + 105 * u, V0 = view("RUN-NEAR", { C: [-330, track(t, 235, [26.1, 318, 54]), 92] });
  return SC.scene(V0, t, { die: x.die, frost: 0.7, shutter: 0.1, door: 84 * SH.seg(t, o, 13), doorSnow: 0.5, cast: [
    G(at("dg", -92, y, 78, -20), "run", { st: { phase: (t - 26.1) / 0.4, near: {}, }, head: head(t, { expr: (q) => exprs(q, "cry", [26.3, "hope", 8]), look: [0.8, -0.2], talk: (q) => x.talk("L06", q) }) }),
    Ma(at("mama", 40, 352, 180), "stand", { st: { }, head: { expr: "guard" } })] }); };
const clamp = (v) => Math.max(0, Math.min(1, v));
const seg8 = (t) => SH.seg(t, 27.8, 14);
const b8 = (t, x) => { const u = clamp((t - 27.75) / 1.25), e = 1 - (1 - u) ** 2, bob = Math.abs(Math.sin((t - 27.75) * Math.PI / 0.4)) * (1 - e);
  return SC.scene(cam(punch("DOOR-FACE", 0.8, [540, 960], [540, 960]), t, x, { z: 1.03, from: 27.75 }), t, { die: x.die, door: 90, frost: 0.5, cast: [
    G(at("dg", -120 + 86 * e, 346, 0, -8), "stand", (p) => ({ st: { turn: 0, y: p.y - 0.08 * p.k * bob, lean: 2 * Math.sin((t - 27.75) * Math.PI / 0.4) * (1 - e), near: { at: [p.x - 0.12 * p.k, p.y - (2.55 + 0.25 * seg8(t)) * p.k], pose: "relax", ang: -20 }, far: { at: [p.x + 0.7 * p.k, p.y - 2.05 * p.k], pose: "relax", ang: 60 } }, head: head(t, { yaw: 0, expr: (q) => exprs(q, "hope", [28.75, "cry", 9]), look: [0, -0.35], talk: (q) => x.talk("L06", q) }) }))] }); };
D[8] = (t, x) => t < 27.75 ? a8(t, x) : b8(t, x);

export const shots = [{ shot: 7, draw: D[7] }, { shot: 8, draw: D[8] }];
