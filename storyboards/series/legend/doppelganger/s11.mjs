// The Doppelgaenger, slice s11: shots 25, 26. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { DW, SC, lin, seg, track, exprs, head, punch, cam, G, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 25
const a25 = (t, x) => { const m = x.cues.match, V = cam("PAPA-FACE", t, x, { z: 1.02, to: 84.45 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, room: { lamp: [112, 306, 105] }, cast: [ Pa(at("papa", 126, 300, 178), "light", { st: { u: 0, flame: lin(t, m, 6) }, head: head(t, { expr: (q) => exprs(q, "shock", [84.2, "urgent", 8]), look: (q) => track(q, [-0.2, 0.8], [84.12, [0.1, -0.1], 4]), yaw: (q) => track(q, -20, [84.2, 2, 7]), pitch: (q) => track(q, 16, [84.2, 2, 8]) }) }) ] }); };
const b25 = (t, x) => { const d = x.cues.door_slams, sh = t > d ? 9 * Math.exp(-(t - d) * 9) * Math.sin((t - d) * 70) : 0, V0 = cam("MATCH-DOOR", t, x, { z: 1.03, from: 84.45, to: 85.15 });
  return SC.scene({ ...V0, cy: V0.cy + sh }, t, { die: x.die, door: 84 * (1 - lin(t, d - 5 / 30, 5) ** 2), snowIn: 0.8, gust: { u: 1 - seg(t, d, 14) }, wreath: false, room: { lamp: [150, 330, 110] }, cast: [ghost(t, d + 0.12)] }); };
// the draught settles and a shape stands inside the shut door, before the match shows who it is
const ghost = (t, a) => ({ spot: at("dg", 62, 336, 0, 0), shadow: false, draw: (p) => { const u = lin(t, a, 10); return u <= 0 ? "" : `<g opacity="${(0.92 * u).toFixed(2)}" style="filter:brightness(.3)">${SC.girl(p, "stand", { double: 1, st: { turn: 0 }, head: { yaw: 0, expr: "calm", look: [0, 0], blink: 0 } })}</g>`; } });
const c25 = (t, x) => { const V = cam("ONE-GIRL", t, x, { z: 1.05, at: [540, 800], from: 85.15 });
  return SC.scene(V, t, { die: x.die, door: 0, snowIn: 0.5, wreath: false, room: { lamp: [96, 372, 110] }, cast: [ G(at("dg", 62, 336, 0, 0), "stand", { st: { turn: 0 }, head: { yaw: 0, expr: "calm", look: [0, 0] } })],
    over: () => SH.matchArm([850 + 30 * (1 - seg(t, 85.15, 14)), 1130], { t, u: 0.2 + 0.5 * lin(t, 85.15, 48) }) }); };
D[25] = (t, x) => t < 84.45 ? a25(t, x) : t < 85.15 ? b25(t, x) : c25(t, x);

// ---------------------------------------------------------------- shot 26
D[26] = (t, x) => { const V = cam(punch("MIRROR-BACK", 1.42, [580, 700], [540, 850]), t, x, { z: 1.05, at: [540, 800] }), m = DW.MIRROR_AT[26], cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h), q = DW.place(V, "dg26");
  return SC.scene(V, t, { die: x.die, wreath: false, snow: false, room: { lamp: [226, 150, 120] }, mirror: { m }, cast: [
    G("dg26", "stand", { st: { turn: 0 }, head: head(t, { yaw: 4, pitch: (z) => track(z, 16, [88.9, 4, 14]), look: (z) => track(z, [0, 0.5], [88.95, [0.1, 0.05], 5]), expr: (z) => exprs(z, "calm", [87.5, "softSmile", 24]) }) }),
    Pa("papa26", "lookIn", { st: { point: [q.x + 0.38 * q.k, q.y - 3.3 * q.k], laugh: lin(t, 88.25, 20) }, head: head(t, { expr: (z) => exprs(z, "doubt", [87.2, "shock", 6], [88.2, "reliefCry", 12]), talk: (z) => x.talk("L24", z), look: (z) => track(z, [0, 0.6], [88.3, [0.5, 0.7], 5]) }) })] }); };

export const shots = [{ shot: 25, draw: D[25] }, { shot: 26, draw: D[26] }];
