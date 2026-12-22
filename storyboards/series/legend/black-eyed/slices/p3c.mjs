// Black-Eyed Children, slice p3c: shots 32-34 (83.50-92.10). The slats shake, Sam's fingers come through, a white hand takes them away, June breathes out ONE cloud.
// Spec: SHOT-SPEC-P3.md shots 32-34. Every pose, camera and time is the spec's or timing.json's; nothing here is chosen by the builder.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BC, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => sm((t - a) / (b - a));

// ---- cameras (spec; the staging framings agree)
const V32a = { C: [778, 40, 122], yaw: 134, pitch: 1, F: 1400, cx: 540, cy: 1120, cut: ["closet"] };
const V33a = { C: [778, 40, 122], yaw: 146, pitch: 1, F: 2000, cx: 540, cy: 1120, cut: ["closet"] };
const V34a = { C: [778, 40, 124], yaw: 133, pitch: 0, F: 1300, cx: 540, cy: 1080, cut: ["closet"] };

const GRIP = [722, 72, 56];                                   // plan point where the two hands meet
const dk = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, max: 0.2, room: true };
const JA = new Map();
const actorJ = () => { if (!JA.has("j")) JA.set("j", actor(K.june("dark"), { dir: -1 })); return JA.get("j"); };
const OPTS = new Map();                                        // dw caches on the options object: one object per shot
const optsOf = (key, mk) => { if (!OPTS.has(key)) OPTS.set(key, mk()); return OPTS.get(key); };

// June (move clock mv = t - 74.0 as in 29-31) + the dim shape beside her + her stripes
function people(v, t, x, key, jo, tweak = null) {
  const c = BW.camera(v), g = c.project(GRIP), grip = [g.x, g.y];
  const A = K.put(v, "june", [734, 84], 320, 0), J = actorJ();
  const o = optsOf(key, () => ({ at: A, grip, yaw: A.yaw, ...jo(grip) }));
  o.at = A; o.grip = grip;
  const s = dw("closetPress", J, t - 74.0, o);
  if (tweak) s.pose = { ...s.pose, expr: { ...s.pose.expr, ...tweak(s) } };
  const at = { x: A.x + s.x * A.k, y: A.y, k: A.k, yaw: s.yaw, on: "floor" };
  if (process.env.P3C_DBG) console.error("dbg", t.toFixed(2), "yaw", s.yaw, "A", Math.round(A.x), Math.round(A.y), "head", s.pts.head.map(Math.round), "mouth", s.pts.mouth.map(Math.round), "F", v.F, v.cx);
  const hd = s.pts.head, face = { x: hd[0], y: hd[1], rx: 0.43 * A.k, ry: 0.48 * A.k };
  const svg = drawLayered(K.june("dark"), s.pose, at);
  // the shape: dim, still, no stripes
  const Ag = K.put(v, "girl", [728, 56], 335, 0, 165);
  const st = BE.closetStand(9, { yaw: 165, dim: 1, hand: "L", grip }); st.st.snow = 0; st.st.frost = 0;
  const shape = BE.drawBek("girl", st.st, { ...Ag }).svg;
  return { s, A, at, hd, face, svg, shape, Ag, mouth: s.pts.mouth };
}

// the closet's moon stripes as polygons (the same bands as the set: pitch = the closet's own, tilt 12, centre x 540)
function stripePolys(v, t, closetAt) {
  const P = closetAt.pitchPx, ph = v.cy - P * 2.4 + P * 0.035 * Math.sin(t * 0.8), tan = Math.tan(12 * Math.PI / 180), hw = P * 0.18, bend = 0.03, out = [];
  const yl = (i, X) => ph + i * P - (X - 540) * tan + bend * (X - 540) ** 2 / P;
  for (let i = -14; i <= 14; i++) {
    const xs = []; for (let X = -60; X <= 1140; X += 100) xs.push(X);
    const top = xs.map((X) => [X, yl(i, X) - hw]), bot = xs.map((X) => [X, yl(i, X) + hw]).reverse();
    out.push(top.concat(bot));
  }
  return out;
}

const pulse = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
const jerk = (t, cues) => { let a = 0; for (const c of cues) { const u = t - c; if (u >= 0 && u < 0.16) a = Math.max(a, 3 * (1 - u / 0.16)); } return a; };

// ================================================================ SHOT 32
function draw32(t, x) {
  x.cap(420);
  const cue = x.TIM.cues, u = t - x.t0, v = { ...BW.lerpView(V32a, { ...V32a, F: 1620 }, sm(u / (x.t1 - x.t0))) };
  v.cx = 540 - 70 * ramp(t, cue.fingers_in[0], x.t1);
  LB.mood("dark");
  const turn = 84.4 - 74.0;
  const P = people(v, t, x, "32", () => ({ bend: { t: turn, deg: 14, f: 12 } }));
  const sh = cue.slats_shake, shake = Math.max(0.25, ...sh.map((c) => (t >= c && t < c + 8 / 30 ? 1 : 0)));
  const j = jerk(t, sh);
  const jt = j ? `<g transform="translate(${(j * 0.8).toFixed(2)},${(-j * 0.5).toFixed(2)})">${P.svg}</g>` : P.svg;
  // a tear from the shut eye from 85.4
  const tear = ramp(t, 85.4, 86.4), eye = [P.hd[0] + 0.1 * P.A.k, P.hd[1] + 0.0 * P.A.k];
  const tearSvg = t > 85.4 ? `<ellipse cx="${(eye[0]).toFixed(1)}" cy="${(eye[1] + 0.35 * P.A.k * tear).toFixed(1)}" rx="${(0.035 * P.A.k).toFixed(1)}" ry="${(0.06 * P.A.k).toFixed(1)}" fill="#dfeaf5" opacity=".85"/>` : "";
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const push = ramp(t, cue.fingers_in[0], cue.fingers_in[0] + 0.2) * 0.6 + 0.4 * ramp(t, 85.1, 85.3);
  const feel = push < 1 && t > cue.fingers_in[0] + 0.2 ? 2 * Math.sin(Math.PI * 2 * 3 * t) * (1 - ramp(t, 85.1, 85.3)) : 0;
  const fp = { push, face: P.face, shake, off: (800 + feel - P.face.x) / P.face.rx };
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1, shake }, fingers: fp,
    inside: [{ svg: jt + tearSvg, foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false } });
}

// ================================================================ SHOT 33
function draw33(t, x) {
  x.cap("none");
  const cue = x.TIM.cues, u = t - x.t0, v = BW.lerpView(V33a, { ...V33a, F: 2160 }, sm(u / (x.t1 - x.t0)));
  LB.mood("dark");
  const P = people(v, t, x, "33", () => ({ bend: { t: 84.4 - 74.0, deg: 14, f: 12 } }));
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const wh = cue.white_hand[0], cover = ramp(t, wh - 0.15, wh), pull = ramp(t, 87.05, 87.6);
  const sa = cue.steps_away[0], moon = 0.5 - 0.3 * pulse(t, sa + 0.2, 0.12) - 0.3 * pulse(t, sa + 0.5, 0.12);
  const fp = { push: 1, cover, pull, face: P.face, off: (600 - P.face.x) / P.face.rx };
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1, moon }, fingers: fp,
    inside: [{ svg: P.svg, foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false } });
}

// ================================================================ SHOT 34
function draw34(t, x) {
  x.cap(300);
  const cue = x.TIM.cues, u = t - x.t0, v = { ...BW.lerpView(V34a, { ...V34a, F: 1230 }, sm(u / (x.t1 - x.t0))) };
  v.cx = 540 - 70 * sm(u / (x.t1 - x.t0));
  LB.mood("dark");
  const P = people(v, t, x, "34", () => ({ ease: 88.55 - 74.0 }), () => ({ talk: x.talk("L26", t), tearful: 1 }));
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const lines = x.talk("L26", t);
  const C0 = BC.closet(v, t, { press: 1 });
  const polys = stripePolys(v, t, C0.at);
  const cloud0 = BP.breathBig(P.mouth, 585, t, { t0: cue.breath_one[0], dur: 5.5, strength: 1, owner: "june" });
  const cloud = cloud0 ? `<g transform="rotate(75 ${P.mouth[0].toFixed(1)} ${P.mouth[1].toFixed(1)})">${cloud0}</g>` : "";   // leans to the right, past the eye line, into the free dark
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1 },
    inside: [{ svg: P.svg, foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false }, breath: cloud });
}

export const shots = [{ shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }];
