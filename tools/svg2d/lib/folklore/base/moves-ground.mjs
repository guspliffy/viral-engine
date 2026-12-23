// Movement base: MOVES ON THE GROUND (step 2, 23 Dec 2026): walk, run, kneel, crawl, stairs, fall. They work for every person of the base and from every side, like moves.mjs.
//   walk    { a, dist, steps, speed }            walks dist hh and stops; heel first, the foot rolls over the ball, the arms swing against the legs
//   run     { a, dist, style, lookBack }         runs through (jog | run | sprint), from a stand to a stand with stop: true
//   kneel   { a, one, up }                       goes down on one knee (one: true) or both, stays, gets up again
//   crawl   { a, steps }                         on hands and knees
//   stairs  { a, steps, down }                   climbs steps; the stairs are solid
//                                              locked(view) = true: from there the higher steps would hide the legs, choose another camera
//   fall    { a }                                topples forward, lands on knees and hands
// The person moves along their own forward direction from o.x, o.z; every move also returns track = [x, y, z], the point a camera follows.
import { add, sub, mul, dot, unit, mv, Ry, lerp, clamp, D2R } from "../../kit/skeleton.mjs";
import { kneel as kitKneel, crawl as kitCrawl, climbStairs, fall as kitFall } from "../../kit/moves.mjs";
import { runPast } from "../stock/run.mjs";
import { solved, inLower, reach } from "./figure.mjs";
import { standing, hang } from "./stand.mjs";
import { stairs as stairSolid } from "./solids.mjs";
import { blinkAt, ease, soft, hanging, blendReach } from "./moves.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1);
const face = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f }), track = (st, y) => { const p = solved(st).J.pelvis; return [p[0], y ?? 0, p[2]]; };

// a pose of the character kit (kit/moves.mjs, stock/run.mjs) worn by a person of the base: same joints, but hands and arms of the base
export function fromKit(person, pose, o = {}) {
  const st = { P: person, pos: o.pos ?? [0, 0, 0], yaw: o.yaw ?? 0, t: o.t ?? 0, face: o.face, mood: o.mood, pose: { ...pose, hands: {} }, hands: {} }, W = (v) => mv(Ry(st.yaw), v), Wd = (p) => add(st.pos, W(p));
  for (const S of ["L", "R"]) {
    const h = pose.hands?.[S]; if (!h) { hang(st, S); continue; }
    const sd = sdOf(S), out = o.out?.[S] ?? o.out ?? 0, at = add(h.at, [sd * out, 0, 0]), el = add(h.elbow, [sd * out * 1.4, 0, 0]);
    st.pose.hands[S] = { at, elbow: el }; st._s = null;
    const s = solved(st), w = s.J["wrist" + S], f = unit(sub(w, s.J["elbow" + S])), flat = h.pose === "palm", aim = h.dir ? W(h.dir) : f, u = o.fist ?? 0;
    st.hands[S] = { pose: flat ? "palm" : "relax", ...(flat ? {} : { to: "fist", u: h.pose === "grip" ? 1 : u }), aim, thumb: flat ? W([-sd, 0, 0.2]) : W([-sd * 0.25, 0.5, 0.85]), target: Wd(st.pose.hands[S].at), touching: flat && !!pose.contacts?.["hand" + S]?.planted };
  }
  st.miss = {}; return st;
}

// a hand that lies on its own thigh, or on the skirt over it: v = how far down the thigh (0 hip .. 1 knee)
export function onThigh(st, S, v = 0.62, o = {}) {
  const { J } = solved(st), sd = sdOf(S), hp = J["hip" + S], d = sub(J["knee" + S], hp), ax = unit(d), up = mv(Ry(st.yaw), [sd * (o.side ?? 0.25), 0.7, 0.75]), n = unit(sub(up, mul(ax, dot(up, ax)))), base = add(hp, mul(d, v)), hl = st.P.handLen;
  let a = 0, b = 1; for (let i = 0; i < 9; i++) { const m = (a + b) / 2, p = add(base, mul(n, m)); if (Math.max(...[-0.5, 0, 0.4].map((q) => inLower(st, add(p, mul(ax, q * hl))))) > 0.02) a = m; else b = m; }
  return { p: add(base, mul(n, b + 0.02)), aim: ax, palm: mul(n, -1), pose: "relax", swing: o.swing ?? 30 };
}
// the kit lets the pelvis drop the moment a leg would be too short, which gives a small kick: here its height is the mean of the frames around it
const lower = (q, d) => ({ ...q, root: add(q.root, d), hands: Object.fromEntries(Object.entries(q.hands).map(([S, h]) => [S, { ...h, at: add(h.at, d), elbow: add(h.elbow, d) }])) });   // the arms hang on the body: they go with it
const calm = (f, t, dip = 0.02) => { const q = f(t), n = 4; let y = 0, z = 0; for (let i = -n; i <= n; i++) { const r = f(t + i * 0.025).root; y += r[1]; z += r[2]; } return lower(q, [0, y / (2 * n + 1) - dip - q.root[1], z / (2 * n + 1) - q.root[2]]); };
// ---------- 6  walk
// one foot over the cycle: phase 0 = heel strike. Heel rocker, flat, heel off over the ball, swing. z relative to the standing spot of this foot
function footOf(P, ph, stride, L) {
  const F = P.foot, ST = 0.62, on = 0.09, off = 0.36, up0 = 20, push = 50;
  if (ph < ST) {
    if (ph < on) { const a = up0 * (1 - ease(ph / on)) * D2R; return { dz: 0.72 * F * (Math.cos(a) - 1), y: 0.72 * F * Math.sin(a), pitch: -a / D2R, planted: false }; }   // the heel stands, the sole comes down
    const h = clamp((ph - off) / (ST - off)); return { dz: 0, y: 0, pitch: push * h * h * (0.4 + 0.6 * h), planted: true };
  }
  const u = (ph - ST) / (1 - ST), a = up0 * D2R, e = u * u * u * (u * (6 * u - 15) + 10) * 0.55 + 0.45 * ease(u), pitch = u < 0.7 ? lerp(push + 8 * Math.sin(Math.PI * Math.min(1, u * 2.4)) * (u < 0.42 ? 1 : 0), 0, ease(u / 0.7)) : lerp(0, -up0, ease((u - 0.7) / 0.3));
  return { dz: lerp(0, stride + 0.72 * F * (Math.cos(a) - 1), e), y: 0.075 * L * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 1.2 * (u < 0.893 ? 1 : 0) + 0.72 * F * Math.sin(a) * ease((u - 0.6) / 0.4), pitch, planted: false, flat: pitch > 0 };
}
export function walkPose(a, ph, o = {}) {   // one instant of a steady walk; w 0..1 = how much of the full step. The figure's own floor runs backward: body z = distance
  const P = a.prop, L = P.hip - P.ankle, S = (o.stride ?? 1.32) * L, w = o.w ?? 1, feet = {}, tw = P.hw * (a.kind === "man" ? 0.72 : 0.62);
  for (const [Q, k] of [["L", 0], ["R", 0.5]]) { const q = ((ph + k) % 1 + 1) % 1, f = footOf(P, q, S, L), z0 = 0.33 * S - S * q + 0.0 * P.foot; feet[Q] = { ball: [sdOf(Q) * tw, f.y, z0 + f.dz + 0.2 * P.foot], pitch: f.pitch, planted: f.planted, flat: f.flat, yaw: sdOf(Q) * 6 }; }
  const bob = Math.cos(TAU * 2 * (ph - 0.03)), c = Math.cos(TAU * (ph - 0.02));   // lowest just after a heel strike
  return { S, feet, root: [-0.045 * L * Math.sin(TAU * (ph - 0.06)) * -1 * w * 0.6, P.ankle + L * 0.965 - 0.022 * L * bob * w, 0], roll: -3 * Math.sin(TAU * (ph - 0.02)) * w, pitch: 1.5 * w, bend: 1.5 * w, twist: -6 * c * w, c };
}
export function walk(o) {
  const a = o.a, P = a.prop, L = P.hip - P.ankle, S = (o.stride ?? 1.32) * L, T = o.T ?? (a.kind === "child" ? 0.92 : 1.08), dist = o.dist ?? S * 2.5, cyc = Math.max(1, Math.round((dist / S) * 2) / 2), D = cyc * S, dur = cyc * T, seed = o.seed ?? 0, ph0 = o.phase ?? 0;
  return { id: "walk", fast: true, dur, speed: S / T, at(t) {
    const ph = ph0 + t / T, d = S * t / T, yaw = o.yaw ?? 0, q = walkPose(a, ph, o), pos = add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), [0, 0, d - D / 2]));
    const st = standing(a, { t, yaw, pos, face: face(t, 2 + seed, o.face), pose: { root: q.root, feet: q.feet, roll: q.roll, pitch: q.pitch, bend: q.bend, twist: q.twist, legPole: [0.1, -0.3, 1], head: { yaw: -q.twist * 0.8, nod: 1 + 1.2 * Math.cos(TAU * 2 * ph), tilt: 0 }, breath: Math.sin(t * 2.2), breathAmp: 0.02 } });
    for (const Q of ["L", "R"]) if (!o.keep?.includes(Q)) { const s = (Q === "L" ? -1 : 1) * Math.cos(TAU * (ph - 0.05)), l = P.ua + P.fa; hang(st, Q, { fwd: l * (0.09 + 0.25 * s), bend: 0.25 + 0.55 * clamp(s), out: 0.02 }); }
    st.sway = Math.cos(TAU * ph); return { people: [st], solids: [], track: track(st) };
  } };
}

// ---------- 7  run
export function run(o) {
  const a = o.a, P = a.prop, man = { kind: a.kind === "child" ? "child" : a.kind === "elder" ? "elder" : a.kind === "woman" ? "woman" : "man", fig: { P } }, L = P.thigh + P.shin, D = o.dist ?? L * 7, R = runPast(man, { x0: 0, x1: D, dist: D, heading: 0, style: o.style ?? "run", lookBack: o.lookBack, side: o.side });
  return { id: "run", fast: true, dur: R.dur, steps: R.steps, at(t) {
    const s = R.at(t), near = [-0.05, -0.025, 0, 0.025, 0.05].map((d) => R.at(clamp(t + d, 0, R.dur)).pose.root[1]), yaw = o.yaw ?? 0, pos = add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), [0, 0, s.z - D / 2])), st = fromKit(a, lower(s.pose, [0, near.reduce((p, q) => p + q, 0) / 5 - 0.01 - s.pose.root[1], 0]), { t, yaw, pos, out: o.out ?? (a.kind === "man" ? 0.1 : 0.16), face: face(t, 3, { ...o.face }) });
    st.sway = Math.sin(TAU * t / 0.35); return { people: [st], solids: [], track: track(st) };
  } };
}

// ---------- 8  kneel down, stay, get up
export function kneel(o) {
  const a = o.a, P = a.prop, down = a.kind === "child" ? 1.45 : 1.75, stay = o.stay ?? 1.4, up = o.up === false ? 0 : down, dur = 0.3 + down + stay + up + (up ? 0.3 : 0), knees = o.one ? "one" : "both";
  const t1 = 0.3 + down + stay;
  return { id: "kneel", fast: true, dur, at(t) {
    const v = t < t1 ? clamp((t - 0.3) / down) : 1 - clamp((t - t1) / down), q = kitKneel(v * down, { t0: 0, dur: down, knees, near: o.near }, P), st = fromKit(a, { ...q, hands: {} }, { t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 4, o.face) }), u = soft(0.02, o.one ? 0.7 : 0.5, v);
    for (const S of ["L", "R"]) if (u > 0) { const h = hanging(st, S); if (o.one && S === (o.near ?? "R")) continue; const r = onThigh(st, S, o.one ? 0.7 : 0.62, o.one ? { swing: 45 } : {});   // on one knee the hand of the kneeling leg just hangs
      if (u < 1) blendReach(st, S, h, r, u, { arc: 0, via: mv(Ry(st.yaw), [sdOf(S) * 0.16, 0, 0.05]) }); else reach(st, S, r.p, r); }
    return { people: [st], solids: [], track: track(st) };
  } };
}
const headOf = (q) => ({ ...q, head: { ...q.head, nod: (q.head.nod ?? 0) * 0.72, dy: (q.head.dy ?? 0) * 0.2 } });   // these people have bigger heads and shorter necks than the kit's
// ---------- 9  on hands and knees
export function crawl(o) {
  const a = o.a, P = a.prop, steps = o.steps ?? 3, stride = 0.42 * P.hip, speed = o.speed ?? stride / 1.15, dur = steps * stride / speed + 0.9;
  return { id: "crawl", fast: true, dur, at(t) { const st = fromKit(a, headOf(kitCrawl(t, { steps, stride, speed }, P)), { out: 0.07, t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 5, o.face) }); return { people: [st], solids: [], track: track(st) }; } };
}
// ---------- 10  stairs
export function stairs(o) {
  const a = o.a, P = a.prop, N = o.steps ?? 4, rise = o.rise ?? 0.42 * (P.hip / 3.3) ** 0.5, rn = o.run ?? 1.12 * P.foot + 0.06, T = 0.72, dur = 0.3 + N * T + 0.4, dir = o.down ? "down" : "up", yaw0 = o.yaw ?? 0;
  return { id: "stairs", fast: true, dur, locked: (view) => Math.abs((((view + yaw0 + (o.down ? 180 : 0)) % 360) + 540) % 360 - 180) < 80, at(t) { const yaw = o.yaw ?? 0, pos = [o.x ?? 0, o.down ? N * rise : 0, o.z ?? 0], st = fromKit(a, calm((q) => climbStairs(q, { t0: 0.3, steps: N, rise, run: rn, dir, T }, P), t), { t, yaw, pos, out: 0.12, face: face(t, 6, o.face) }); return { people: [st], solids: [stairSolid({ pos: [pos[0], 0, pos[2]], yaw, n: N, rise, run: rn, z0: 0.47 * P.foot, down: !!o.down })], track: [solved(st).J.pelvis[0], N * rise / 2, solved(st).J.pelvis[2]] }; } };
}
// ---------- 11  a fall forward onto knees and hands
export function fall(o) {
  const a = o.a, P = a.prop, dur = 3.2;
  return { id: "fall", fast: true, dur, at(t) { const st = fromKit(a, headOf(kitFall(t, { t0: 0.4, dur: 2 }, P)), { out: 0.07, t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 7, o.face) }); return { people: [st], solids: [], track: track(st) }; } };
}
export const GROUND = { walk, run, kneel, crawl, stairs, fall };
