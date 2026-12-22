// Black-Eyed Children, slice p3c: shots 32-34 (83.50-92.10). The slats shake, Sam's fingers come through, a white hand takes them away, June breathes out ONE cloud.
// Spec: SHOT-SPEC-P3.md shots 32-34. Every pose, camera and time is the spec's or timing.json's; nothing here is chosen by the builder.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BC, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u, ramp = (t, a, b) => sm((t - a) / (b - a));

// ---- cameras (spec; the staging framings agree)
const V32a = { C: [778, 40, 122], yaw: 134, pitch: 1, F: 1400, cx: 540, cy: 1120, cut: ["closet"] };
const V33a = { C: [778, 40, 122], yaw: 146, pitch: 1, F: 2000, cx: 310, cy: 1120, cut: ["closet"] };
const V34a = { C: [778, 40, 124], yaw: 133, pitch: 0, F: 1300, cx: 540, cy: 1080, cut: ["closet"] };

const GRIP = [722, 72, 56];                                   // plan point where the two hands meet
const dk = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, max: 0.2, room: true };
const JUNE = K.june("dark", { white: 1 });                    // the frozen hand is the one that holds
const JA = new Map();
const actorJ = () => { if (!JA.has("j")) JA.set("j", actor(JUNE, { dir: -1 })); return JA.get("j"); };
const OPTS = new Map();                                        // dw caches on the options object: one object per shot
const optsOf = (key, mk) => { if (!OPTS.has(key)) OPTS.set(key, mk()); return OPTS.get(key); };

// June (move clock mv = t - 74.0 as in 29-31) + the dim shape beside her + her stripes
function people(v, t, x, key, jo, tweak = null) {
  const c = BW.camera(v), g = c.project(GRIP), grip = [g.x, g.y];
  const A = K.put(v, "june", [734, 84], 320, 0), J = actorJ();
  A.yaw = -18;                                                 // the same stand as 29 and 31
  const o = optsOf(key, () => ({ at: A, grip, yaw: -18, dir: -1, ...jo(grip) }));
  o.at = A; o.grip = grip;
  const s = dw("closetPress", J, t - 74.0, o);
  if (tweak) s.pose = tweak(s, s.pose);
  const at = { x: A.x + s.x * A.k, y: A.y, k: A.k, yaw: s.yaw, on: "floor" };
  if (process.env.P3C_DBG) console.error("dbg", t.toFixed(2), "yaw", s.yaw, "A", Math.round(A.x), Math.round(A.y), "head", s.pts.head.map(Math.round), "mouth", s.pts.mouth.map(Math.round), "F", v.F, v.cx);
  const hd = s.pts.head, face = { x: hd[0], y: hd[1], rx: 0.43 * A.k, ry: 0.48 * A.k };
  const svg = drawLayered(JUNE, s.pose, at);
  // the shape: dim, still, no stripes
  const Ag = K.put(v, "girl", [728, 56], 335, 0, 165);
  const st = BE.closetStand(9, { yaw: 165, dim: 1, hand: "L", grip }); st.st.snow = 0; st.st.frost = 0;
  const shape = BE.drawBek("girl", st.st, { ...Ag }).svg;
  return { s, A, at, hd, face, svg, shape, Ag, mouth: s.pts.mouth };
}

// her own hand flat over her mouth (as in 29); press 0..1
const COVER = { dx: -0.17, dy: 0.36 };
const covered = (p, dx = 0) => ({ ...p, hands: { ...p.hands, R: { ...p.hands.R, at: [-0.2 + dx, 3.36, 0.5], pose: "open" } }, fold: { R: { ...COVER, w: 0.7 } } });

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

// a tear from the shut eye, down the cheek (head coordinates, so it sits on the skin)
function tear(P, t) {
  const u = (t - 85.35) / 1.0; if (u <= 0) return ""; const k = P.A.k, tl = (P.s.pose.head?.tilt ?? 0) * Math.PI / 180, hp = (a, b) => [P.hd[0] + (a * Math.cos(tl) - b * Math.sin(tl)) * k, P.hd[1] + (a * Math.sin(tl) + b * Math.cos(tl)) * k];
  const y = 0.05 + 0.3 * sm(u), q = hp(TEAR_X + 0.02 * u, y), a = hp(TEAR_X, 0.03), r = 0.03 * k * Math.min(1, u * 4);
  return `<path d="M${a.map((n) => n.toFixed(1)).join(",")}L${q.map((n) => n.toFixed(1)).join(",")}" stroke="#dfeaf5" stroke-width="${(0.02 * k).toFixed(1)}" stroke-linecap="round" opacity=".5"/><path d="M${q[0].toFixed(1)},${(q[1] - 2 * r).toFixed(1)}Q${(q[0] + 1.5 * r).toFixed(1)},${(q[1] + 0.2 * r).toFixed(1)} ${q[0].toFixed(1)},${(q[1] + r).toFixed(1)}Q${(q[0] - 1.5 * r).toFixed(1)},${(q[1] + 0.2 * r).toFixed(1)} ${q[0].toFixed(1)},${(q[1] - 2 * r).toFixed(1)}Z" fill="#eaf3fb" stroke="#6f86bf" stroke-width="${(0.008 * k).toFixed(1)}"/>`;
}
const TEAR_X = 0.2;

// ================================================================ SHOT 32
function draw32(t, x) {
  x.cap(420);
  const cue = x.TIM.cues, u = t - x.t0, v = { ...BW.lerpView(V32a, { ...V32a, F: 1620 }, sm(u / (x.t1 - x.t0))) };
  v.cx = lerp(345, 232, sm(u / (x.t1 - x.t0)));                 // June left, the slats beside her clear: there the fingers come
  LB.mood("dark");
  const sh = cue.slats_shake, shake = Math.max(0.25, ...sh.map((c) => (t >= c && t < c + 8 / 30 ? 1 : 0))), j = jerk(t, sh);
  const P = people(v, t, x, "32", () => ({ toward: 1, bend: { t: 80 - 74.0, deg: 14, f: 12 } }), (s, p) => ({ ...covered(p, 0.2), expr: { state: "tremble", t }, talk: 0, blink: 0, head: { ...p.head, nod: (p.head?.nod ?? 0) + 5 * ramp(t, 84.35, 84.6) + 1.2 * j, tilt: (p.head?.tilt ?? 0) + 4 * ramp(t, 84.35, 84.6) } }));
  const jt = j ? `<g transform="translate(${(j * 0.8).toFixed(2)},${(-j * 0.5).toFixed(2)})">${P.svg}</g>` : P.svg;
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const push = 0.6 * ramp(t, cue.fingers_in[0], cue.fingers_in[0] + 0.22) + 0.4 * ramp(t, 85.12, 85.3), feel = 0.07 * Math.sin(Math.PI * 2 * 1.6 * (t - cue.fingers_in[0])) * (1 - ramp(t, 85.9, 86.2));
  const fp = { push, feel, shake, x: 806, y: 1000 };
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1, shake }, fingers: fp,
    inside: [{ svg: jt + tear(P, t), foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false } });
}

// ================================================================ SHOT 33
function draw33(t, x) {
  x.cap("none");
  const cue = x.TIM.cues, u = t - x.t0, v = BW.lerpView(V33a, { ...V33a, F: 2160 }, sm(u / (x.t1 - x.t0)));
  LB.mood("dark");
  const P = people(v, t, x, "33", () => ({ toward: 1, bend: { t: 80 - 74.0, deg: 14, f: 12 } }), (s, p) => ({ ...covered(p, 0.2), expr: { state: t < 87.35 ? "tremble" : "fakeSleep", t } }));
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const wh = cue.white_hand[0], cover = clamp((t - wh + 0.17) / 0.3), pull = clamp((t - 87.05) / 0.62);
  const sa = cue.steps_away[0], moon = 0.5 - 0.3 * pulse(t, sa + 0.2, 0.12) - 0.3 * pulse(t, sa + 0.5, 0.12);
  const fp = { push: 1, cover, pull, x: 690, y: 1000 };
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1, moon }, fingers: fp,
    inside: [{ svg: P.svg, foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false } });
}

// her one breath: a thin stream from the mouth, under the nose, along the cheek to the right; past her face it opens into a cloud and hangs alone where a second one should be, to the cut
const LOBES = [[0, 0, 0.15], [-0.15, 0.03, 0.12], [0.15, 0.02, 0.125], [0.05, -0.1, 0.12], [-0.09, -0.08, 0.11], [0.1, 0.085, 0.1], [-0.05, 0.095, 0.105], [0.235, 0.045, 0.075], [-0.235, 0.05, 0.07]];
function oneBreath(m, k, H, tau, polys) {
  if (tau <= 0) return "";
  BP.breathBig(m, k, 1, { t0: 0, owner: "june" });               // (only for the breath log)
  const L = LOBES.map(([dx, dy, r], j) => {
    const a = tau - j * 0.045; if (a <= 0) return null;
    const e = 1 - Math.exp(-a / 0.62), g = sm((e - 0.42) / 0.55), h = [H[0] + dx * k + 5 * Math.sin(tau * 1.1 + j), H[1] + dy * k - 10 * tau + 4 * Math.sin(tau * 1.5 + 2 * j)], c = [m[0] + 0.62 * k, m[1] + 0.1 * k], p0 = [m[0] + 0.05 * k, m[1] + 0.02 * k];
    const q = [0, 1].map((i) => (1 - e) ** 2 * p0[i] + 2 * e * (1 - e) * c[i] + e * e * h[i]);
    return { q, r: k * lerp(0.05 + 0.012 * Math.sin(j * 2), r, g) * Math.min(1, a / 0.12) };
  }).filter(Boolean);
  const C = (f, dx, dy, dr, mul = 1) => `<g fill="${f}">${L.map((l) => `<circle cx="${(l.q[0] + dx * l.r).toFixed(1)}" cy="${(l.q[1] + dy * l.r).toFixed(1)}" r="${(l.r * mul + dr).toFixed(1)}"/>`).join("")}</g>`;
  const id = LB.uid("ob"), x0 = Math.min(...L.map((l) => l.q[0] - l.r)) - 9, x1 = Math.max(...L.map((l) => l.q[0] + l.r)) + 9, near = polys.filter((p) => Math.min(...p.map((z) => z[1])) < 1500 && Math.max(...p.map((z) => z[1])) > 700);
  return `<g opacity=".84">${C("#8fa6d6", 0, 0, 5)}${C("#b9c8ea", 0, 0, 0)}${C("#d5e0f6", -0.07, -0.15, 0, 0.88)}<clipPath id="${id}">${near.map((p) => `<path d="M${p.map((z) => `${Math.max(x0, Math.min(x1, z[0])).toFixed(1)},${z[1].toFixed(1)}`).join("L")}Z"/>`).join("")}</clipPath><g clip-path="url(#${id})">${C("#e3ebfb", 0, 0, 0)}${C("#ffffff", -0.07, -0.15, 0, 0.88)}</g></g>`;
}

// ================================================================ SHOT 34
function draw34(t, x) {
  x.cap(300);
  const cue = x.TIM.cues, u = t - x.t0, v = { ...BW.lerpView(V34a, { ...V34a, F: 1230 }, sm(u / (x.t1 - x.t0))) };
  v.cx = 540 - 160 * sm(u / (x.t1 - x.t0));
  LB.mood("dark");
  const P = people(v, t, x, "34", () => ({ ease: 88.55 - 74.0 }), (s, p) => ({ ...p, expr: { ...p.expr, talk: x.talk("L26", t) } }));
  x.face(P.hd[0], P.hd[1], P.A.k * 0.5);
  const polys = stripePolys(v, t, { pitchPx: 0.6 * P.A.k }), cloud = oneBreath(P.mouth, 1.12 * P.A.k, [752, 1075], t - cue.breath_one[0], polys);
  return K.closet(v, t, { hall: dk, door: { open: 100, chain: "off" }, out: { heap: 1 }, la: 1, closet: { press: 1 },
    inside: [{ svg: P.svg, foot: [P.A.x, P.A.y], stripes: { a: 0.5, at: P.A, faces: P.face } }], shape: { svg: P.shape, stripes: false }, breath: cloud });
}

export const shots = [{ shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }];
