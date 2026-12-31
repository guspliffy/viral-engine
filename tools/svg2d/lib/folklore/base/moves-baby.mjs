// Movement base: MOVES FOR A BABY (23 Dec 2026), made for baby Nico (kind "baby"): he cannot stand or walk, so he has his own. They work from every side like moves.mjs.
//   baby       { a, does: "clap" | "reach" | "cry" | "look" }   sits on the floor with his legs apart; claps and laughs, stretches both arms up to be lifted, cries, or finds something on the floor
//   babyCrawl  { a, cycles, speed }                              on hands and knees, head up; track for the camera
//   babyHeld   { a (grown-up), b (baby), walk, side, cry }       sits on a's arm against the shoulder, a's other hand on his tummy; a rocks or walks, the baby looks out into the room
// o.x, o.z, o.yaw turn and place the whole move; o.face / o.faceB = head options
import { add, mul, mv, Ry, lerp } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within } from "./figure.mjs";
import { standing } from "./stand.mjs";
import { faceAt } from "./faces.mjs";
import { blinkAt, soft, blendReach } from "./moves.mjs";
import { walker } from "./moves-pair.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1);

const calm = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f });
// how he sits: the seat on the floor, legs apart and nearly straight, toes up; kick 0..1 lets the feet bob
export function sitPose(P, t, o = {}) {
  const kick = o.kick ?? 0, feet = Object.fromEntries(["L", "R"].map((S) => { const sd = sdOf(S), k = kick * Math.max(0, Math.sin(t * 7 + (sd > 0 ? 0 : 2.2))); return [S, { ball: [sd * (P.hw + 0.4), 0.3 + 0.09 * k, 0.62 + 0.03 * k], planted: false, pitch: -42, yaw: 24 }]; }));
  return { root: [0, 0.33, 0], feet, legPole: [0.9, 0.55, 0.6], pitch: o.pitch ?? 5, bend: o.bend ?? 5, side: o.side ?? 0, roll: 0, head: { nod: -4, ...(o.head ?? {}) }, breath: Math.sin(t * 2.6), breathAmp: 0.014 };
}
export function baby(o) {
  const a = o.a, P = a.prop, does = o.does ?? "clap", dur = o.dur ?? { clap: 5, reach: 4.6, cry: 5.5, look: 5 }[does];
  return { id: "baby", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 0, X = (v) => mv(Ry(yaw), v), on = soft(0.3, 1.1, t) * (1 - soft(dur - 1.0, dur - 0.2, t)), bob = Math.sin(t * TAU * 1.25), q = { kick: 0, head: {} }; let f = calm(t, 11);
    if (does === "clap") { q.kick = 0.7 * on; q.bend = 5 - 6 * on; q.side = 2.5 * Math.sin(t * 3.9) * on; q.head = { nod: -4 - 8 * on + 2 * bob * on, tilt: 4 * Math.sin(t * 2.4) * on }; f = { ...faceAt(a, "happy", t - 0.3, on), ...{ look: [0, -0.1 * on] } }; }
    if (does === "reach") { q.kick = 0.9 * on; q.bend = 5 - 9 * on; q.side = 2 * Math.sin(t * 3.1) * on; q.head = { nod: -4 - 17 * on, tilt: 3 * Math.sin(t * 2) * on }; f = { blink: blinkAt(t, 11), look: [0, -0.5 * on], expr: { from: "smile", to: "happy", u: on } }; }
    if (does === "cry") { f = faceAt(a, "cry", t - 0.3, on); q.kick = 0.4 * on; q.bend = 5 + 5 * on + 3 * f.beat; q.head = { nod: -4 - 6 * on + 5 * f.beat, tilt: 5 * Math.sin(t * 1.2) * on }; f.blink = 0; }
    if (does === "look") { q.bend = 5 + 13 * on; q.side = -5 * on; q.head = { nod: -4 + 20 * on, yaw: 16 * on, tilt: -4 * on }; f = { blink: blinkAt(t, 11), look: [0.3 * on, 0.7 * on], expr: { from: "smile", to: "curious", u: on } }; }
    const st = standing(a, { t, yaw, pos: [o.x ?? 0, 0, o.z ?? 0], face: { ...f, ...o.face }, pose: sitPose(P, t, q) }), s = solved(st), U = (v) => mv(s.Ru, v);
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), lap = { p: add(st.pos, X([sd * 0.44, 0.44, 0.44])), aim: X([sd * 0.2, -0.35, 0.9]), palm: X([0, -1, -0.2]), pose: "relax", pole: [1, -0.2, -0.5] }; let g = null;
      if (does === "clap") { const c = 0.5 + 0.5 * Math.cos((t - 1.1) * TAU * 1.25); g = { p: add(s.J.chest, U([sd * lerp(0.075, 0.4, c), -0.1 + 0.1 * c, 0.6 - 0.12 * c])), aim: U([-sd * 0.1, 0.55, 0.8]), palm: U([-sd, 0, 0.1]), pose: "palm", pole: [1, -0.5, -0.1] }; }
      if (does === "reach") g = { p: add(s.J["shoulder" + S], X([sd * (0.44 + 0.05 * Math.sin(t * 5 + sd)), 0.56 + 0.04 * Math.sin(t * 6.1 + sd), 0.26])), aim: X([sd * 0.4, 0.9, 0.25]), palm: X([-sd * 0.25, 0, 0.9]), pose: "palm", pole: [1, -0.2, -0.2] };
      if (does === "cry") g = { p: add(s.J["shoulder" + S], U([sd * 0.34, -0.12 + 0.07 * (f.beat ?? 0) + 0.03 * Math.sin(t * 9 + sd), 0.42])), aim: U([sd * 0.1, 0.85, 0.4]), palm: U([-sd * 0.4, 0, -0.8]), pose: "fist", pole: [1, -0.6, 0] };
      if (does === "look" && S === "L") g = { p: add(st.pos, X([0.32, 0.12, 0.98])), aim: X([0.1, -0.75, 0.65]), palm: X([0, -0.7, -0.6]), pose: "palm", pole: [1, 0.1, -0.4] };
      const h = within(st, S, lap); if (g) { const w = within(st, S, g); if (on < 1e-3) reach(st, S, h.p, h); else if (on < 1) blendReach(st, S, h, w, on, { arc: 0, via: X([sd * 0.2, 0, 0.12]) }); else reach(st, S, w.p, w); } else reach(st, S, h.p, h);
    }
    return { people: [st], solids: [] };
  } };
}
// diagonal pairs: right hand with left knee; the hand that moves is lifted a little
export function babyCrawl(o) {
  const a = o.a, P = a.prop, T = o.T ?? 1.0, S = 0.52, cyc = o.cycles ?? 4, dur = cyc * T, hipY = 0.53;
  return { id: "babyCrawl", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 0, X = (v) => mv(Ry(yaw), v), pos = add([o.x ?? 0, 0, o.z ?? 0], X([0, 0, S * (t / T - cyc / 2)])), step = (ph) => { const u = ((ph % 1) + 1) % 1; return u < 0.58 ? { z: S * 0.58 * (0.5 - u / 0.58), y: 0, on: true } : { z: S * 0.58 * (-0.5 + soft(0, 1, (u - 0.58) / 0.42)), y: Math.sin(Math.PI * (u - 0.58) / 0.42), on: false }; };
    const feet = {}, w = Math.sin(TAU * t / T); for (const q of ["L", "R"]) { const sd = sdOf(q), k = step(t / T + (sd > 0 ? 0 : 0.5)); feet[q] = { ball: [sd * (P.hw + 0.1), 0.1 + 0.03 * k.y, -0.72 + k.z], planted: false, pitch: 140 }; }
    const st = standing(a, { t, yaw, pos, face: calm(t, 12, o.face), pose: { root: [0.03 * w, hipY + 0.012 * Math.cos(2 * TAU * t / T), -0.28], feet, legPole: [0.25, -0.9, 1], pitch: 70, bend: 7, side: 3 * w, roll: 0, twist: 0, head: { nod: -64 + 2 * Math.cos(2 * TAU * t / T), yaw: 4 * w, tilt: 3 * w }, breath: 0, breathAmp: 0 } }), s = solved(st);
    for (const q of ["L", "R"]) { const sd = sdOf(q), k = step(t / T + (sd > 0 ? 0.5 : 0)), c = [s.J["shoulder" + q][0], 0, s.J["shoulder" + q][2]]; reach(st, q, add(c, X([sd * 0.05, 0.06 + 0.1 * k.y, 0.12 + k.z])), { pose: "palm", aim: X([-sd * 0.15, -0.25 - 0.4 * k.y, 1]), palm: [0, -1, 0], pole: [0.75, 0.1, -0.8] }); }
    return { people: [st], solids: [], track: pos };
  } };
}
export function babyHeld(o) {
  const A = o.a, B = o.b, pa = A.prop, pb = B.prop, T = 1.2, S0 = 1.0 * (pa.hip - pa.ankle), dur = o.walk ? 3 * T : 5, q = o.side === "R" ? -1 : 1;
  return { id: "babyHeld", fast: true, dur, at(t) {
    const yaw = o.yaw ?? 0, X = (v) => mv(Ry(yaw), v), C = (v) => add([o.x ?? 0, 0, o.z ?? 0], X(v)), z = o.walk ? S0 / T * (t - dur / 2) : 0, ph = t / T, rock = o.walk ? 0 : Math.sin(t * 1.7), base = { t, yaw, pos: C([0, 0, z]), face: calm(t, 3, { look: [0.35 * q, 0.35], ...o.face }) };
    const a = o.walk ? walker(A, ph, { ...base, S: S0, pitch: -3, bend: -2, tw: 0.3, side: q * 2, shift: [0, 0, 0], arms: 0 }) : standing(A, { ...base, stance: pa.hw * 1.5, pose: { root: [0.07 * rock, pa.hip - 0.02, 0], roll: 1.4 * rock, pitch: -2, bend: -2, side: q * 2 - rock, head: { tilt: q * -5, nod: 7, yaw: q * 14 }, breath: Math.sin(t * 1.8), breathAmp: 0.02 } });
    const s = solved(a), U = (v) => mv(s.Ru, v), ch = A.rings[Math.round(A.rings.length * 0.6)].d, f = o.cry ? faceAt(B, "cry", t, soft(0.2, 1, t)) : calm(t, 6);
    // he sits upright on the forearm, his side against the chest, turned half out into the room
    const turnB = q * (o.turn ?? -62), seatP = add(s.J.chest, U([q * 0.36, 0, ch + 0.3])), bpos = [seatP[0], seatP[1] - pb.hip - 0.52, seatP[2]], bob = 0.03 * Math.sin(TAU * (o.walk ? 2 * ph : t * 0.5));
    const b = standing(B, { t, yaw: yaw + turnB, pos: bpos, face: { ...f, ...o.faceB }, pose: { ...sitPose(pb, t), root: [0, pb.hip, 0], feet: Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * (pb.hw + 0.1), pb.hip - 0.5 + bob * sdOf(S), 0.5], planted: false, pitch: 20 }])), legPole: [0.35, 0.6, 1], pitch: 2, bend: 2 + 3 * (f.beat ?? 0), side: q * 5, head: { nod: 0, tilt: q * 5, yaw: q * 6 } } });
    a.braidSide ??= "back";   // long hair lies on her back, out of the way of baby and hands
    const N = q > 0 ? "L" : "R", V = q > 0 ? "R" : "L", J = solved(b).J, under = add(J.pelvis, [0, -0.52, 0]);
    reach(a, N, add(under, X([q * 0.02, 0.02, -0.08])), { aim: X([-q * 0.95, 0.05, 0.2]), palm: [0, 1, 0], pose: "chest", pole: [1, -0.5, -0.25] });
    { const c = surf(b, pb.hip + 0.44, q * 6, 0.07), r = within(a, V, { p: c.p, aim: mv(Ry(yaw + turnB), [q, 0.25, 0.1]), palm: mul(c.n, -1), pose: "chest", pole: [0.9, -0.7, 0.3] }); reach(a, V, r.p, r); }
    // his inner hand holds on to the clothes, the outer one rests or shakes
    for (const S of ["L", "R"]) { const sd = sdOf(S), Ub = (v) => mv(solved(b).Ru, v); const r = within(b, S, { p: add(J["shoulder" + S], Ub([sd * 0.1, o.cry ? -0.05 + 0.06 * (f.beat ?? 0) : -0.3, 0.44])), aim: Ub([-sd * 0.15, o.cry ? 0.8 : 0.1, 0.8]), palm: Ub([-sd * 0.6, -0.6, 0]), pose: o.cry ? "fist" : "relax", pole: [0.8, -0.8, 0] }); reach(b, S, r.p, r); }
    return { people: [a, b], solids: [], track: C([0, 0, z]) };
  } };
}
export const BABY = { baby, babyCrawl, babyHeld };
