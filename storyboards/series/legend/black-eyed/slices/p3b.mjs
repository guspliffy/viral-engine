// Black-Eyed Children, slice p3b: shots 29-31 (74.70-83.50). In the closet June holds a small hand while Sam begs outside.
// Spec: SHOT-SPEC-P3.md shots 29-31. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

const V29a = { C: [782, 34, 120], yaw: 143, pitch: 1, F: 1000, cx: 540, cy: 960, cut: ["closet"] };
const V29b = { C: [778, 40, 100], yaw: 144, pitch: 20, F: 1700, cx: 540, cy: 960, cut: ["closet"] };
const V30 = { C: [717, 84, 109.4], yaw: 174.8, pitch: 2, F: 2700, cx: 540, cy: 960, cut: ["closetSlit"] };
const V31 = { C: [782, 34, 120], yaw: 140, pitch: 4, F: 1250, cx: 540, cy: 1090, cut: ["closet"] };
const GRIP = [722, 72, 56];
const hall = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, wind: 1, max: 0.2, room: true };
const door = { open: 100, chain: "off", bolt: 0, jam: 0 };

const AJ = new Map();
const actorJ = () => { if (!AJ.has("j")) AJ.set("j", actor(K.june("dark"), { dir: -1 })); return AJ.get("j"); };
const OPT = new Map();
const optOf = (key, make) => { if (!OPT.has(key)) OPT.set(key, make()); return OPT.get(key); };

// June + the shape beside her, drawn through K.closet (shots 29, 31)
function closetPair(v, t, x, jOpt, edit) {
  LB.mood("dark");
  const c = BW.camera(v), z = c.project(GRIP), grip = [z.x, z.y];
  const Aj = K.put(v, "june", [734, 84], 320, 0, -18), Ag = K.put(v, "girl", [728, 56], 335, 0, 165);
  const o = optOf(jOpt.key, () => ({ ...jOpt.o }));
  o.at = Aj; o.grip = grip; o.yaw = -18; o.dir = -1;
  const s = dw("closetPress", actorJ(), t - 74.0, o);
  if (edit) edit(s);
  const at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(K.june("dark"), s.pose, at);
  const sq = BE.closetStand(t - 74.0, { yaw: 165, dim: 1, hand: "L", grip, squeeze: [x.TIM.cues.squeeze[0] - 74.0] });
  sq.st.snow = 0; sq.st.frost = 0; sq.st.dimHand = 0.35;
  const G = BE.drawBek("girl", sq.st, { ...Ag });
  const hd = s.pts.head;
  x.face(hd[0], hd[1], Aj.k * 0.5);
  const set = K.set(v, t, { hall, door, out: { heap: 1 }, heads: [[hd[0] - Aj.k * 0.5, hd[1] - Aj.k * 0.5, hd[0] + Aj.k * 0.5, hd[1] + Aj.k * 0.5]] });
  const face = { x: hd[0], y: hd[1], rx: Aj.k * 0.42, ry: Aj.k * 0.5 };
  return K.closet(v, t, { set, hall, door, closet: { press: 1 }, la: 1,
    inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], stripes: { at: Aj, a: 0.5, faces: [face] }, pre: (G.back ?? "") + (G.body ?? ""), post: G.front ?? "" }] });
}

// ================================================================ SHOT 29
function draw29(t, x) {
  x.cap(420);
  const tT = 77.02, f = 14 / 30;
  const aF = lerp(1000, 1080, sm((t - x.t0) / (77.0 - x.t0)));
  const va = { ...V29a, F: aF }, vb = { ...V29b };
  const v = t < tT ? va : BW.lerpView({ ...V29a, F: 1080 }, vb, sm((t - tT) / f));
  return closetPair(v, t, x, { key: "29", o: {} });
}

// ================================================================ SHOT 30
function draw30(t, x) {
  x.cap(420);
  const u = (t - x.t0) / (x.t1 - x.t0), v = { ...V30, F: lerp(2700, 2900, u) };
  LB.mood("dark");
  const F = 1 / 30, t0 = x.t0, tStop = x.TIM.cues.shadow_stops[0];
  const w1 = x.word("L23", 1), w4 = x.word("L23", 4);
  // comes in 78.10 -> stop cue: x -200 -> 560, two small steps
  const a = sm((t - t0) / (tStop - t0)), walk = t < tStop ? 6 * Math.abs(Math.sin(Math.PI * 2 * a)) : 0;
  let xs = lerp(-200, 560, a);
  const turn = (t - w1) / (10 * F);
  if (t >= w1) xs = turn < 1 ? lerp(560, 620, sm(turn)) : lerp(620, 540, sm(turn - 1));
  let w = 330;
  if (t >= w4) w = lerp(330, 470, sm((t - w4) / (10 * F)));
  const set = K.set(v, t, { hall, door, out: { heap: 1 }, heads: [] });
  return K.closet(v, t, { set, hall, door, closet: { press: 0, shadow: { x: xs, w, top: undefined } }, la: 1, inside: [] });
}

// ================================================================ SHOT 31
function draw31(t, x) {
  x.cap(420);
  const bT = 81.15, u = (t - x.t0) / (x.t1 - x.t0);
  const v = { ...V31, F: lerp(1250, 1400, u), cx: lerp(540, 500, sm((t - bT) / (12 / 30))) };
  const wl = x.wordEnd("L24", 5);
  return closetPair(v, t, x, { key: "31", o: { bend: { t: bT - 74.0, deg: 14, f: 12 } } }, (s) => {
    const n = clamp(1 - Math.abs((t - (wl - 0.12)) / 0.14));
    if (s.pose.head) s.pose.head = { ...s.pose.head, nod: (s.pose.head.nod ?? 0) + 5 * sm(n) };
  });
}

export const shots = [{ shot: 29, draw: draw29 }, { shot: 30, draw: draw30 }, { shot: 31, draw: draw31 }];
