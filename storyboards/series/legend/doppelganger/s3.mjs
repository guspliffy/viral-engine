// The Doppelgaenger, slice s3: shots 5, 6. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import * as FR from "../../../../tools/svg2d/lib/legend-dg-frost.mjs";
const { DW, SC, lin, track, exprs, head, hits, breath, punch, cam, G, Ma, Pa, at, tab } = SH;
const D = {};
// ---------------------------------------------------------------- shot 5
D[5] = (t, x) => {
  const h = hits(t, x.cues.fist), s = x.cues.shutter, V = cam("KNOCK", t, x, { z: 1.04, at: [600, 800] }), P = DW.camera(V).project([-2, 152, 128]);
  return SC.scene(V, t, { die: x.die, frost: 0.34, shutter: track(t, 0.12, [s - 0.33, 0.6, 10], [s - 0.07, 0, 2], [s + 0.03, 0.22, 7], [s + 0.3, 0, 5], [s + 0.5, 0.1, 9]), out: {}, cast: [
    G(at("dg", -50, 178, -35), "knockBack", { st: { hit: h.hit, p: [P.x + 3 * h.shake, P.y], lean: 1.2 * h.hit, sway: 1.5 * breath(t, 3, 1) } }),
    tab(Ma("mama1", "pour", { st: { u: 0.5 + 0.5 * Math.sin((t - 16.6) * 1.6), milk: 0.62 }, head: { expr: "loving" } })), tab(Pa("papa1", "cutBread", { st: { u: t * 1.1 }, head: { expr: "calm" } })),
    G(at("klara", 34, 128, 190, -20), "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k }, head: head(t, { expr: (q) => exprs(q, "softSmile", [17.6, "puzzled", 10]), yaw: (q) => track(q, 0, [17.7, 14, 10]), roll: (q) => track(q, 0, [17.7, 8, 12]) }) }))] });
};

// ---------------------------------------------------------------- shot 6
const a6 = (t, x) => SC.scene(cam(punch("TABLE", 1.15, [540, 960], [560, 1000]), t, x, { z: 1.04, at: [520, 900], to: 21.4 }), t, { die: x.die, frost: 0.35, cast: [
    G(at("dg", -30, 136, 0, -14), "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k }, head: { expr: "hope" } })),
    Ma(at("mama", 66, 194, 200), "standBack", { st: { lean: track(t, 0, [20.3, 2, 12]), sway: 0.4 * breath(t, 4) } }),
    G("klara6", "back", (p) => ({ st: { lean: track(t, 0, [20.0, -3, 10, 0.1]), far: { grip: track(t, [p.x - 0.5 * p.k, p.y - 2 * p.k], [20.0, [p.x - 0.98 * p.k, p.y - 2.8 * p.k - 8 * Math.sin((t - 20.3) * 14) * (t > 20.3 && t < 20.8 ? 1 : 0)], 9]), to: "pinch", u: lin(t, 20.0, 8) } }, head: head(t, { yaw: (q) => track(q, 176, [20.75, 160, 9]), roll: (q) => track(q, 0, [20.6, 9, 12]) }) })) ] });
const b6 = (t, x) => { const V = cam("GLASS-IN", t, x, { z: 1.05, at: [500, 900], from: 21.4 }), kl = at("klara", 74, 186, 214), ma = at("mama", 92, 226, 40), pull = lin(t, 21.55, 26);
  const q = DW.place(V, kl), H = [q.x + 0.98 * q.k, q.y - (2.04 - 0.1 * Math.sin(Math.PI * pull)) * q.k];
  return SC.scene(V, t, { die: x.die, wreath: false, over: () => FR.frostCorners([[-30, -30], [1110, -30], [1110, 1950], [-30, 1950]], 1, { reach: 0.3 }), cast: [
    Ma(ma, "tugged", (p) => ({ st: { u: lin(t, 21.6, 27), point: H, near: { hide: true }, far: { hide: true } }, head: { ...(t > 22.95 ? { yaw: track(t, -132, [22.95, -34, 6, 0.05]), pitch: 6 } : {}), expr: exprs(t, "loving", [22.9, "peer", 12]), look: track(t, [0, 0], [23.3, [0.3, 0], 5]) } })),
    G(kl, "tug", { flip: true, st: { pull, near: { pose: "fist", side: 1, grip: H, elbow: [q.x + 0.57 * q.k, q.y - 2.76 * q.k] }, far: { elbow: track(t, [q.x - 0.6 * q.k, q.y - 2.6 * q.k], [21.45, [q.x - 0.68 * q.k, q.y - 2.86 * q.k], 14, 0.06]), grip: track(t, [q.x - 0.8 * q.k, q.y - 1.9 * q.k], [21.45, [q.x - 1.6 * q.k, q.y - 3.28 * q.k], 14, 0.08]) } }, head: head(t, { yaw: (z) => track(z, 30, [21.5, -14, 9, 0.05]), look: (z) => track(z, [0.8, -0.5], [21.4, [-0.1, 0.1], 4], [22.7, [0.8, -0.6], 4], [23.2, [-0.1, 0.1], 4]), expr: (z) => exprs(z, "puzzled", [22.6, "fear", 14]), talk: (z) => x.talk("L05", z) }) }, { z: 60 })] }); };
D[6] = (t, x) => t < 21.4 ? a6(t, x) : b6(t, x);

export const shots = [{ shot: 5, draw: D[5] }, { shot: 6, draw: D[6] }];
