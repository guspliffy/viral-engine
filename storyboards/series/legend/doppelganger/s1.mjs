// The Doppelgaenger, slice s1: shots 1, 2. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { DW, SC, lin, track, exprs, head, view, cam, breath, G, Ma, Pa, at, tab, punch } = SH;
const D = {};
// ---------------------------------------------------------------- shot 1
D[1] = (t, x) => {
  const m = x.cues.eyes_meet, cut = x.word("L01", "but") - 0.08;
  // "but she's already inside": from the snow, over her shoulder, through the whole window: it is a window, not a mirror (Jonny, 22 Dec 2026)
  if (t >= cut) return SC.scene(cam("WIN-WHOLE", t, x, { z: 1.07, at: [600, 1000], from: cut }), t, { die: x.die, frost: 0.24, shutter: 0.12, wreath: false, out: {}, cast: [
    G(at("dg", -60, 120, 8, -24), "back", { st: { lean: 0.6 * breath(t, 3), sway: 1.2 * breath(t, 3, 1) } }),
    Ma(at("mama", 84, 122, 186), "stand", { st: { sway: 0.4 * breath(t, 4) }, head: head(t, { expr: "loving", yaw: 16, look: [0.4, 0.5] }) }),
    G(at("klara", 20, 160, 186, 6), "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k }, head: head(t, { expr: (q) => exprs(q, "wonder", [cut + 0.7, "softSmile", 14]), yaw: 0, look: [-0.2, 0.1] }) }))] });
  const V = t < cut ? cam("PANE", t, x, { z: 1.03, at: [470, 1150], to: cut }) : cam(punch("PANE", 1.32, [470, 1130], [450, 1215]), t, x, { z: 1.05, at: [450, 1215], from: cut });      // "but I'm already inside": one cut closer (no hold over 2.5 s in the opening)
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: { clear: [[t < cut ? 860 : 700, 1600]] }, cast: SH.paneCast(t, x, {
    klara: { head: head(t, { expr: (q) => exprs(q, "calm", [m + 0.1, "wonder", 7]), look: (q) => track(q, [-0.1, 0.8], [m - 0.13, [-0.9, 0], 4]), pitch: (q) => track(q, 9, [m - 0.03, 0, 9, 0.06]) }), st: { lean: track(t, 1.5, [m + 0.05, -0.5, 14], [1.6, 1.2, 26]) } },
    dg: { head: head(t, { expr: (q) => exprs(q, "hope", [m + 0.2, "stunned", 8], [1.7, "wonder", 12]), look: (q) => track(q, [0.6, 0.35], [m, [0.9, 0], 4]) }), st: { lean: track(t, 0, [1.5, 1.4, 24]) } } }) });
};

// ---------------------------------------------------------------- shot 2
D[2] = (t, x) => {
  const w = x.word("L02", "mama."), pass = lin(t, w - 1.0, 60), c2 = x.word("L02", "chair,") - 0.2, V = t < c2 ? cam(punch(view("PANE-KLARA", { cy: 500 }), 1.6, [420, 1000], [520, 960]), t, x, { z: 1.04, at: [500, 900], to: c2 }) : cam(punch(view("PANE-KLARA", { cy: 500 }), 0.8, [500, 1000], [500, 1090]), t, x, { z: 1.05, at: [500, 900], from: c2 });      // "my chair": one cut wider, room for Mama
  return SC.scene(V, t, { die: x.die, frost: 0.6, wreath: { at: [88, 60, 80] }, pane: { frost: 0.6, corner: { reach: 0.2 } }, cast: [
    tab(Pa("papa1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.3 + 2) }, head: { expr: "calm" } })),
    G("klara1", "paneSit", (p) => ({ st: { lean: track(t, 0, [3.4, 2, 26], [w - 0.1, -1.5, 14]), near: { elbow: [p.x + 0.74 * p.k, p.y - 2.74 * p.k], to: "palmSide", u: lin(t, 6.5, 18), grip: track(t, [p.x + 0.1 * p.k, p.y - 2.45 * p.k], [6.45, [p.x - 0.42 * p.k, p.y - 3.0 * p.k], 22]) } },
      mid: ({ body }) => SH.nearTable(body, { k: p.k }),
      head: head(t, { yaw: (q) => track(q, -84, [3.35, -40, 14, 0.05]), expr: (q) => exprs(q, "wonder", [3.7, "softSmile", 16], [w, "happy", 12]), look: (q) => track(q, [-0.8, 0], [3.25, [-0.1, 0.05], 5], [w - 0.15, [0.6, -0.5], 5], [w + 0.4, [-0.1, 0], 5]), roll: (q) => track(q, 0, [w, -5, 12], [w + 0.5, -1, 12]) }) })),
    ...(t > w - 1.05 ? strokeMama(t, V, w) : []) ] });
};
// Mama passes behind the chair and strokes Klara's hair: her body behind Klara, her arm over the hair (a second actor)
const strokeMama = (t, V, w) => { const sp = at("mama", track(t, 150, [w - 1, 66, 32], [w + 0.35, 54, 20]), 108, 200), q = DW.place(V, "klara1"), P0 = DW.place(V, sp), g = track(t, [q.x + 1.5 * q.k, q.y - 4.6 * q.k], [w - 0.5, [q.x - 0.02 * q.k, q.y - 4.3 * q.k], 12], [w, [q.x + 0.2 * q.k, q.y - 3.9 * q.k], 16]);
  const o = { parts: true, st: { sway: 0.6 * Math.sin((t - w) * 4), lean: -3, point: g }, head: { expr: "loving", yaw: -28, pitch: 20 } };      // one drawing: body behind Klara, the hand of the SAME arm over her hair
  return [{ spot: sp, z: 110, draw: (p) => SC.mama(p, "skirt", o).under }, { spot: sp, z: 60, shadow: false, draw: (p) => SC.mama(p, "skirt", o).hands }]; };

export const shots = [{ shot: 1, draw: D[1] }, { shot: 2, draw: D[2] }];
