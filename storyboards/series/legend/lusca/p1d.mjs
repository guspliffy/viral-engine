// The Lusca, slice p1d: shots 9 (hungry, rim), 11 (the third breath), 12 (why aren't we moving). Boat scene composer only; moves from boat-moves.mjs; people through live() except rowSeat.
import { fish as fishOf, drawFish } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { rowSeat, stiffSit, fists } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";

const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 });
let CUR = null;   // the ctx of the frame being drawn
const cc = () => CUR, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const head = (st, h) => { st.pose.head = { ...st.pose.head, ...h }; return st; };
const ramp = (t, a, b) => sm((t - a) / (b - a));

// the boy on the stern thwart facing us (yaw 30 / 25): the face px of the spec, eyes first, the head 6 f after them.
// o: { yaw, k, face, look (t) -> -1..1, hy (t) head yaw deg, nod (t) deg, talk id, state }
const boyFront = (o) => (u) => {
  const c = cc(), t = c.t, s = c.seatAt(P.boy, [-110, 0, 24], { face: o.face, yaw: o.yaw, k: o.k });
  const st = stiffSit(Ab, u, { k: s.k, yaw: o.yaw, seat: s.seat, floor: s.floor, shake: 0, hands: "lap", expr: o.state ?? "calm", look: (tt) => o.look(c.x.t0 + tt), blinks: [0.9, 2.6] });
  if (o.lean) st.pose.pitch = (st.pose.pitch ?? 0) + o.lean(t);
  head(st, { yaw: (st.pose.head?.yaw ?? 0) + (o.hy ? o.hy(t) : 0), nod: (st.pose.head?.nod ?? 0) + (o.nod ? o.nod(t) : 0) });
  if (o.talk) expr(st, { state: o.state ?? "talk", talk: c.x.talk(o.talk, t) });
  return { ...st, seat: "stern" };
};
// the boy from behind on the stern thwart (9B, 11B)
// o.dx, o.dy: the seat moved on the screen (px), floor with it
const boyBack = (o = {}) => (u) => {
  const c = cc(), t = c.t, s = c.seat("stern", P.boy), dx = o.dx ?? 0, dy = o.dy ?? 0;
  const st = stiffSit(Ab, u, { k: s.k, yaw: 180, seat: [s.seat[0] + dx, s.seat[1] + dy], floor: s.floor + dy, shake: 0, hands: "lap", expr: "calm", look: 0 });
  if (o.sink) head(st, { nod: (st.pose.head?.nod ?? 0) + 6 * ramp(t, 25.9, 26.2) });   // 11B: his head sinks 0.1 hh at 25.9
  return { ...st, seat: "stern" };
};
// Papa rowing on the middle thwart facing the stern: yaw(t), effort, id of the line he says
const papaRow = (o) => (u) => {
  const c = cc(), t = c.t, s = c.seat("mid", P.papa), yaw = o.yaw(t);
  const st = rowSeat(Ap, u, { k: s.k, yaw, seat: s.seat, floor: s.floor, T: 40 / 30, effort: o.effort, row: [13.1 - c.x.t0, Infinity], grips: c.grips(yaw), expr: o.expr ?? "stern", look: o.look });
  if (o.easeR) {   // the right wrist eased over 5 f (26.1-26.27): it moves toward its elbow by up to 10 % of the forearm, so its speed stays under the 60 px / (1/12 s) limit
    const w = 0.10 * ramp(t, o.easeR[0], o.easeR[1]), h = st.pose.hands?.R;
    if (w > 0 && h?.elbow) { h.at = h.at.map((v, i) => v + (h.elbow[i] - v) * w); st.after = fists(Ap.person, st); }
  }
  if (o.head) head(st, o.head(t));
  if (o.talk) expr(st, { state: "talk", talk: c.x.talk(o.talk, t) });
  return { ...st, seat: "mid" };
};

// ------------------------------------------------------------------------------------------------ shot 9
// 9A: eyes to the fish 16.6, to Papa 17.2 (right, over the camera), the head 6 f later
const look9 = (t) => 0.5 * ramp(t, 16.45, 16.78) + 0.9 * ramp(t, 17.2, 17.53) - 0.5 * ramp(t, 16.0, 16.2) * (t < 16.4 ? 1 : 0);
const boy9A = live(P.boy, boyFront({ yaw: 30, k: 188, face: [533, 717], look: look9, nod: (t) => 12 * ramp(t, 16.4, 16.7) * (1 - ramp(t, 17.1, 17.4)) - 3 * ramp(t, 17.4, 17.7), hy: (t) => -8 * ramp(t, 17.4, 17.7) }), { seed: 7, amount: 0.15, idle: 0 });
// four thin fish on the floor slide with the stroke: 60 px toward us and back (7 cm at k 209)
// 9A: the camera a little wider (F x 0.9, the boy's k x 0.9) and the four fish at 1.8x, drawn here with the lib's drawFish through a Q that scales each fish about its own centre
const wide9 = (x) => ({ ...x, view: { ...x.view, o: { ...x.view.o, F: x.view.o.F * 0.9 } } });
const bigFish = (Q, list, t) => fishOf(list, [Q.pose.pitch ?? 0, Q.pose.roll ?? 0], t).sort((a, b) => a.X - b.X).map((q) => drawFish({ ...Q, P: (p) => Q.P([q.X + 1.8 * (p[0] - q.X), q.Y + 1.8 * (p[1] - q.Y), p[2]]) }, [q])).join("");
const fish9 = (c) => { const sl = 7 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (c.x.row ?? 0))); return [[-96 + sl, -10, 12], [-84 + sl * 0.9, 6, -25], [-100 + sl * 1.05, 14, 40], [-88 + sl * 0.95, -2, 170]]; };
const papa9B = papaRow({ yaw: (t) => 25, effort: 1, look: () => 0.2 }), boy9B = boyBack({ dx: -25, dy: 50 });
const shot9 = (x, t) => {
  if (x.fr === "B") return scene(x, t, { boy: (c) => { CUR = c; return boy9B(t - x.t0); }, papa: (c) => { CUR = c; return papa9B(t - x.t0); } });
  const o = { boat: { fishList: null }, bucket: { at: [-125, -20], tip: 90, slide: 0, fish: 0 }, rope: { mode: "slack", to: [1300, 1900] }, papa: null };
  const xw = wide9(x), list = fish9({ x });
  return scene(xw, t, { boat: { fishList: [] }, lusca: (c) => ({ mid: bigFish(c.b.Q, list, t) }), rope: o.rope, papa: null, boy: (c) => { CUR = c; return boy9A(t - x.t0); } });
};

// ------------------------------------------------------------------------------------------------ shot 11
// 11A: "And the third?" asked small, eyes up to Papa (over the camera right), chin down after 24.05
const boy11A = live(P.boy, boyFront({ yaw: 25, k: 247, face: [539, 871], look: (t) => 0.9, lean: (t) => 9 * ramp(t, cc().x.LINE.L07.at - 0.05, cc().x.LINE.L07.at + 0.3), talk: "L07", state: "wonder", nod: (t) => 7 * ramp(t, 24.05, 24.2), hy: (t) => 4 * ramp(t, 23.0, 23.2) }), { seed: 7, amount: 0.15, idle: 0 });
// 11B: Papa turns his face away at 24.30 (yaw 25 -> 48), eyes on the oar blade, says L08, jaw shut at 26.13
const papa11B = papaRow({ yaw: (t) => 25 + 23 * ramp(t, 24.3, 24.55), effort: 0.5, look: () => -0.6, easeR: [26.1, 26.27], talk: "L08", head: (t) => ({ nod: 8 * ramp(t, 24.3, 24.55) }) }), boy11B = boyBack({ sink: true, dx: -70, dy: 40 });
const shot11 = (x, t) => {
  if (x.fr === "B") return scene(x, t, { rope: { mode: "slack", to: [240, 2100] }, boy: null, papa: (c) => { CUR = c; return papa11B(t - x.t0); } });   // Papa alone: the boy's back was either behind his fist or without a head at the picture's edge
  return scene(x, t, { rope: { mode: "slack", to: [1300, 1900] }, papa: null, boy: (c) => { CUR = c; return boy11A(t - x.t0); } });
};

// ------------------------------------------------------------------------------------------------ shot 12
// 12A: Papa cut at the right, a full hard stroke, one look 0.7 s ahead. 12B: the boy, eyes up at the edge, down at the water 27.55, "Papa, why aren't we moving?"
const papa12A = papaRow({ yaw: () => 20, effort: 1, look: (t) => 0 });
const boy12B = live(P.boy, boyFront({ yaw: 25, k: 360, face: [539, 860], look: (t) => 0.9 - 1.3 * ramp(t, 27.55, 27.85), talk: "L09", state: "fear", nod: (t) => 8 * ramp(t, 27.5, 27.8), hy: (t) => 4 }), { seed: 7, amount: 0.15, idle: 0 });
const shot12 = (x, t) => {
  if (x.fr === "B") return scene(x, t, { rope: { mode: "slack", to: [1300, 1900] }, papa: null, boy: (c) => { CUR = c; return boy12B(t - x.t0); } });
  return scene(x, t, { rope: { mode: "slack", to: [900, 2100] }, boy: null, papa: (c) => { CUR = c; return papa12A(t - x.t0); } });
};

export const shots = [{ shot: 9, draw: (t, x) => shot9(x, t) }, { shot: 11, draw: (t, x) => shot11(x, t) }, { shot: 12, draw: (t, x) => shot12(x, t) }];
