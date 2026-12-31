// Movement base: MOVES FOR TWO (step 2, 23 Dec 2026). They work for every pair of the base and from every side, like moves.mjs. a and b need different ids.
//   handInHand { a, b, cycles }            walk side by side, b on a's left hand; the slower one sets the pace, both keep their own step
//   hugKneel   { a (kneels), b (child) }   b runs into the arms of a, who kneels with open arms; the heads pass side by side (cheek: 1 | -1), never nose to nose
//   hugAdults  { a, b }                    two grown-ups: a's arms lie outside round b's shoulder blades, b's arms round a's waist
//   touch      { a, b, to, hand }          a lays a hand on b's shoulder (to: "shoulder") or cheek (to: "face"), leaves it there, takes it back
//   carry      { a, b, walk }              a carries the child b on the arm, b holds on round the neck; walk: true = walks with her
//   pull       { a, b, cycles }            a walks and pulls b along by the wrist; b leans back and stumbles after
// o.x, o.z, o.yaw turn and place the whole move; o.face / o.faceB = head options; walking moves return track for the camera
import { add, sub, mul, unit, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within, inLower } from "./figure.mjs";
import { standing, hang } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach, steps, smallArm } from "./moves.mjs";
import { walkPose } from "./moves-ground.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), W = (st, v) => mv(Ry(st.yaw), v), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const face = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f }), legOf = (P) => P.hip - P.ankle;
const place = (o, yaw) => (v) => add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), v));
// the first point outside somebody's skirt or legs, going from c along dir
const outOf = (st, c, dir, gap = 0.1) => { const n = unit(dir); let q = 0; while (q < 1.6 && inLower(st, add(c, mul(n, q))) > 0) q += 0.03; return { p: add(c, mul(n, q + gap)), n }; };

// one instant of somebody who walks (phase ph) along the move's own forward line
export function walker(person, ph, o) {
  const q = walkPose(person, ph, { stride: o.S / legOf(person.prop) }), st = standing(person, { t: o.t, yaw: o.yaw, pos: o.pos, face: o.face, pose: { root: add(q.root, o.shift ?? [0, 0, 0]), feet: q.feet, roll: q.roll, pitch: q.pitch + (o.pitch ?? 0), bend: q.bend + (o.bend ?? 0), twist: q.twist * (o.tw ?? 1) + (o.twist ?? 0), side: o.side ?? 0, legPole: [0.1, -0.3, 1], head: { yaw: -q.twist * 0.8 * (o.tw ?? 1) - (o.twist ?? 0) + (o.turn ?? 0), nod: 1 + 1.2 * Math.cos(TAU * 2 * ph) + (o.nod ?? 0), tilt: o.tilt ?? 0 }, breath: Math.sin(o.t * 2.2), breathAmp: 0.02 } });
  const P = person.prop, l = P.ua + P.fa; for (const S of ["L", "R"]) { const s = -sdOf(S) * Math.cos(TAU * (ph - 0.05)); hang(st, S, { fwd: l * (0.09 + 0.25 * s), bend: 0.25 + 0.55 * clamp(s), out: 0.02 }); }
  st.sway = Math.cos(TAU * ph); return st;
}
// ---------- hand in hand
export function handInHand(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, Tb = o.T ?? (b.kind === "child" ? 0.92 : 1.08), v = 1.25 * Math.min(legOf(pa) * 1.05, legOf(pb)) / Tb, Ta = legOf(pa) > legOf(pb) * 1.2 ? 1.22 : Tb, dur = (o.cycles ?? 3) * Tb, gap = pa.sw + pb.sw + 0.78;
  return { id: "handInHand", fast: true, dur, speed: v, at(t) {
    const yaw = o.yaw ?? 0, C = place(o, yaw), z = v * (t - dur / 2), A = walker(a, t / Ta, { S: v * Ta, t, yaw, pos: C([-gap / 2, 0, z]), face: face(t, 2, o.face) }), B = walker(b, t / Tb + 0.3, { S: v * Tb, t, yaw, pos: C([gap / 2, 0, z]), face: face(t, 5, o.faceB) });
    const sa = solved(A).J.shoulderL, sb = solved(B).J.shoulderR, y = Math.max(sa[1] - (pa.ua + pa.fa) * 0.985 - a.handLen * 0.42, sb[1] - (pb.ua + pb.fa) * (sa[1] - sb[1] > 0.6 ? 0.93 : 0.97) - (sa[1] - sb[1] > 0.6 ? 0 : b.handLen * 0.42)), m = C([lerp(-gap / 2 + pa.sw, gap / 2 - pb.sw, 0.5), 0, z + 0.16 + 0.12 * Math.sin(TAU * t / Ta)]), p = [m[0], y, m[2]], X = (q) => mv(Ry(yaw), q);
    const ra = { p, aim: X([0.35, -1, 0.15]), palm: X([0.75, 0.2, -0.5]), pose: "grip", pole: [0.05, 0, -1] }, rb = { p: add(p, X([0.03, 0.03, 0.03])), aim: X([-0.6, -0.8, 0.1]), palm: X([-0.4, 0, -1]), pose: "hold", pole: [0.05, -0.8, -0.6] };
    { const r = within(A, "L", ra); reach(A, "L", r.p, r); } { const r = within(B, "R", rb); reach(B, "R", r.p, r); }
    return { people: [A, B], solids: [], track: C([0, 0, z]) };
  } };
}
// ---------- the kneeling hug
const KNEE = 0.24;
export function kneelTall(P, th = 8, wide = 1.5) {   // upright on both knees: { root, feet, legPoles }; the knees stand at z = 0
  const c = Math.cos(th * Math.PI / 180), s = Math.sin(th * Math.PI / 180), x = P.hw * wide, root = [0, KNEE + Math.sqrt((P.thigh * c) ** 2 - (x - P.hw) ** 2), -P.thigh * s], feet = {}, legPoles = {}, pitch = 62, r = pitch * Math.PI / 180, F = P.foot, ax = [-0.47 * F * Math.cos(r) + P.ankle * Math.sin(r), 0.47 * F * Math.sin(r) + P.ankle * Math.cos(r)], dz = Math.sqrt(Math.max(0, P.shin ** 2 - (ax[1] - KNEE) ** 2));
  for (const S of ["L", "R"]) { const sd = sdOf(S); feet[S] = { ball: [sd * x, 0, -dz - ax[0]], pitch, planted: true, yaw: 0 }; legPoles[S] = sub([sd * x, KNEE, 0], add(root, [sd * P.hw, 0, 0])); }
  return { root, feet, legPoles };
}
export function hugKneel(o) {
  const dur = 5.6, A = o.a, B = o.b, pa = A.prop, pb = B.prop, K = kneelTall(pa), low = smallArm(pb) > 0.35, ty = o.gap ?? 1 - 1.1 * Math.max(0, 1.36 - pb.ua - pb.fa);
  return { id: "hugKneel", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 90, C = place(o, yaw), wk = clamp((t - 0.3) / 1.35), open = soft(0, 0.9, t), close = soft(1.4, 2.35, t), rest = soft(2.1, 3.1, t), past = soft(0.5, 1.45, t), br = Math.sin(t * 1.8), pat = Math.sin(clamp((t - 3) / 2.2) * Math.PI * 4) * soft(3, 3.4, t) * (1 - soft(4.8, 5.2, t)), sd0 = o.cheek ?? 1;
    const lean = 4 + 4 * open + 7 * close, a = standing(A, { t, yaw, pos: C([0, 0, 0]), face: face(t, 3, { look: [0, 0], ...(rest > 0.5 ? { blink: 1 } : {}), ...o.face }), pose: { ...K, root: add(K.root, [-sd0 * 0.1 * past, 0, 0.03 * close]), pitch: lean * 0.55, bend: lean * 0.5, side: -sd0 * (3 * past + 3 * rest), head: { nod: 2 * open - 2 * rest, tilt: -sd0 * (4 * past + 4 * rest), yaw: -sd0 * 24 * soft(0.8, 1.5, t) }, breath: br, breathAmp: 0.022 } });
    const s = steps(pb, -(ty + (o.from ?? 2)), -ty, 3, wk), b = standing(B, { t, yaw: yaw + 180, pos: C([0, 0, 0]), face: face(t, 6, { ...(rest > 0.5 ? { blink: 1 } : {}), ...o.faceB }) });
    b.pose = { ...b.pose, root: [-sd0 * 0.18, pb.hip - 0.014 - 0.03 * Math.abs(Math.sin(wk * Math.PI * 3)), s.z], feet: Object.fromEntries(Object.entries(s.feet).map(([k, v]) => [k, { ...v, ball: add(v.ball, [-sd0 * 0.18, 0, 0]) }])), pitch: 8 * Math.sin(Math.PI * wk) + 5 * rest, bend: 5 * rest, side: -sd0 * (4 * past + 3 * rest), head: { nod: lerp(0, 4, rest), tilt: -sd0 * (5 * past + 5 * rest), yaw: -sd0 * 40 * soft(0.8, 1.5, t) }, breath: Math.sin(t * 2.2 + 1), breathAmp: 0.02 }; b._s = null;
    const shA = solved(a).J;
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), X = (v) => W(a, v), Y = (v) => W(b, v), hi = S === (o.high ?? "L"), h0 = hanging(a, S), op = { p: add(shA["shoulder" + S], X(low ? [sd * 0.95, -0.6, 1.05] : [sd * 0.8, -0.85, 1.05])), aim: X([sd * 0.2, 0.05, 1]), palm: X([-sd, 0.25, 0]), pose: "palm", swing: 30 };
      const g = surf(b, low ? pb.shoulder - (hi ? 0 : 0.4) : hi ? pb.shoulder - 0.28 : pb.hip + 0.72, 180 + sd * (hi ? 30 : 24), 0.1), cl = { p: add(g.p, [0, hi ? 0.05 * pat : 0, 0]), aim: X([-sd, hi ? 0.05 : -0.05, 0.12]), palm: mul(g.n, -1), pose: "chest", ...(low ? { pole: [1, -0.2, -0.2] } : { swing: hi ? 50 : 40 }) };
      if (close <= 0) blendReach(a, S, h0, op, open, { arc: 0.05 }); else if (close < 1) blendReach(a, S, op, cl, close, { arc: 0, via: X([sd * 0.34, 0, 0.12]) }); else reach(a, S, cl.p, cl);
      const k0 = hanging(b, S, { fwd: 0.06 + 0.3 * Math.sin(wk * Math.PI * 3) * sd * Math.sin(Math.PI * wk) }), kop = within(b, S, { p: add(shA.neck, Y(low ? [sd * 0.5, -0.7, -0.2] : [sd * 0.56, 0.05, -0.35])), aim: Y([sd * 0.1, 0.12, 1]), palm: Y([-sd, 0, 0]), pose: "palm", pole: [0.9, -0.3, -0.2] });
      const kg = low ? surf(a, pa.shoulder - 0.7, -sd * 105, 0.13) : surf(a, pa.shoulder + 0.14, -sd * (sd === sd0 ? 122 : 145), 0.2), kcl = within(b, S, { p: kg.p, aim: Y(low ? [-sd * 0.8, 0.1, 0.55] : [-sd * 0.75, -0.25, 0.7]), palm: mul(kg.n, -1), pose: "chest", pole: low ? [0.95, -0.35, -0.1] : [0.95, 0.25, 0] }), kopen = soft(0.35, 1.4, t);
      if (close <= 0) blendReach(b, S, k0, kop, kopen, { arc: 0.04 }); else if (close < 1) blendReach(b, S, kop, kcl, close, { arc: 0.12, via: Y(low ? [sd * 0.1, 0, 0.5] : [sd * 0.16, 0, 0]) }); else reach(b, S, kcl.p, kcl);
    }
    return { people: [a, b], solids: [] };
  } };
}
// ---------- two grown-ups
export function hugAdults(o) {
  const dur = 5.6, A = o.a, B = o.b, pa = A.prop, pb = B.prop, ty = o.gap ?? A.rings[7].d + B.rings[7].d + 0.16, dx = 0.17;
  return { id: "hugAdults", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 90, C = place(o, yaw), wk = clamp((t - 0.2) / 1.5), open = soft(0.2, 1.2, t), close = soft(1.45, 2.5, t), rest = soft(2.0, 3.0, t), br = Math.sin(t * 1.8), rock = Math.sin((t - 3) * 2.1) * soft(3, 3.6, t) * (1 - soft(4.9, 5.4, t)), q = o.cheek ?? 1;
    const body = (P, s, seed, f, z, feet, yw) => { const lean = 3 * open + 5 * close, st = standing(P, { t, yaw: yw, pos: C([0, 0, 0]), face: face(t, seed, { ...(rest > 0.5 ? { blink: 1 } : {}), ...f }) }); st.pose = { ...st.pose, root: [-q * dx * (0.4 + 0.6 * rest) + s * 0.03 * rock, P.prop.hip - 0.02 - 0.015 * close, z], ...(feet ? { feet } : {}), pitch: lean * 0.3, bend: lean * 0.6, side: -q * 3 * rest + s * rock, head: { nod: 6 * rest, tilt: -q * 9 * rest, yaw: 0 }, breath: br * s, breathAmp: 0.02 }; st._s = null; return st; };
    const a = body(A, 1, 3, o.face, 0, null, yaw), s = steps(pb, -(ty + (o.from ?? 1.6)), -ty, 3, wk), shift = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { ...v, ball: add(v.ball, [-q * dx * 0.4, 0, 0]) }])), b = body(B, -1, 7, o.faceB, s.z, shift(s.feet), yaw + 180);
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), X = (v) => W(a, v), Y = (v) => W(b, v), hi = S === (o.high ?? "L"), sh = solved(a).J["shoulder" + S], sb = solved(b).J["shoulder" + S];
      const h0 = hanging(a, S), op = { p: add(sh, X([sd * 0.8, -0.7, 1.15])), aim: X([sd * 0.18, 0.05, 1]), palm: X([-sd, 0.25, 0]), pose: "palm", pole: [0.9, -0.5, -0.1] }, g = surf(b, pb.shoulder - (hi ? 0.42 : 0.72), 180 + sd * 15, 0.1), cl = { p: g.p, aim: X([-sd, hi ? 0.1 : -0.05, 0.15]), palm: mul(g.n, -1), pose: "chest", pole: [0.95, -0.3, 0] };
      if (close <= 0) blendReach(a, S, h0, op, open, { arc: 0.05 }); else if (close < 1) blendReach(a, S, op, cl, close, { arc: 0, via: X([sd * 0.42, 0, 0.1]) }); else reach(a, S, cl.p, cl);
      const k0 = hanging(b, S, { fwd: 0.06 + 0.3 * Math.sin(wk * Math.PI * 3) * sd * Math.sin(Math.PI * wk) }), kop = { p: add(sb, Y([sd * 0.3, -1.15, 1.15])), aim: Y([sd * 0.05, 0.05, 1]), palm: Y([-sd, 0.1, 0]), pose: "palm", pole: [0.6, -0.8, -0.3] }, kg = surf(a, pa.hip + (hi ? 0.95 : 0.7), 180 + sd * 18, 0.1), kcl = { p: kg.p, aim: Y([-sd, 0.05, 0.3]), palm: mul(kg.n, -1), pose: "chest", pole: [0.5, -0.85, -0.1] };
      if (close <= 0) blendReach(b, S, k0, kop, soft(0.4, 1.45, t), { arc: 0.04 }); else if (close < 1) blendReach(b, S, kop, kcl, close, { arc: 0, via: Y([sd * 0.2, 0, 0.05]) }); else reach(b, S, kcl.p, kcl);
    }
    return { people: [a, b], solids: [] };
  } };
}
// ---------- a hand on the shoulder, a hand on the cheek
export function touch(o) {
  const dur = 5, A = o.a, B = o.b, pa = A.prop, pb = B.prop, S = o.hand ?? "R", T = S === "R" ? "L" : "R", cheek = o.to === "face", gap = o.gap ?? (cheek ? 1.75 : 1.9);
  return { id: "touch", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 90, C = place(o, yaw), u = soft(0.3, 1.5, t) * (1 - soft(3.6, 4.7, t)), low = clamp((pa.shoulder - pb.shoulder) / 1.6), lean = (8 + 9 * low) * u, br = Math.sin(t * 1.8), sd = sdOf(S);
    const a = standing(A, { t, yaw, pos: C([0, 0, -gap / 2]), stance: pa.hw * 1.4, face: face(t, 3, { look: [0, 0.35 * low], ...o.face }), pose: { root: [0, pa.hip - 0.02 - 0.03 * u, -0.1 * u], pitch: lean * 0.45, bend: lean * 0.6, twist: sd * -8 * u, head: { nod: lerp(6, 14, u) * low, yaw: sd * 7 * u }, breath: br, breathAmp: 0.022 } });
    const b = standing(B, { t, yaw: yaw + 180, pos: C([0, 0, gap / 2]), stance: pb.hw * 1.3, face: face(t, 6, { look: [0, -0.4 * low], ...o.faceB }), pose: { root: [0, pb.hip - 0.014, 0], head: { nod: -14 * low, tilt: cheek ? sdOf(T) * 7 * soft(1.4, 2.2, t) * (1 - soft(3.4, 4.2, t)) : 0 }, breath: Math.sin(t * 2.1 + 1), breathAmp: 0.022 } });
    const s = solved(b), X = (v) => W(a, v), h = hanging(a, S), td = sdOf(T), rub = 0.03 * Math.sin(clamp((t - 1.9) / 1.4) * TAU) * (cheek ? 0.6 : 0), Hh = (v) => add(s.J.head, mv(s.Rh, mul(v, B.headSize ?? 1)));
    const r = cheek ? { p: Hh([td * 0.5, -0.14 + rub, 0.16]), aim: unit(add(X([0, 0.45, 0.8]), [0, 0, 0])), palm: mv(s.Rh, [-td, 0, 0]), pose: "palm", pole: [0.8, -0.7, 0] } : { p: add(s.J["shoulder" + T], add([0, b.P.arm.widths[0] + 0.09, 0], W(b, [-td * 0.02, 0, 0.03]))), aim: X([-sd * 0.12, -0.12, 1]), palm: [0, -1, 0], pose: "cover", pole: [0.85, -0.6, 0] }, q = within(a, S, r);
    if (u < 1) blendReach(a, S, h, q, u, { arc: cheek ? 0.16 : 0.62, via: X([sd * 0.3, 0, 0]) }); else reach(a, S, q.p, q);
    return { people: [a, b], solids: [] };
  } };
}
// ---------- a child on the arm
export function carry(o) {
  const A = o.a, B = o.b, pa = A.prop, pb = B.prop, T = 1.16, S0 = 1.1 * legOf(pa), dur = o.walk ? 3 * T : 5, q = o.side === "R" ? -1 : 1, ty = A.rings[7].d + 0.42;
  return { id: "carry", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 0, C = place(o, yaw), z = o.walk ? S0 / T * (t - dur / 2) : 0, ph = t / T, w = (v) => W({ yaw }, v), base = { t, yaw, pos: C([0, 0, z]), face: face(t, 3, o.face) }, rock = o.walk ? 0 : Math.sin(t * 1.5);
    const a = o.walk ? walker(A, ph, { ...base, S: S0, pitch: -4, bend: -3, tw: 0.3, side: q * 3, shift: [0, 0, 0] }) : standing(A, { ...base, stance: pa.hw * 1.5, pose: { root: [0.06 * rock, pa.hip - 0.02, 0], roll: 1.2 * rock, pitch: -3, bend: -3, side: q * 3 - rock, head: { tilt: 0, nod: 2 }, breath: Math.sin(t * 1.8), breathAmp: 0.02 } });
    const s = solved(a), at = add(s.J.pelvis, mv(s.Ru, [q * 0.4, 0, 0])), bpos = add([at[0], s.J.shoulderL[1] / 2 + s.J.shoulderR[1] / 2 + 0.6 - pb.shoulder, at[2]], w([0, 0, ty])), dang = 0.05 * Math.sin(TAU * (o.walk ? 2 * ph : t * 0.4));
    const b = standing(B, { t, yaw: yaw + 180, pos: bpos, face: face(t, 6, o.faceB) }); b.pose = { ...b.pose, root: [0, pb.hip, 0], feet: Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * pb.hw * 1.25, 0.16 + 0.02 * sdOf(S), 0.1 + dang + 0.04 * sdOf(S)], planted: false, pitch: 34 }])), pitch: 5, bend: 6, side: q * -3, head: { nod: 6, tilt: q * 8, yaw: q * (o.look ?? -44) }, breath: Math.sin(t * 2.1), breathAmp: 0.02 }; b._s = null;
    // under the child's seat: the arm of that side; the other hand on the back
    const U = q > 0 ? "L" : "R", V = q > 0 ? "R" : "L", J = solved(b).J, seat = outOf(b, add(J.pelvis, [0, -0.36, 0]), w([q * 0.12, 0, 1]), 0.13), back = surf(b, pb.hip + 0.98, 180 - q * 24, 0.1);
    reach(a, U, seat.p, { aim: w([-q, 0.04, 0.12]), palm: mul(seat.n, -1), pose: "chest", pole: [1, -0.35, 0.1] }); { const r = within(a, V, { p: back.p, aim: w([q, 0.35, 0.3]), palm: mul(back.n, -1), pose: "chest", pole: [0.9, -0.5, 0] }); reach(a, V, r.p, r); }
    for (const S of ["L", "R"]) { const sd = sdOf(S), g = surf(a, pa.shoulder + 0.04 + 0.14 * smallArm(pb), -sd * (145 - 30 * smallArm(pb)), 0.2 + 0.14 * smallArm(pb)), r = within(b, S, { p: g.p, aim: W(b, [-sd * 0.6, -0.3, 0.75]), palm: mul(g.n, -1), pose: "chest", pole: [0.9, 0.55, 0] }); reach(b, S, r.p, r); }
    return { people: [a, b], solids: [], track: C([0, 0, z]) };
  } };
}
// ---------- pulled along by the wrist
export function pull(o) {
  const A = o.a, B = o.b, pa = A.prop, pb = B.prop, Tb = 0.8, Ta = 1.25, v = o.speed ?? 0.62 * legOf(pa) / Ta * 1.25, dur = (o.cycles ?? 3) * Ta, S = o.hand ?? "R", Q = S === "R" ? "L" : "R", gap = o.gap ?? (pa.ua + pa.fa + pb.ua + pb.fa) * (0.72 + 0.05 * smallArm(pb));
  return { id: "pull", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 90, C = place(o, yaw), tug = Math.sin(TAU * t / Ta), z = v * (t - dur / 2), sd = sdOf(S), zb = z - gap, X = (q) => mv(Ry(yaw), q);
    const a = walker(A, t / Ta, { S: v * Ta, t, yaw, pos: C([0, 0, z]), pitch: 7 + 2 * tug, bend: 6, twist: sd * -16, tw: 0.4, turn: sd * -14, face: face(t, 3, o.face), shift: [0, -0.05, 0.05] }), b = walker(B, t / Tb + 0.2, { S: v * Tb, t, yaw, pos: C([sd * (pa.sw * 0.5 + 0.1) * 0.6, 0, zb]), pitch: -13 - 3 * tug, bend: -2, twist: sdOf(Q) * -14, tw: 0.3, nod: 6, face: face(t, 6, o.faceB), shift: [0, -0.06, -0.12 + 0.05 * tug] });
    const sa = solved(a).J["shoulder" + S], sb = solved(b).J["shoulder" + Q], d = sub(sb, sa), p = add(sa, mul(d, (pa.ua + pa.fa) / (pa.ua + pa.fa + pb.ua + pb.fa))), g = add(p, [0, -0.12, 0]), dir = unit(d);
    const rb = within(b, Q, { p: add(g, mul(dir, -0.2)), aim: add(mul(dir, -1), [0, 0.15, 0]), palm: [0, -1, 0], pose: "relax", pole: [0.2, -0.9, -0.2] }, 0.97); reach(b, Q, rb.p, rb);
    const wb = solved(b).J["wrist" + Q], ra = within(a, S, { p: wb, aim: unit(add(dir, [0, -0.15, 0])), palm: X([-sd * 0.8, -0.4, 0]), pose: "grip", pole: [0.5, -0.8, 0] }, 0.99); reach(a, S, ra.p, ra);
    { const f = hanging(b, S, { fwd: 0.25 + 0.1 * tug, out: 0.24, bend: 0.5 }); void f; }
    return { people: [a, b], solids: [], track: C([0, 0, z - gap / 2]) };
  } };
}
export const PAIR = { handInHand, hugKneel, hugAdults, touch, carry, pull };
void L3;
