// Movement base: THE MOVES OF COME TOMORROW (Nale Ba, P1, 23 Dec 2026). Built from joints and contacts like moves.mjs; tuned for Asha, Ravi and Mom of people/nale-ba.mjs.
// ============================== USAGE ==============================
//   import { NB_MOVES } from "./folklore/base/moves-nale-ba.mjs";   const m = NB_MOVES.holdMouth({ a: asha, b: ravi });  once
//   per frame: const f = m.at(t), cam = camAt(f.people[0], NP.VIEWS.CUT.people.asha, { yaw: m.view }); svg += scene(f.people, f.solids, cam).svg      (camAt: people/nale-ba.mjs)
//   m.dur seconds; after it the last pose simply lives on (breath, eyes), so t may run past m.dur.  m.view = the camera yaw the move was made for.  Times below are seconds of the move: remap t as the shot needs.
//   f.at = every contact point, WORLD hh: cam.px(f.at.x) -> [screen x, y, depth]. The same names are options, given in the move's OWN floor frame ([x to their left, y up, z in front of them]; o.x, o.z, o.yaw place it).
//   o.face / o.faceB = { expr, look, talk, blink, tear } laid over the acting of the move, or a function t -> the same.   f.people = [a, b]
//
//   holdMouth  (1)   { a, b, wall: -.36, look: deg }        a behind b, back to the wall plane z = wall, right hand over his mouth, left hand lies on his far shoulder; both listen toward their right, he looks up.  at: mouth, handMouth, wall
//   earOn      (8, 23A) { a, side: "R" | "L", wall: .6, knock: s | null }   ear and cheek on the wall plane x = +-wall at THEIR side `side`, that hand flat on it. Ear arrives at 0.45.  at: ear, hand, wall
//   foreheadOn (14)  { a, wall: .8, beat: s per beat, hand }     forehead on the plane z = wall, one hand flat on it, a finger of the other beats time.  at: forehead, hand, tip
//   liftBar    (15, 25) { a, y: 3.79, z, grip: .3, lift(t) -> hh }   two hands under a bar. default lift: sticks, a hand's breadth, again.  at: bar (its middle, already lifted), handL, handR, lift
//   throwOn    (16)  { a, y, z: .52, up: .5, from: -1.5, hit: .3 }    flies in from her right (4 f), both forearms slam the bar from y + up down to y.  at: bar, lift, armL, armR
//   brace      (22)  { a, y, z: .92, follow(t) -> -1..1 }     both hands flat on the bar, waits; eyes, then head follow a sound along the wood.  at: bar, handL, handR
//   catchBack  (21)  { a, b, hit: .7 }                       b runs forward, a catches him from behind at `hit`: ONE arm round his chest, the other hand on his left shoulder; he pulls, then gives in.  at: chest, shoulder
//   tug        (23A) { a, b, wall: .6, shush: 1.7 }           a = earOn on her LEFT side; b pulls her right sleeve, points down; at `shush` she lays that hand over his lips. He stands 0.85 hh to her right: with her head at x 430 (BRACE) he is half out of the frame, put her at x 560 or more.  at: ear, sleeve, tip, lips
//   bedKiss    (11)  { a, h1, h2, walk: [p0, p1], times }      Mom on the bed's edge: kiss on h1 (0.4-1.3), sits up, fingers walk p0 -> p1 (1.6-2.9), kiss on h2 (3.1-3.9), strokes both (4.2-).  at: mouth, tip, h1, h2
//   tie        (12B) { a, b, ribbon: true, pull: .9, lay: 1.3 }   both lie side by side, SEEN FROM ABOVE = from the front (put a sheet over everything below at.sheet; for the bed of 11 rotate the group). a ties the loop, lays her hand on his, shuts her eyes.
//                     ribbon: false = they only lie and listen (11).  at: loop (middle of both wrists), wristA, wristB, end (what her fingers pull), sheet (y line)
//   umbrellaWalk (19) { a, turn: 1.5, hand }                  walks, stops at `turn`, looks back over her shoulder with one hand up (1.1 s), goes on.  at: grip (on the shaft), shaft (unit vector up the umbrella), track
//   chalkTeach (10)  { a, b, from, to, turn: 1.5, tap: 2.6 }   Mom writes on the door plane z = 0 (from -> to), turns to b, taps his / her nose with the chalk at `tap`; b nods.  at: chalk (tip), nose, door
//   runIn      (26)  { a, from: 3, time: 1.15 }                 from behind: runs forward into open arms and ends exactly in hugBack at t = 0.  o.braid "back" is set.  at: as hugBack
//   hugBack    (27)  { a, gap: .62, side: "R" | "L", close: .55 }   arms round somebody YOU draw at z = gap; head in profile on that shoulder (R = screen right from behind).  at: back (middle), spine [6 points, waist -> neck], neck, cheek, handL, handR
//   horror     (27)  { a, at: .3 }                             one step back, both hands to the mouth.  at: mouth
//   proud      (18)  { a, n: 0..3, every: .75 }                four held poses: 0 worried, arms down | 1 arms folded | 2 arms folded, chin up | 3 hands on the hips, a grin. n left out = the next one every `every` s.
// ===================================================================
import { add, sub, mul, unit, len, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within } from "./figure.mjs";
import { standing } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach, steps } from "./moves.mjs";
import { walker } from "./moves-pair.mjs";
import { walkPose } from "./moves-ground.mjs";
import { place, hump } from "./moves-things.mjs";
import { FEEL } from "./moves-feel.mjs";
import { swinging } from "./swing.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" }, SIDES = ["L", "R"], L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const BAR = 3.79;   // 1.0 m in Asha's heads
const Hp = (st, v) => { const s = solved(st); return add(s.J.head, mv(s.Rh, mul(v, st.P.headSize ?? 1))); }, Hd = (st, v) => mv(solved(st).Rh, v), W = (st, v) => mv(Ry(st.yaw), v), J = (st) => solved(st).J;
const pop = (a, t) => { const u = clamp((t - a) / 0.3); return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u ** 0.55); };   // a start: up in 2-3 f, down slowly
const back = (a, b, t, k = 0.08) => { const u = soft(a, b, t); return u + k * hump((t - b) / 0.35); };   // arrives with one small overshoot
// uneven little life: the eyes and head of somebody who holds still
const drift = (t, s) => 0.6 * Math.sin(t * 0.9 + s) + 0.4 * Math.sin(t * 1.7 + 2.1 * s);
const faceOf = (o, k, t, seed, act) => { const f = o[k], g = typeof f === "function" ? f(t) : f ?? {}; return { blink: Math.max(blinkAt(t, seed), act?.blink ?? 0), look: [0, 0], ...act, ...g, ...(g.blink === undefined && act?.blink ? { blink: Math.max(act.blink, blinkAt(t, seed)) } : {}) }; };
const go = (st, S, A, B, u, o) => { const r = B.free === false ? B : within(st, S, B); if (u <= 0) reach(st, S, A.p, A); else if (u < 1) blendReach(st, S, A, r, u, { arc: 0, ...o }); else reach(st, S, r.p, r); };
const rootOf = (P, y = 0, x = 0, z = 0) => [x, P.hip - 0.014 + y, z];
const move = (id, view, o, at, q = {}) => ({ id, view, fast: true, dur: q.dur ?? 4, ...q, at });

// ---------- 1
function holdMouth(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, wall = o.wall ?? -0.36, lk = o.look ?? -34, bx = 0.44, bz = 0.68;
  return move("holdMouth", 24, o, (t) => {
    const { yaw, X, C } = place(o), br = Math.sin(t * 2.1) * 0.6, tr = 0.004 * Math.sin(t * 29), e = 0.5 * drift(t, 1), A = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: pa.hw * 1.35, face: faceOf(o, "face", t, 1, { expr: "hushFear", look: [-0.7 + 0.12 * e, 0.05] }), pose: { root: rootOf(pa, -0.03, 0, 0.02), pitch: 2, bend: 3, head: { yaw: lk + 3 * e, nod: 3, tilt: 5 }, breath: br, breathAmp: 0.014, breathSh: 0.05 + 0.012 * br } });
    const B = standing(b, { t, yaw: yaw + 4, pos: C([bx, 0, bz]), stance: pb.hw * 1.25, face: faceOf(o, "faceB", t, 4, { expr: { name: "startled", bi: 0.075, bo: -0.02, open: 1.3 }, look: [-0.72 + 0.1 * drift(t, 3), -0.6] }), pose: { root: rootOf(pb, -0.02, tr, -0.03), pitch: -3, bend: -1, head: { yaw: lk * 0.42 + 2 * drift(t - 0.12, 1), nod: -5, tilt: 3 }, breath: Math.sin(t * 3.1), breathAmp: 0.018 }, L: { out: 0.09, fwd: 0.14, bend: 0.7 }, R: { out: 0.06, fwd: 0.34, bend: 0.8 } });
    const m = Hp(B, [-0.02, -0.3, 0.5]), sh = add(J(B).shoulderL, X([0.02, 0.17, 0.2])); reach(A, "R", add(m, [0, tr, 0]), { aim: Hd(B, [1, 0.2, 0.1]), palm: Hd(B, [0, 0, -1]), pose: "cover", to: "hold", u: 0.85, pole: [0.95, -0.75, 0.15] });   // a short cupped hand, the thumb along his cheek
    const l = within(A, "L", { p: sh, aim: X([-0.35, -0.75, 0.55]), palm: X([-0.35, -0.5, -0.8]), pose: "chest", to: "hold", u: 0.7, pole: [1, -0.75, -0.3] }); reach(A, "L", l.p, l);
    return { people: [A, B], solids: [], at: { mouth: m, handMouth: m, shoulder: sh, wall: C([0, 0, wall]) } };
  });
}
// ---------- 8, 23A: the ear lies exactly on the plane, whatever the body does
function earPose(o, t, q = {}) {
  const a = o.a, P = a.prop, S = o.side ?? "R", sd = sdOf(S), wall = sd * (o.wall ?? 0.6), { yaw, X, C } = place(o), on1 = back(0, 0.45, t, 0.05), kn1 = o.knock != null ? pop(o.knock, t) : 0, e1 = drift(t, 2), t1 = t, turn = sd * (o.turn ?? 26), z = o.zBody ?? 0;
  const make = (px, dx = 0, on = on1, kn = kn1, e = e1, t = t1) => { const dr = mv(Ry(-turn), [dx, 0, 0]), st = standing(a, { t, yaw: yaw + turn, pos: add(C([0, 0, 0]), X([px, 0, z])), stance: P.hw * 1.5, face: q.face, pose: { root: rootOf(P, -0.05 * on, dr[0], dr[2]), side: sd * 7 * on, pitch: 3 * on, bend: 5 * on, head: { yaw: -turn * 1.06 * on - sd * 2 * e, tilt: sd * (9 * on - 6 * kn), nod: 5 * on + 1.5 * e }, breath: Math.sin(t * 1.7), breathAmp: 0.016, ...(q.pose ?? {}) } }); return st; };
  const ear = [sd * 0.43, -0.14, -0.03], loc = (st) => mv(Ry(-yaw), sub(Hp(st, ear), C([0, 0, 0])))[0], px = wall - loc(make(0, 0, 1, 0, 0, 1)) - sd * 0.1, dx = wall - loc(make(px)), st = make(px, dx * clamp(on1) - sd * 0.09 * kn1);
  const sh = mv(Ry(-yaw), sub(J(st)["shoulder" + S], C([0, 0, 0]))), hand = C([wall - sd * 0.035, sh[1] + 0.34, sh[2] + (a.kind === "child" ? 0.46 : 0.6)]), h = { p: hand, aim: X([0, 0.95, 0.3]), palm: X([sd, 0, 0]), pose: "palm", pole: [0.1, -1, 0.25] };
  go(st, S, hanging(st, S), h, soft(0.05, 0.5, t), { via: X([-sd * 0.05, 0, 0.35]), aimVia: X([0, 0, 0.8]) });
  return { st, sd, S, X, C, yaw, at: { ear: Hp(st, ear), hand, wall: C([wall, sh[1], 0]) } };
}
const earOn = (o) => move("earOn", (o.side ?? "R") === "R" ? 14 : -14, o, (t) => { const kn = o.knock != null && t > o.knock, q = earPose(o, t, { face: faceOf(o, "face", t, 4, { expr: kn ? { from: "startled", to: "hope", u: soft(o.knock + 0.2, o.knock + 0.6, t) } : "listening", look: [0.5 * drift(t * 0.8, 5), -0.15] }) }); return { people: [q.st], solids: [], at: q.at }; });
// ---------- 14
function foreheadOn(o) {
  const a = o.a, P = a.prop, wall = o.wall ?? 0.8, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], T = o.beat ?? 0.5;
  return move("foreheadOn", -78, o, (t) => {
    const { yaw, X, C } = place(o), on1 = back(0, 0.4, t, 0.04), t1 = t, b1 = Math.max(0, Math.sin(TAU * t / T)) ** 2 * soft(0.3, 0.6, t), make = (z, dz = 0, on = on1, b = b1, t = t1) => standing(a, { t, yaw, pos: C([0, 0, z]), stance: P.hw * 1.3, face: faceOf(o, "face", t, 4, { expr: "proud", look: [0.1, 0.1] }), pose: { root: rootOf(P, -0.02, 0, -0.06 * on + dz), pitch: 6 * on, bend: 7 * on, head: { nod: 6 * on + 1.2 * b, yaw: 0, tilt: 2 * Math.sin(TAU * t / (T * 4)) }, breath: Math.sin(t * 2.3), breathAmp: 0.02 } });
    const f = [0, 0.17, 0.455], at = (st) => mv(Ry(-yaw), sub(Hp(st, f), C([0, 0, 0])))[2], pz = wall - at(make(0, 0, 1, 0, 0)) - 0.1, st = make(pz, (wall - at(make(pz))) * clamp(on1)), b = b1, sh = mv(Ry(-yaw), sub(J(st)["shoulder" + Q], C([0, 0, 0])));
    const hand = C([sh[0] - sd * 0.12, sh[1] + 0.12, wall - 0.035]); go(st, Q, hanging(st, Q), { p: hand, aim: X([0, 0.95, 0.2]), palm: X([0, 0, 1]), pose: "palm", pole: [0.75, -1, 0] }, soft(0.02, 0.55, t), { via: X([-sd * 0.1, 0, -0.1]), aimVia: X([0, 0, 0.7]) });
    const tip = add(J(st)["shoulder" + S], X([sd * 0.2, 0.2 - 0.13 * b, 0.42])), r = { p: tip, aim: X([-sd * 0.1, 0.86 - 0.7 * b, 0.5 + 0.3 * b]), palm: X([-sd * 0.8, 0, 0.3]), pose: "pointUp", pole: [0.7, -1, -0.1] }; go(st, S, hanging(st, S), r, soft(0.15, 0.6, t), { via: X([sd * 0.15, 0, 0]), aimVia: X([0, 0, 0.6]) });
    return { people: [st], solids: [], at: { forehead: Hp(st, f), hand, tip, wall: C([0, sh[1], wall]) } };
  });
}
// ---------- 15, 25
const LIFT = (t) => 0.02 * hump((t - 0.35) / 0.3) + 0.17 * soft(0.75, 1.05, t) + 0.02 * hump((t - 1.25) / 0.2) + 0.3 * soft(1.55, 1.95, t);
function liftBar(o) {
  const a = o.a, P = a.prop, small = P.shoulder < 3.2, y = o.y ?? BAR, z = o.z ?? (small ? 0.5 : 0.78), g = o.grip ?? (small ? 0.26 : 0.32), lift = o.lift ?? ((t) => LIFT(t - 0.25));
  return move("liftBar", 26, o, (t) => {
    const { yaw, X, C } = place(o), l = lift(t), dv = clamp((lift(t + 0.05) - lift(t - 0.05)) / 0.1 / 0.6), toe = small ? soft(0.02, 0.3, l) : 0, st0 = clamp(1 - l / 0.12), tr = 0.006 * Math.sin(t * 33) * (l > 0.01 ? 1 : 0.4), up = 26 * toe, dip = -0.1 * st0 * soft(0, 0.35, t) + (small ? 0.18 * toe : 0.03 * l);
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.6, face: faceOf(o, "face", t, 4, { expr: small ? { name: "serious", open: 0.8, press: 1, kn: 0.012, bi: 0.02 } : { name: "thinking", press: 1 }, look: [0, -0.5] }), pose: { root: rootOf(P, dip, tr, -0.02), pitch: 2, bend: small ? -5 : 1 - 3 * dv, feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.6, 0, 0.47 * P.foot], yaw: sdOf(S) * 10, planted: true, pitch: up }])), head: { nod: small ? -22 : -6, tilt: 2 * drift(t, 3) }, breath: Math.sin(t * 2.4), breathAmp: 0.02 } });
    const at = { bar: C([0, y + l, z]), lift: l }; for (const S of SIDES) { const sd = sdOf(S), p = C([sd * g, y + l - 0.115, z]); at["hand" + S] = p; const r = { p, aim: X([-sd * 0.12, 0.35, 0.9]), palm: X([0, 0.92, -0.3]), pose: "palm", pole: [0.8, -1, -0.1] }; go(st, S, hanging(st, S), r, o.on ? 1 : soft(0, 0.68, t), { via: X([sd * 0.16, -0.05, 0.12]) }); }
    return { people: [st], solids: [], at };
  });
}
// ---------- 16
function throwOn(o) {
  const a = o.a, P = a.prop, y = o.y ?? BAR, z = o.z ?? 0.95, hit = o.hit ?? 0.3, x0 = o.from ?? -1.5, up = o.up ?? 0.5;
  return move("throwOn", 22, o, (t) => {
    const { yaw, X, C } = place(o), fl = clamp((t - hit + 0.134) / 0.134), u = fl * fl * (3 - 2 * fl), bang = hump((t - hit) / 0.22) * (t > hit ? 1 : 0), press = soft(hit, hit + 0.12, t), sob = Math.sin((t - hit) * 7) * press, l = up * (1 - soft(hit - 0.05, hit + 0.035, t)) + 0.05 * hump((t - hit - 0.04) / 0.12), wind = soft(0, hit - 0.13, t) * (1 - u);
    const x = lerp(x0 - 0.12 * wind, 0, u), air = hump(fl), st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 1, { expr: t < hit - 0.06 ? "hushFear" : { name: "shout", mo: 0.05 + 0.1 * clamp(1 - (t - hit - 1.2) * 2) }, blink: t > hit ? 1 : 0 }), pose: { root: rootOf(P, -0.1 * wind + 0.08 * air + 0.15 * press - 0.05 * bang, x, 0), pitch: 9 * u, bend: 6 * u + 3 * bang + 1.2 * sob, side: 16 * hump(u) + 4 * press, twist: 14 * (1 - press) * u, head: { nod: -9 * press + 12 * bang, yaw: 14 * (1 - u), tilt: 6 * press }, legPole: [0.15, 0, 1], feet: Object.fromEntries(SIDES.map((S) => { const sd = sdOf(S), v = clamp(u * 1.15 - (S === "R" ? 0.15 : 0)); return [S, { ball: [lerp(x0, 0, v) + sd * P.hw * 1.7, 0.2 * hump(v), 0.47 * P.foot + (S === "R" ? -0.3 : -0.02) * v], yaw: sd * 12, planted: v <= 0 || v >= 1, pitch: 24 * v + (S === "R" ? 6 * v : 0) }]; })), breath: Math.sin(t * 6), breathAmp: 0.02 } });
    const at = { bar: C([0, y + l, z]), lift: l }; for (const S of SIDES) { const sd = sdOf(S), p = C([sd * (S === "R" ? -0.1 : -0.02), y + l + (S === "R" ? 0.16 : 0.11), z + (S === "R" ? -0.07 : 0.07)]); at["arm" + S] = p; const r = { p, aim: X([-sd, 0.02, 0.12]), palm: X([0, -1, 0.1]), pose: "fist", pole: [1, 0.35, -0.1] }; go(st, S, hanging(st, S, { fwd: 0.3, out: 0.2, bend: 1 }), r, soft(hit - 0.2, hit, t), { via: X([sd * 0.3, 0.3, 0]) }); }
    return { people: [st], solids: [], at };
  });
}
// ---------- 22
function brace(o) {
  const a = o.a, P = a.prop, y = o.y ?? BAR, z = o.z ?? 0.92, g = o.grip ?? 0.36, fol = o.follow ?? ((t) => lerp(-0.85, 0.85, soft(1.2, 3.9, t) * 0.55 + 0.45 * soft(1.6, 2.4, t)) * soft(0.9, 1.4, t));
  return move("brace", 34, o, (t) => {
    const { yaw, X, C } = place(o), e = fol(t), hd = fol(t - 0.12), hold = soft(0.8, 1.1, t), br = Math.sin(t * 2.6) * lerp(1, 0.12, hold), tr = 0.004 * Math.sin(t * 31), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.5, face: faceOf(o, "face", t, 1, { expr: { from: "worried", to: "listening", u: hold }, look: [e, 0.05] }), pose: { root: rootOf(P, -0.04, tr, 0.02), pitch: 5, bend: 5, twist: 5 * hd, head: { yaw: 16 * hd, nod: -2, tilt: 3 * hd }, breath: br, breathAmp: 0.022, breathSh: 0.03 + 0.02 * br } });
    const at = { bar: C([0, y, z]) }; for (const S of SIDES) { const sd = sdOf(S), p = C([sd * g + tr, y + 0.02, z - 0.13]); at["hand" + S] = p; const r = { p, aim: X([-sd * 0.12, 0.97, 0.25]), palm: X([0, 0, 1]), pose: "palm", pole: [0.75, -1, -0.15] }; if (o.on === false) go(st, S, hanging(st, S), r, soft(0, 0.4, t)); else { const w = within(st, S, r); reach(st, S, w.p, w); } }
    return { people: [st], solids: [], at };
  });
}
// ---------- 21
function catchBack(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, hit = o.hit ?? 0.7;
  return move("catchBack", 32, o, (t) => {
    const { yaw, X, C } = place(o), u = clamp((t + 0.35) / (hit + 0.35)), stop = soft(hit - 0.12, hit + 0.18, t), jerk = hump((t - hit) / 0.35), pull = Math.max(0, Math.sin((t - hit) * 5.2)) * stop * (1 - soft(hit + 1.0, hit + 1.9, t)), give = soft(hit + 1.1, hit + 1.9, t), n = 3;
    const run = steps(pb, -1.7, 0.33, n, u), dash = steps(pa, -2.3, 0, n, clamp(u * 1.02)), hop = 0.05 * Math.abs(Math.sin(u * Math.PI * n)) * (1 - stop);
    const B = standing(b, { t, yaw, pos: C([0.05, 0, 0]), face: faceOf(o, "faceB", t, 4, { expr: { from: "hope", to: "sad", u: give }, look: [0, -0.1] }), pose: { root: rootOf(pb, -0.02 + hop, 0, run.z + 0.02 * pull - 0.08 * jerk), feet: run.feet, pitch: 9 * (1 - stop) + 3 * stop * (1 - give) + 3 * pull, bend: 3 + 9 * jerk, head: { nod: -8 + 12 * jerk + 8 * give, yaw: 3 * drift(t, 4) }, breath: Math.sin(t * 5), breathAmp: 0.02, legPole: [0.1, 0, 1] } });
    const A = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 1, { expr: { from: "hushFear", to: "doubt", u: soft(hit + 0.3, hit + 1.2, t) }, look: [0, -0.05] }), pose: { root: rootOf(pa, -0.05 - 0.18 * stop + hop, -0.3 * stop, dash.z - 0.06 * jerk - 0.02 * pull), feet: dash.feet, pitch: 8 - 9 * stop - 3 * pull, bend: 6 + 5 * stop, head: { nod: -3 * stop, yaw: 4 * drift(t, 1), tilt: -4 * stop }, breath: Math.sin(t * 4), breathAmp: 0.02, legPole: [0.12, 0, 1] } });
    // ONE arm comes round his chest from his right, over his upper arm, which stays pinned; his other arm still reaches for the door; her other hand holds his left shoulder from behind
    const at = {}, g = surf(B, pb.shoulder - 0.2, 10, 0.14), sL = add(J(B).shoulderL, X([0.02, 0.22, -0.02])); at.chest = g.p; at.shoulder = sL;
    for (const S of SIDES) { const sd = sdOf(S), h = { p: add(J(A)["shoulder" + S], X([sd * (S === "L" ? 0.4 : 0.26), -0.26, 0.9])), aim: X([0, 0, 1]), palm: X([-sd, 0, 0]), pose: "palm", pole: [1, -0.4, 0] }, r = S === "R" ? { p: g.p, aim: X([0.98, 0.1, 0.12]), palm: X([0, 0, -1]), pose: "chest", to: "hold", u: 0.5, pole: [1, 0.2, 0.2] } : { p: sL, aim: X([-0.25, -0.35, 0.9]), palm: X([-0.2, -0.95, -0.2]), pose: "chest", to: "hold", u: 0.6, pole: [1, -0.6, -0.4] }, w = soft(0, hit * 0.8, t);
      if (stop <= 0) go(A, S, hanging(A, S), h, w); else go(A, S, within(A, S, h), r, stop, { via: X([sd * 0.25, 0.05, 0]) });
      const q = add(J(B)["shoulder" + S], X([sd * (S === "R" ? 0 : 0.05 + 0.16 * stop), (S === "R" ? -0.3 * stop : 0) + lerp(-0.42, -0.72, soft(hit - 0.1, hit + 0.1, t)) - (S === "R" ? 0 : 0.12 * give) + 0.05 * pull * (S === "L" ? 1 : 0.6), lerp(0.8, 0.62, stop) - 0.12 * give + (S === "L" ? 0.1 : 0.03) * pull])), k = { p: q, aim: X([-sd * 0.12, lerp(0.15, -0.3, give), 1]), palm: X([-sd * 0.85, -0.5, 0]), pose: "relax", to: "palm", u: 1 - give, pole: [0.12, -1, -0.5] }; go(B, S, hanging(B, S), k, soft(hit - 0.4, hit, t)); }
    return { people: [A, B], solids: [], at };
  });
}
// ---------- 23A
function tug(o) {
  const { a, b } = o, pb = b.prop, sh0 = o.shush ?? 1.7;
  return move("tug", 12, o, (t) => {
    const T1 = sh0, u = soft(T1, T1 + 0.62, t), dn = soft(-0.45, 0.45, Math.sin(t * TAU / 1.5 + 0.4)), pl = Math.max(0, Math.sin((t - 0.2) * TAU * 1.5)) * (1 - soft(T1 - 0.3, T1, t)) * soft(0.1, 0.3, t), q = earPose({ ...o, side: "L" }, t + 1, { face: faceOf(o, "face", t, 1, { expr: "listening", look: [0.3 + 0.3 * drift(t, 2), 0.05] }), pose: {} }), A = q.st, { X, C, yaw } = q;
    const sh = mv(Ry(-yaw), sub(J(A).shoulderR, C([0, 0, 0]))), B = standing(b, { t, yaw: yaw + 52, pos: add(C([0, 0, 0]), X([sh[0] - 0.84, 0, sh[2] + 0.18])), stance: pb.hw * 1.4, face: faceOf(o, "faceB", t, 4, { expr: { from: "startled", to: "serious", u: u }, look: [0.3 * (1 - u), lerp(-0.4, lerp(-0.4, 0.7, dn), 1 - u)] }), pose: { root: rootOf(pb, -0.02 - 0.03 * pl, 0, 0), pitch: -4 * pl, bend: 2, head: { nod: lerp(lerp(-13, 9, dn), -10, u), yaw: 6, tilt: 3 }, breath: Math.sin(t * 3), breathAmp: 0.02 } });
    // her right arm hangs, he has the hem of the sleeve; then it comes round and lies flat over his lips
    const hA = hanging(A, "R", { fwd: 0.1, out: 0.02 + 0.14 * pl, bend: 0.5 + 0.5 * pl, swing: 40 }), lips = Hp(B, [0, -0.28, 0.48]); go(A, "R", hA, { p: lips, aim: unit(add(Hd(B, [0.55, 0.45, 0]), [0, 0.1, 0])), palm: Hd(B, [0, 0, -1]), pose: "cover", to: "hold", u: 0.5, pole: [0.9, -0.6, 0.4] }, u, { via: X([0.2, 0.2, 0.4]) });
    const s = J(A), sl = add(L3(s.shoulderR, s.elbowR, 0.66), X([-0.3 - 0.05 * pl, -0.05, 0.2])), rs = { p: sl, aim: X([0.8, 0.35, 0]), palm: X([0.2, 0.2, -1]), pose: "grip", pole: [0.5, -1, 0] }; go(B, "L", rs, { ...hanging(B, "L", { fwd: 0.02, out: 0.0, bend: 0.5 }), free: false }, soft(T1 - 0.85, T1 - 0.1, t), { via: W(B, [0.05, 0, 0.3]) });   // he lets go, the arm drops, before her arm comes: two arms never cross
    const tip = add(J(B).shoulderR, X([0.08, -0.72 - 0.05 * Math.sin(t * 9) * (1 - u), 0.55])); go(B, "R", hanging(B, "R"), { p: tip, aim: X([0.12, -0.95, 0.28]), palm: X([0.6, 0, -0.6]), pose: "pointUp", pole: [0.75, -0.3, -0.4] }, soft(0.25, 0.6, t) * (1 - soft(T1 + 0.5, T1 + 1.1, t)), { via: X([-0.1, 0, 0.1]) });
    return { people: [A, B], solids: [], at: { ...q.at, sleeve: sl, tip, lips } };
  });
}
// ---------- 11: she bends until her lips lie on the given point
function bedKiss(o) {
  const a = o.a, P = a.prop, seat = o.seat ?? P.knee * 0.98, hipY = seat + 0.33, zs = -(P.thigh * 0.94), yh = hipY + P.head - P.hip, h1 = o.h1 ?? [0.62, yh - 1.0, zs + 1.25], h2 = o.h2 ?? [1.15, yh - 1.25, zs + 1.75], [p0, p1] = o.walk ?? [add(h1, [-0.1, -1.1, 0.25]), add(h2, [-0.1, -0.22, 0.2])];
  const feet = Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.35, 0, 0.47 * P.foot], planted: true, yaw: sdOf(S) * 10 }])), K = ["side", "pitch", "bend", "twist", "yaw", "nod", "tilt"], poseOf = (v) => ({ root: [0, hipY, zs], feet, side: v[0], pitch: v[1], bend: v[2], twist: v[3], legPole: [0.15, 0.4, 1], head: { yaw: v[4], nod: v[5], tilt: v[6] } });
  const mouth = (st) => Hp(st, [0, -0.3, 0.44]), UP = [3, 3, 4, 12, 16, 6, 2], fit = (g, v0) => { const v = v0.slice(), lim = [[0, 46], [0, 40], [0, 34], [0, 48], [-10, 50], [-6, 34], [-10, 22]], E = (q) => { const st = { P: a, pos: [0, 0, 0], yaw: 0, pose: { ...poseOf(q), hands: {} } }; return len(sub(mouth(st), g)) + 0.0006 * q.reduce((m, x, i) => m + Math.abs(x - v0[i]), 0); }; let s = 12, e = E(v); while (s > 0.2) { let hitIt = false; for (let i = 0; i < v.length; i++) for (const d of [s, -s]) { const w = v.slice(); w[i] = clamp(w[i] + d, ...lim[i]); const f = E(w); if (f < e - 1e-6) { e = f; v.splice(0, v.length, ...w); hitIt = true; } } if (!hitIt) s /= 2; } return v; };
  const K1 = fit(h1, [18, 14, 14, 26, 14, 16, 4]), K2 = fit(h2, [32, 20, 20, 34, 14, 16, 4]), ST = UP.map((v, i) => lerp(v, K1[i], 0.42));
  return move("bedKiss", 46, o, (t) => {
    const { yaw, X, C } = place(o), k1 = soft(0.1, 0.65, t) * (1 - soft(1.15, 1.6, t)), k2 = soft(2.95, 3.4, t) * (1 - soft(3.8, 4.3, t)), w = soft(1.4, 1.85, t) * (1 - soft(2.85, 3.5, t)), st0 = soft(3.95, 4.6, t), br = Math.sin(t * 1.7), v = UP.map((x, i) => x + (K1[i] - x) * k1 + (K2[i] - x) * k2 + (ST[i] - x) * clamp(st0 + 0.55 * w)), run = soft(1.6, 2.8, t), e = drift(t, 3);
    v[4] += 2 * e; const kiss = Math.max(hump((k1 - 0.7) / 0.6 + 0.0) * (k1 > 0.7 ? 1 : 0), k1, k2); const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 7, { expr: { from: w > 0.3 ? "playful" : "loving", to: "kiss", u: soft(0.75, 0.98, Math.max(k1, k2)) }, look: [0.35, 0.45] }), pose: { ...poseOf(v), breath: br, breathAmp: 0.02 } }); void kiss;
    const bob = Math.abs(Math.sin(run * Math.PI * 5)), tip = add(C(L3(p0, p1, run)), [0, 0.1 * bob * (run < 1 ? 1 : 0), 0]), lean = { p: C([0.62, seat + 0.13, zs + 0.5]), aim: X([0.7, -0.2, 0.5]), palm: [0, -1, 0], pose: "palm", pole: [0.4, 0.2, -1] }, rest = { p: add(J(st).kneeR, X([0.0, 0.4, -0.42])), aim: X([0.25, -0.1, 1]), palm: [0, -1, 0], pose: "rest", pole: [0.8, -0.5, -0.3] };
    const c1 = C(add(h1, [-0.1, 0.12, 0.28])), c2 = C(add(h2, [-0.02, 0.12, 0.28])), hR = { p: tip, aim: X([0.62, -0.75, 0.1]), palm: X([0.3, -0.5, -0.6]), pose: "pointUp", pole: [0.5, -0.4, 0.5] }, sR = { p: add(c1, X([0.03 * Math.sin(t * 3), 0, 0])), aim: X([0.8, -0.2, -0.3]), palm: X([0.1, -0.9, -0.4]), pose: "chest", pole: [0.6, -0.6, 0.4] }, sL = { p: add(c2, X([0.03 * Math.sin(t * 3 + 1), 0, 0])), aim: X([0.85, -0.2, -0.2]), palm: X([0.1, -0.9, -0.4]), pose: "chest", pole: [0.6, -0.3, -0.6] };
    if (st0 > 0) { go(st, "R", w > 0 ? hR : rest, sR, st0, { arc: 0.1 }); go(st, "L", lean, sL, st0, { arc: 0.12 }); } else { go(st, "R", rest, hR, w, { arc: 0.15 }); reach(st, "L", within(st, "L", lean).p, lean); }
    return { people: [st], solids: [], at: { mouth: mouth(st), tip, h1: C(h1), h2: C(h2) } };
  }, { dur: 5.2 });
}
// ---------- 12B: lying, seen from above
function tie(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, rib = o.ribbon !== false, t1 = o.pull ?? 0.9, t2 = o.lay ?? 1.3, dx = o.dx ?? (rib ? 1.22 : 1.42), dy = o.dy ?? 0.2;
  return move("tie", 0, o, (t) => {
    const { yaw, X, C } = place(o), sl = rib ? soft(t2 + 0.15, t2 + 0.7, t) : 0, lay = soft(t2 - 0.1, t2 + 0.4, t), jk = rib ? hump((t - 0.25) / 0.3) + hump((t - t1 + 0.15) / 0.3) : 0, br = Math.sin(t * 1.5), lift = pa.head - dy - pb.head;
    const A = standing(a, { t, yaw: yaw + 20, pos: C([-dx / 2, 0, 0]), face: faceOf(o, "face", t, 1, { expr: rib ? { from: "worried", to: "asleep", u: sl } : { name: "calm", ms: 0.5 }, blink: sl, look: rib ? [0.45, 0.65 * (1 - sl)] : [-0.3, -0.5] }), pose: { root: rootOf(pa), side: 3, twist: 6, head: { yaw: 4, nod: rib ? lerp(12, 4, sl) : 0, tilt: lerp(6, 11, sl) }, breath: br, breathAmp: 0.028 } });
    const B = standing(b, { t, yaw: yaw - 20, pos: add(C([dx / 2, 0, 0]), [0, lift, 0]), face: faceOf(o, "faceB", t, 4, { expr: rib ? { from: "calm", to: "asleep", u: soft(t2 + 0.6, t2 + 1.4, t) } : "hope", look: rib ? [-0.35, 0.6] : [-0.4, -0.5] }), pose: { root: rootOf(pb), side: -3, twist: -4, head: { yaw: -6, nod: rib ? 9 : 0, tilt: -8 }, breath: Math.sin(t * 1.9 + 1), breathAmp: 0.026 } });
    const m = C([0.04, pa.shoulder - 0.62 + 0.03 * jk, 0.78]), wa = add(m, X([-0.1, -0.02, 0])), wb = add(m, X([0.1, 0.02, 0.02])), at = { loop: m, sheet: C([0, pa.shoulder - 1.05, 0.5]) };
    if (rib) {
      const hl = a.handLen, ha = { p: add(wa, X([0.12 + 0.02, 0.2, 0.05])), aim: X([0.42, 0.86, 0.1]), palm: X([0.6, -0.2, -0.6]), pose: "relax", pole: [0.35, -1, 0.1] }; void hl; reach(A, "L", ha.p, ha);
      const hb = { p: add(wb, X([-0.1, 0.2, 0.1])), aim: X([-0.4, 0.86, 0.12]), palm: X([-0.5, -0.2, -0.7]), pose: "relax", pole: [0.4, -1, 0.1] }; const w = within(B, "R", hb); reach(B, "R", w.p, w);
      const end = add(m, X([-0.26 - 0.12 * jk, 0.16 + 0.12 * jk, 0.26])), pu = { p: end, aim: X([0.75, -0.2, -0.35]), palm: X([0.2, -0.6, -0.8]), pose: "button", pole: [0.85, -0.8, 0.2] }, on = { p: add(m, X([0.06, 0.24, 0.24])), aim: X([0.8, 0.35, 0]), palm: X([0.1, -0.1, -1]), pose: "chest", pole: [0.85, -0.8, 0.2] }; go(A, "R", pu, on, lay, { arc: 0.08 }); at.end = end; at.wristA = J(A).wristL; at.wristB = J(B).wristR; at.loop = mul(add(at.wristA, at.wristB), 0.5);
      const l = { p: add(J(B).chest, X([0.12, -0.55, 0.42])), aim: X([-0.8, 0.3, 0.1]), palm: X([0, -0.1, -1]), pose: "relax", pole: [0.8, -0.8, 0] }; reach(B, "L", within(B, "L", l).p, l);
    } else for (const [st, P] of [[A, pa], [B, pb]]) for (const S of SIDES) { const sd = sdOf(S), l = { p: add(J(st).chest, W(st, [sd * 0.2, -0.72 * (P.shoulder / 3.5), 0.42 + (S === "L" ? 0.08 : 0)])), aim: W(st, [-sd * 0.9, 0.2, 0.05]), palm: W(st, [0, -0.1, -1]), pose: "relax", pole: [(st === A) === (S === "L") ? 0.15 : 0.8, -1, 0] }, w = within(st, S, l); reach(st, S, w.p, w); }
    return { people: [A, B], solids: [], at };
  }, { dur: 3 });
}
// ---------- 19
function umbrellaWalk(o) {
  const a = o.a, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], t1 = o.turn ?? 1.5, stay = o.stay ?? 1.1, T = 1.12, L = P.hip - P.ankle, S0 = 1.25 * L, ph1 = Math.round(t1 / T * 2) / 2 + 0.08;
  // the way of the steps: at full speed, slows down into a stride with both feet on the ground, waits, starts again
  const phase = (t) => { const v = 1 / T, d = 0.5, a0 = t1 - d; if (t < a0) return ph1 - (a0 - t) * v - d * v * 0.5; if (t < t1) { const u = (t - a0) / d; return ph1 - d * v * (0.5 - u + u * u / 2); } if (t < t1 + stay) return ph1; const e = t - t1 - stay; if (e < d) return ph1 + v * e * e / 2 / d; return ph1 + v * (e - d / 2); };
  return move("umbrellaWalk", -128, o, (t) => {
    const { yaw, X, C } = place(o), ph = phase(t), lk = soft(t1 - 0.3, t1 + 0.25, t) * (1 - soft(t1 + stay - 0.2, t1 + stay + 0.4, t)), tw = soft(t1 - 0.15, t1 + 0.4, t) * (1 - soft(t1 + stay - 0.1, t1 + stay + 0.55, t)), wv = soft(t1 - 0.05, t1 + 0.5, t) * (1 - soft(t1 + stay - 0.1, t1 + stay + 0.5, t)), d = S0 * ph, sg = -sd, gust = 0.5 + 0.5 * Math.sin(t * 1.3) * Math.sin(t * 0.7 + 1);
    const st = walker(a, ph, { S: S0, t, yaw, pos: C([0, 0, d]), pitch: 2 + 2 * gust * (1 - tw), bend: 1, twist: sg * 42 * tw, tw: 1 - tw, turn: sg * 34 * lk + sg * 42 * tw * 0.98, nod: -3 * lk, tilt: 3 * lk, face: faceOf(o, "face", t, 7, { expr: { from: "hurry", to: "smileBack", u: lk } }) });
    const s = solved(st), U = (v) => mv(s.Ru, v), grip = add(s.J["shoulder" + S], U([sd * 0.02, -0.42 + 0.02 * Math.sin(TAU * 2 * ph), 0.5])), shaft = unit(U([sd * (0.12 + 0.05 * gust), 0.86, -0.5 + 0.06 * Math.sin(t * 2.2)])); reach(st, S, grip, { aim: U([-sd * 0.55, 0.1, 0.6]), palm: U([-sd * 0.5, 0, -0.75]), pose: "fist", pole: [0.45, -1, -0.15] });
    if (wv > 0) { const h0 = st.hands[Q], w = Math.sin((t - t1) * 9) * wv, qd = sdOf(Q), r = { p: add(s.J["shoulder" + Q], U([qd * (0.42 + 0.06 * w), 0.5 + 0.03 * w, 0.95 + 0.12 * w])), aim: U([0, 1, 0.1 + 0.3 * w]), palm: U([qd, 0, 0.3]), pose: "palm", pole: [0.9, -1, 0] }; go(st, Q, h0?.target ? { p: h0.target, aim: h0.aim, palm: h0.palm ?? U([-qd, 0, 0]), pose: "relax", swing: 25 } : hanging(st, Q), r, wv, { via: U([qd * 0.25, 0, 0.3]), aimVia: U([0, 0, 0.8]) }); }
    return { people: [st], solids: [], at: { grip, shaft }, track: C([0, 0, d]) };
  }, { dur: 4 });
}
// ---------- 10
function chalkTeach(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, t1 = o.turn ?? 1.5, t2 = o.tap ?? 2.6, x0 = o.mx ?? 0, z0 = o.mz ?? 1.3, from = o.from ?? [-1.3, 5.12, 0], to = o.to ?? [-0.6, 5.12, 0], nLet = o.letters ?? 5, tu = FEEL.turn({ a, deg: o.deg ?? 112, at: t1 + 0.12, time: 0.8, yaw: (o.yaw ?? 0) + (o.start ?? -74), x: (o.x ?? 0), z: (o.z ?? 0) }), bx = o.bx ?? 1.62, bz = o.bz ?? 1.5;
  return move("chalkTeach", 8, o, (t) => {
    const { yaw, X, C } = place(o), u = soft(t1, t1 + 0.7, t), uh = soft(t1 - 0.02, t1 + 0.62, t), tp = soft(t2 - 0.45, t2, t) * (1 - soft(t2 + 0.25, t2 + 0.8, t)), dot = hump((t - t2 + 0.06) / 0.2), M0 = tu.at(t), st = M0.people[0], run = clamp(t / (t1 - 0.05)), loop = run * nLet * TAU, wr = t < t1 ? 1 : 0; st.pos = add(st.pos, X([x0, 0, z0]));
    const B = standing(b, { t, yaw: yaw + (o.byaw ?? -52), pos: C([bx, 0, bz]), stance: pb.hw * 1.3, face: faceOf(o, "faceB", t, 1, { expr: { from: "calm", to: "nod", u: soft(t1 + 0.6, t1 + 1.0, t) }, look: [-0.5, -0.4], blink: hump((t - t2) / 0.22), nose: { chalk: t > t2 ? 1 : 0 } }), pose: { root: rootOf(pb), head: { nod: -13 + 11 * hump((t - t2 - 0.55) / 0.35) + 8 * hump((t - t2 - 0.95) / 0.35) - 4 * dot, yaw: -4, tilt: 3 * drift(t, 5) }, breath: Math.sin(t * 2), breathAmp: 0.022 } });
    st.pose = { ...st.pose, bend: (st.pose.bend ?? 0) + 7 * u + 9 * tp, pitch: 3 * u + 4 * tp, head: { ...st.pose.head, nod: lerp(-4, 14, u) + 2 * tp, yaw: (st.pose.head.yaw ?? 0) * 0.5 + lerp(-14, 0, u), tilt: -4 * u } }; st._s = null; st.face = faceOf(o, "face", t, 7, { expr: { from: "serious", to: "playful", u: soft(t2 - 0.5, t2 - 0.1, t) }, look: [lerp(-0.2, 0.3, u), lerp(-0.1, 0.4, u)] });
    const tipW = C(add(L3(from, to, run), [0.05 * Math.cos(loop) * wr, 0.13 * Math.sin(loop) * wr, 0])), nose = Hp(B, [0, -0.16, 0.5]), dirW = X([-0.35, 0.35, -0.9]), away = Hd(B, [0, 0, 1]);
    const hold = add(J(st).chest, W(st, [-0.42, -0.35, 0.72])), rW = { p: sub(tipW, mul(unit(dirW), 0.1)), aim: dirW, palm: X([-0.5, -0.6, -0.4]), pose: "button", pole: [0.7, -1, 0], tip: tipW }, rH = { p: hold, aim: W(st, [0.35, 0.6, 0.7]), palm: W(st, [0.7, -0.3, 0]), pose: "button", pole: [0.7, -1, 0], tip: add(hold, W(st, [0.03, 0.09, 0.07])) }, rN = { p: add(nose, mul(away, 0.12 + 0.16 * (1 - dot) * (t < t2 ? 1 : 0.4))), aim: unit(add(mul(away, -1), [0, 0.1, 0])), palm: W(st, [0.4, -0.8, 0]), pose: "button", pole: [0.6, -1, 0] };
    if (t <= t1) { const w = within(st, "R", rW); reach(st, "R", w.p, w); } else if (uh < 1) go(st, "R", within(st, "R", rW), rH, uh, { via: W(st, [0, 0, 0.2]) }); else go(st, "R", rH, rN, tp, { arc: 0.05 });
    const s = solved(st), h = st.hands.R, chalk = add(add(s.J.wristR, mul(h.aim, a.handLen * 0.88)), mul(h.aim, 0.1));
    return { people: [st, B], solids: [], at: { chalk, nose, door: C([from[0], from[1], 0]) } };
  }, { dur: 4.2 });
}
// ---------- 26, 27
// open arms -> round her: the two poses of one hand
const hugArms = (st, S, X, sq = 0) => { const sd = sdOf(S), sh = J(st)["shoulder" + S]; return [within(st, S, { p: add(sh, X([sd * 0.42, 0.1, 0.98])), aim: X([sd * 0.15, 0.4, 0.9]), palm: X([-sd, 0, 0.1]), pose: "palm", pole: [1, -0.5, 0] }), within(st, S, { p: add(sh, X([sd * (0.02 - 0.03 * sq), -0.42 + 0.12 * (S === "R" ? 1 : 0), 0.86])), aim: X([-sd * 0.62, 0.3, 0.7]), palm: X([-sd * 0.8, 0, -0.5]), pose: "chest", pole: [1, -0.95, -0.25] })]; };
function hugPose(a, o, t, u, z = 0, feet) {   // u 0 = on her feet with open arms, 1 = in the hug
  const P = a.prop, { yaw, X, C } = place(o), sg = (o.side ?? "R") === "R" ? -1 : 1, gap = o.gap ?? 0.62, cl = o.close ?? 0.55, sq = hump((t - cl) / 0.7), br = Math.sin(t * 1.6 + 0.4);
  const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.2, face: faceOf(o, "face", t, 1, { expr: { from: "tearfulHope", to: "happyShut", u: soft(0.45, 0.9, u) }, blink: soft(0.5, 0.95, u) }), pose: { root: rootOf(P, 0.02 * u, 0, z + 0.05 * u + 0.02 * sq), ...(feet ? { feet } : {}), pitch: 5 * u, bend: 3 * u, twist: sg * 9 * u, side: -sg * 2 * u, head: { yaw: sg * 78 * u, nod: -8 * u - 2 * sq, tilt: sg * 2 * u }, breath: br, breathAmp: 0.024, breathSh: 0.024 + 0.05 * sq } });
  const at = {}; for (const S of SIDES) { const [A, w] = hugArms(st, S, X, sq); go(st, S, A, w, u); at["hand" + S] = w.p; }
  const ln = [0.5, 0.72, 0.94, 1.14, 1.3, 1.42].map((h) => surf(st, P.hip + h, 180, 0.005).p); void gap;
  return { st, at: { ...at, back: surf(st, P.hip + 1.0, 180, 0.02).p, spine: ln, neck: add(J(st).neck, X([0, 0.06, -0.12])), cheek: Hp(st, [0, -0.2, 0.36]) } };
}
const hugBack = (o) => move("hugBack", 172, o, (t) => {
  const q = hugPose(o.a, o, t, 1), { X } = place(o), sq = hump((t - (o.close ?? 0.55)) / 0.7);   // round her: the elbows a little out, the forearms go in before her own chest, so from behind they end behind her back, never as a stump
  for (const S of SIDES) { const sd = sdOf(S), w = within(q.st, S, { p: add(J(q.st)["shoulder" + S], X([-sd * (0.5 + 0.04 * sq), S === "R" ? -0.5 : -0.62, 0.42])), aim: X([-sd, 0.12, 0.1]), palm: X([0, 0, -1]), pose: "chest", pole: [1, -0.45, 0] }); reach(q.st, S, w.p, w); q.at["hand" + S] = w.p; }
  return { people: [q.st], solids: [], at: q.at }; });
function runIn(o) {
  const a = o.a, P = a.prop, T = o.time ?? 1.15, D = o.from ?? 3, n = o.steps ?? 4;
  return move("runIn", 172, o, (t) => {
    const u = clamp(t / T), arr = soft(T - 0.12, T + 0.3, t), s = steps(P, -D, 0, n, u), hop = 0.09 * Math.abs(Math.sin(u * Math.PI * n)) * (1 - arr), q = hugPose({ ...o, close: (o.close ?? 0.1) + T }.a, { ...o, close: T + 0.1 }, t, arr, s.z, s.feet), st = q.st, run = (1 - soft(T * 0.2, T * 0.85, t)), sw = Math.sin(u * Math.PI * n);
    if (arr < 1) { st.pose = { ...st.pose, root: add(st.pose.root, [0, hop, 0]), pitch: st.pose.pitch + 11 * (1 - arr) * Math.sin(Math.PI * Math.min(1, 0.25 + u)), legPole: [0.1, 0, 1] }; st._s = null; const { X } = place(o); for (const S of SIDES) { const sd = sdOf(S), h = hanging(st, S, { fwd: 0.25 + 0.3 * sw * sd, bend: 1, out: 0.08 }), [op, w] = hugArms(st, S, X); if (arr > 0) go(st, S, op, w, arr); else go(st, S, h, op, 1 - run, { via: X([sd * 0.1, 0, 0.1]) }); } }
    return { people: [st], solids: [], at: q.at };
  }, { dur: T + 0.4 });
}
// ---------- 27: Ravi
function horror(o) {
  const a = o.a, P = a.prop, t0 = o.at ?? 0.3;
  return move("horror", 14, o, (t) => {
    const { yaw, X, C } = place(o), u = soft(t0, t0 + 0.32, t), v = soft(t0 + 0.18, t0 + 0.5, t), hd = soft(t0 - 0.02, t0 + 0.24, t), tr = Math.sin(t * 31) * soft(t0 + 0.3, t0 + 0.7, t), dz = -0.46, foot = (S, w) => ({ ball: [sdOf(S) * P.hw * 1.35, 0.14 * hump(w), 0.47 * P.foot + dz * w], yaw: sdOf(S) * 10, planted: w <= 0 || w >= 1, pitch: 10 * hump(w) });
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 4, { expr: { from: "hope", to: "horror", u: soft(t0 - 0.12, t0 + 0.05, t) }, blink: 0, look: [0.35 * hd, -0.05] }), pose: { root: rootOf(P, -0.05 * v - 0.02 * hump(u), 0.005 * tr, dz * (0.45 * u + 0.55 * v)), feet: { R: foot("R", u), L: foot("L", v) }, pitch: -4 * hump(u), bend: 4 * v, head: { nod: 2 * hd, yaw: 10 * hd, tilt: 1 * tr * 0.5 }, breath: Math.sin(t * 5.5), breathAmp: 0.022, breathSh: 0.07 * v + 0.01 * tr } });
    for (const S of SIDES) { const sd = sdOf(S), on = S === "R", r = { p: Hp(st, [sd * 0.1, on ? -0.31 : -0.35, on ? 0.53 : 0.49]), aim: Hd(st, [-sd * 0.5, 0.86, 0.05]), palm: Hd(st, [0, 0, -1]), pose: "cover", to: "hold", u: 0.7, pole: [0.3, -1, 0.1] }; go(st, S, hanging(st, S), r, soft(t0 + (on ? 0.02 : 0.07), t0 + (on ? 0.38 : 0.46), t), { via: X([sd * 0.22, 0, 0.25]), aimVia: X([0, 0, 0.6]) }); }
    return { people: [st], solids: [], at: { mouth: Hp(st, [0, -0.3, 0.46]) } };
  }, { dur: 2 });
}
// ---------- 18
const PROUD = [{ expr: { name: "worried", bi: 0.06, open: 1.12 }, nod: 9, tilt: 6, yaw: -14, bend: 7, sh: 0.1, look: [-0.6, 0.1] }, { expr: { name: "calm", ms: 0.35, open: 0.88 }, nod: 1, tilt: 0, yaw: -4, bend: 1, sh: 0.01, look: [-0.5, 0] }, { expr: { name: "proud", open: 0.7, ms: 0.95, mw: 1.05, bo: 0.02 }, nod: -17, tilt: -7, yaw: 12, bend: -6, sh: 0, look: [-0.35, 0.35] }, { expr: { name: "grin", mo: 0.085, mw: 1.34 }, nod: -9, tilt: -10, yaw: 6, bend: -5, sh: -0.02, look: [0.1, 0] }];
function proud(o) {
  const a = o.a, P = a.prop, ev = o.every ?? 0.75;
  return move("proud", -8, o, (t) => {
    const { yaw, X, C } = place(o), n = o.n ?? Math.min(3, Math.floor(Math.max(0, t) / ev)), tt = o.n == null && t < 4 * ev ? t - n * ev : t, q = PROUD[n], e = drift(t, 6), bump = 1 - soft(0, 0.25, tt), br = Math.sin(t * 1.8 + n), st = standing(a, { t, yaw: yaw + [8, 2, -10, 6][n], pos: C([0, 0, 0]), stance: P.hw * [1.1, 1.5, 1.6, 1.9][n], face: faceOf(o, "face", t, 1 + n, { expr: q.expr, look: q.look }), pose: { root: rootOf(P, 0, [0, 0.02, -0.1, 0.08][n], 0), roll: [0, 1, -5, 5][n], side: [0, 0, 4, -4][n], bend: q.bend + 2 * bump, head: { nod: q.nod + 2 * bump + 0.8 * e, yaw: q.yaw + 1.5 * e, tilt: q.tilt }, breath: br, breathAmp: 0.024, breathSh: q.sh + 0.02 * br } }), s = solved(st), U = (v) => mv(s.Ru, v);
    if (n === 0) for (const S of SIDES) { const sd = sdOf(S), r = { p: add(s.J["shoulder" + S], X([-sd * 0.05, -1.24, 0.48])), aim: X([-sd * 0.4, -0.85, 0.1]), palm: X([-sd * 0.3, 0, -1]), pose: "relax", to: "fist", u: 0.5, pole: [0.7, -0.4, -0.6] }, w = within(st, S, r); reach(st, S, w.p, w); }
    if (n === 1 || n === 2) for (const S of SIDES) { const sd = sdOf(S), top = S === "R", r = { p: add(s.J.neck, U([-sd * (top ? 0.26 : 0.02), top ? (n === 2 ? -0.56 : -0.62) : n === 2 ? -0.92 : -0.86, top ? (n === 2 ? 0.64 : 0.6) : 0.4])), aim: U([-sd * 0.96, top ? 0.2 : 0.02, top ? -0.12 : 0]), palm: U([0, 0, -1]), pose: "chest", pole: [0.95, -0.85, -0.1] }, w = within(st, S, r); reach(st, S, w.p, w); }
    if (n === 3) for (const S of SIDES) { const sd = sdOf(S), g = surf(st, P.hip + 0.5, sd * 74, 0.07), r = { p: g.p, aim: U([-sd * 0.5, -0.55, 0.6]), palm: mul(g.n, -1), pose: "relax", pole: [1, -0.1, -0.45] }, w = within(st, S, r); reach(st, S, w.p, w); }
    return { people: [st], solids: [], at: {}, n };
  }, { dur: 4 * ev });
}
const RAW = { holdMouth, earOn, foreheadOn, liftBar, throwOn, brace, catchBack, tug, bedKiss, tie, umbrellaWalk, chalkTeach, runIn, hugBack, horror, proud };
export const NB_MOVES = Object.fromEntries(Object.entries(RAW).map(([id, f]) => [id, (o) => { const q = id === "hugBack" || id === "runIn" ? { braid: "back", ...o } : o; return swinging(f(q), q); }]));
void walkPose;
