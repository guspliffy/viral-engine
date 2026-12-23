// Don't take the cross (Santa Compana): THE MOVES of the five people, and the way to stand somebody on an anchor of the plan. A2, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { stage, SC_MOVES, slim } from ".../base/people/santa-compana-moves.mjs";      people: santa-compana.mjs
//   ONE CALL for a shot (once per clip):   const q = stage("carryCross", { a: boy, phase: (t) => ... , state: (t) => ({ grey: 1, mud: .7 }) }, SP.VIEWS.SIDE.boy, { grip: SP.VIEWS.SIDE.cross });
//     per frame (SC.resetIds(); SC.mood(..); resetIds() of figure.mjs first):   const r = q.draw(t);   svg += r.svg;   r.at.boy.gripR = the hand's grip in px (put the cross there), r.at.boy.wax, .mouth ... (marksOf)
//     anchor = [x, y, k, yaw] of the plan: the HEAD lands on it, k = px per head. q.cam = the camera: cam.px(world) -> px, cam.world([x, y], z) -> a world point under a pixel
//     options: grip [x, y] px the right hand reaches (gripB: the second person), bare: true (nothing of the move's own furniture: bedEdge brings a white bed), t0 (the moment whose head sits on the anchor, 0), feetY: THE LENS: these people are 5-6 heads tall, the plan's feet stand 3-4 heads under the head; feetY pulls the figure
//       together below the chest as a camera at head height sees it (head and shoulders unchanged, legs smaller; never below 45 %): use it wherever feet have to be in the picture. r.at is already bent. Without it the feet lie under the frame.
//   Any BASE move too:  stage("table", { a: boy }, anchor), "dig", "eat", "bedEdge", "wake", "walk" ... with o.state / o.stateB.
//   THE CROSS IN THE HAND: every move that holds it takes o.cross = false (nothing drawn) | true (a plain stand-in) | (g) => svg, g = { x, y (centre), h (px), ang (deg), grip: [x, y], t }: give A5's cross here, so it lies UNDER the fingers. o.h = height in heads (1.5). o.lean deg.
//   MOVES (o.state(t) -> state of a, o.stateB of b; face in it wins; every curve you may pass is a function of t returning 0..1):
//     carryCross { a, phase(t) = steps walked (a whole number = a foot lands: give the dead the same number), last: the step he stops at, step: hh, wide (stance, 1), lift, travel: false = on the spot, push(t): one more step, pushed; both: true = cross in both arms on the chest (12, 14); kneel: true; open(t): the hand opens (20) }
//     offer      { a, open(t) lets go, look(t) lifts the empty hand and looks into it, turn(t) turns away (pass it eased), run(t) seconds of running away }            the tired man (5, 6)
//     takes      { a, reach(t), close(t), asleep(t), sack: true }                her brother with the sack (5, 6)
//     handsBehind{ a, squeeze(t), shrink(t) }                                      (3, 4)
//     drawCircle { a, u(t), from: deg, turns, r: hh }  kneels in the middle and turns on her knees; f.tip = the chalk's point in the world, f.deg = how far the line goes                (14, 18)
//     reachOver  { a, lunge(t), reach(t), grab(t), pull(t), tremble }           GRAB (20, 21): front foot stays, only the arm goes out
//     fromBehind { a, up(t), shake, hand "L" | "R" }                                              SHOULDER (19)      lookHand { a, u(t) }  DAWN (22)
//     sitUpLane  { a, u(t), look(t) }                                              he sits up in the lane (23A)
//     flyHug     { a: girl, b: boy, run(t), hug(t), fall(t), laugh(t) }         (23B) yaw = the way she flies (default 60 = the plan); heads side by side, cheek 1 | -1; stage(..., { who: 1 }) puts HIS head on the anchor at t 0; falling moves both heads 1.9 hh on: let the camera follow (SP.cam d)
//     walkOut    { a, phase(t), last, look(t) }                                    (27) awake, from behind, looks back over his shoulder
//     oldGive    { a, open(t) } / oldTake { a, over(t), stick: true }            (30) two people, two stages, the same grip point
//   Head for the soup (8, 25): soupSink of cast/sc-heads.mjs.
//   slim(svg) = the same picture in a third of the bytes; stage() does it.
// ===================================================================
import * as SC from "../../../legend-sc-look.mjs";
import { add, sub, mul, dot, len, unit, mv, Ry, lerp, clamp, footFrame } from "../../../kit/skeleton.mjs";
import { camera, scene, solved, reach, within, surf, blob, chainHulls, ellipsoid } from "../figure.mjs";
import { standing, hang, footAt } from "../stand.mjs";
import { MOVES, hanging, blendReach } from "../moves.mjs";
import { swinging } from "../swing.mjs";
import { kneelTall } from "../moves-pair.mjs";
import { grab, inHand, hump } from "../moves-things.mjs";
import { rod } from "../things.mjs";
import { onThigh } from "../moves-ground.mjs";
import { taperLine, lineW, path, INK, f1, mixc, HANDS } from "../limbs.mjs";
import { handAt as handOf, SIZE as HSIZE } from "../../cast/sc-hands.mjs";
import { blinkAt } from "../../cast/sc-heads.mjs";
import { marksOf, greyOf, SC_PEOPLE } from "./santa-compana.mjs";
const { M } = SC, D = Math.PI / 180, TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), SIDES = ["L", "R"];
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
const fn = (f, d) => (typeof f === "function" ? f : f === undefined && typeof d === "function" ? d : () => f ?? d), W = (st, v) => mv(Ry(st.yaw), v);
const place = (o) => { const yaw = o.yaw ?? 0, pos = [o.x ?? 0, 0, o.z ?? 0]; return { yaw, pos, X: (v) => mv(Ry(yaw), v), C: (v) => add(pos, mv(Ry(yaw), v)) }; };
const face = (t, seed, f) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f });
// what the shot says about this person at this moment
const dress = (st, s) => { const q = typeof s === "function" ? s(st.t) : s; if (q) { const { face: f, ...r } = q; Object.assign(st, r); if (f) st.face = { ...st.face, ...f }; if ((q.grey ?? 0) > 0.6 && q.greyU === undefined && f?.blink === undefined) st.face = { ...st.face, blink: 0 }; } return st; };

// ---------- the cross in a hand: one flat thing that stands upright, drawn directly under the fingers
// THE FIST ROUND THE WOOD (F2): the base has no hand with something IN it, so a hand that holds the cross is A5's "hold" (thumb behind the wood, three lobes over it), on the same wrist, the same colour.
// The base hand under it shrinks to a crumb (pose "wood"); its thumb is taken out again in stage() (NOTHUMB). It opens with the pose of the move (to: palm), so nothing jumps.
HANDS.wood = { arm: 0, f: [[0.2, 0], [0.24, 0], [0.28, 0], [0.32, 0]], fw: 0.02, tw: [0.02, 0.02], n: [[[0.3, 0], [0.28, 0], [0.26, 0]], [[0.3, 0.02], [0.28, 0.02], [0.26, 0.02]]], m: Array.from({ length: 12 }, (_, i) => [0.27 - 0.1 * Math.cos(i / 12 * TAU), -0.1 * Math.sin(i / 12 * TAU)]), t: [[0.2, 0], [0.24, 0], [0.28, 0], [0.32, 0]], grip: HANDS.fist.grip };
const NOTHUMB = /<!--wood-->(?:<path[^>]*\/>){3}/g;
function woodHand(st, S, g, z = {}) {      // z = { pose, to, u, turn (deg), stub }: another A5 hand on this wrist (clasp: over her hand)
  const h = st.hands[S], who = /girl/.test(st.P.id) ? "girl" : "boy", age = /^old/.test(st.P.id) ? 3 : 0, open = h.to === "palm" ? h.u ?? 0 : h.to === "fist" ? 1 - (h.u ?? 0) : h.pose === "fist" ? 0 : 1; let kept = null;
  const make = (cam) => { if (kept?.cam === cam) return kept.H; const J = solved(st).J, a = cam.dir(h.aim), al = Math.hypot(...a), fo = cam.dir(sub(J["wrist" + S], J["elbow" + S])), fd = Math.atan2(fo[1], fo[0]) / D, ang = (al > 0.12 ? Math.atan2(a[1], a[0]) / D : fd) + (z.turn ?? 0), c = Math.cos(ang * D), s = Math.sin(ang * D), t2 = cam.dir(h.thumb ?? [0, 1, 0]), v = t2[0] * s - t2[1] * c, k = 1.1 * cam.k * st.P.handLen * lerp(0.84, 1, clamp(al)) / HSIZE[who];
    const H = handOf(who, z.pose ?? "hold", { to: z.to ?? "reach", u: z.u ?? open, grip: cam.px(g).slice(0, 2), by: "grip", k, ang, side: Math.abs(v) > 0.06 ? Math.sign(v) : sdOf(S), fdir: Math.hypot(...fo) > 0.12 ? fd : ang, age, grey: greyOf(st, "hand"), light: cam.lt ?? 1, owner: null, ...(z.stub === false ? { stub: false } : {}), w: Math.max(3, 0.0215 * cam.k) }); kept = { cam, H }; return H; };
  st.hands[S] = { ...h, pose: "wood", to: "wood", u: 1, held: (cam) => make(cam).over + "<!--wood-->" }; return (cam) => make(cam).under;
}
function crossIn(st, S, g, o) {
  if (o.cross === false) return null; const thumb = o.both ? () => "" : woodHand(st, S, g), h = o.h ?? 1.5, lean = o.lean ?? 0, up = unit([0, 1, 0]), mid = add(g, mul(up, 0.28 * h)), a = add(g, mul(up, -0.22 * h)), b = add(g, mul(up, 0.78 * h));
  return { id: "cross", by: `${st.P.id}.${S}`, ends: [[a, b]], z: (cam) => cam.z(g), sign: () => 0, inside: () => 0, svg: (cam) => { const G = cam.px(g), hp = h * cam.k, q = { x: G[0] + Math.sin(lean * D) * 0.28 * hp, y: G[1] - Math.cos(lean * D) * 0.28 * hp, h: hp, ang: lean, grip: G.slice(0, 2), t: st.t }; return thumb(cam) + (typeof o.cross === "function" ? o.cross(q) : standIn(q)); }, mid };
}
export function standIn({ x, y, h, ang }) { const c = Math.cos(ang * D), s = Math.sin(ang * D), P = (u, v) => [x + (u * c - v * s) * h, y + (u * s + v * c) * h, 1], w = Math.max(3, 0.013 * h), beam = (L) => `<path d="${path(L)}" fill="${M.cross}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${path(L)}" fill="${M.cross}"/>`, v = [P(-0.05, -0.5), P(0.048, -0.495), P(0.055, 0.5), P(-0.046, 0.495)], b = [P(-0.3, -0.27), P(0.3, -0.262), P(0.298, -0.165), P(-0.303, -0.17)];
  return beam(v) + beam(b) + taperLine([P(-0.28, -0.235), P(0, -0.225), P(0.28, -0.23)].map((p) => p.slice(0, 2)), w, { col: M.crossD }) + taperLine([P(0.03, -0.46), P(0.03, 0.1), P(0.035, 0.45)].map((p) => p.slice(0, 2)), w, { col: M.crossL }) + [[-0.07, -0.3, 0.07, -0.14], [0.07, -0.3, -0.07, -0.14]].map((q) => taperLine([P(q[0], q[1]), P(q[2], q[3])].map((p) => p.slice(0, 2)), w * 2.6, { a: 0, b: 0 }) + taperLine([P(q[0], q[1]), P(q[2], q[3])].map((p) => p.slice(0, 2)), w * 1.4, { a: 0, b: 0, col: M.rope })).join(""); }
const bits = (...L) => L.filter(Boolean);
// the fist round upright wood, straight out from the shoulder
const fistAt = (st, S, p, o = {}) => { const s = solved(st).J["shoulder" + S], d = unit(sub(p, s)); return within(st, S, { p, aim: unit([d[0], d[1] * 0.5, d[2]]), palm: W(st, [-sdOf(S), 0, 0.12]), pose: "fist", pole: [0.35, -0.95, -0.1], ...o }); };
const palmUp = (st, S, p, o = {}) => within(st, S, { p, aim: W(st, [-sdOf(S) * 0.3, 0.12, 1]), palm: W(st, [0, 1, -0.35]), pose: "palm", pole: [0.4, -1, -0.15], ...o });

// ---------- one gait for all: a whole number = a foot lands, so the living and the dead step together
export function gait(P, p, o = {}) {
  const L = P.hip - P.ankle, s = o.step ?? (o.awake ? 0.62 : 0.4) * L, last = o.last ?? 1e9, land = (n) => clamp(n, 0, last) * s, n0 = Math.floor(p + 1e-9), u = p - n0, c = (n) => (land(n) + land(n - 1)) / 2, z = lerp(c(n0), c(n0 + 1), last < 1e8 || p < 1 ? u : u), v = clamp((u - 0.1) / 0.82), e = v * v * (3 - 2 * v), wd = P.hw * (o.awake ? 0.8 : 1) * (o.wide ?? 1), feet = {};
  const lead = o.lead ?? "R", of = (n) => (((n % 2) + 2) % 2 ? lead : lead === "R" ? "L" : "R");
  for (const S of SIDES) { const sw = of(n0 + 1) === S, a = land(sw ? n0 - 1 : n0), b = land(n0 + 1), go = sw ? Math.abs(b - a) : 0, fz = sw ? lerp(a, b, e) : a, up = sw && v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0, back = clamp((z + 0.1 * s - fz) / (0.75 * s + 1e-6)); feet[S] = { ball: [sdOf(S) * wd, (o.lift ?? (o.awake ? 0.075 : 0.05)) * L * up * Math.min(1, go / s), fz + 0.47 * P.foot], pitch: (o.awake ? 34 : 22) * back * back * (3 - 2 * back), planted: up < 1e-3, flat: true, yaw: sdOf(S) * 8 }; }
  let y = P.hip - 0.016; for (const S of SIDES) { const a = footFrame(feet[S], P).ankle, dz = a[2] - z - (o.fwd ?? 0), r = (P.thigh + P.shin) * 0.988; y = Math.min(y, a[1] + Math.sqrt(Math.max(0.2, r * r - dz * dz)) - (y - a[1] > r ? 0 : 0.004)); }
  return { z, feet, y, s, u, sway: Math.sin(Math.PI * p) * clamp(p * 2) * (p > last ? clamp(1 - (p - last)) : 1) };
}
const onSpot = (feet, z) => Object.fromEntries(Object.entries(feet).map(([S, f]) => [S, { ...f, ball: add(f.ball, [0, 0, -z]), planted: false }]));

// ---------- 1  the sleeper with the cross
export function carryCross(o) {
  const a = o.a, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), T = S === "R" ? "L" : "R", ph = fn(o.phase, 0), push = fn(o.push, 0), open = fn(o.open, 0), K = o.kneel ? kneelTall(P, 12, 1.4) : null;
  return { id: "carryCross", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X } = place(o), p = ph(t), pu = push(t), G = gait(P, p + pu, { step: o.step, last: o.last, lead: o.lead, wide: o.wide, lift: o.lift }), sl = Math.sin(t * 1.15 + 0.7), bob = Math.cos(TAU * (p + pu)) * clamp((p + pu) * 3), jolt = hump(pu) * 1, w = G.sway;
    const st = standing(a, { t, yaw, pos: o.travel === false || K ? pos : add(pos, X([0, 0, G.z])), face: face(t, 2, { expr: "asleep", blink: 0 }), pose: { ...(K ? { ...K } : { root: [-0.05 * w, G.y, 0.02], feet: onSpot(G.feet, G.z) }), roll: -1.8 * w, pitch: 2 + 5 * jolt, bend: 5 + 1.2 * sl - 7 * jolt, side: 1.6 * w + 0.8 * sl, twist: -sd * -7, head: { nod: 9 + 2.2 * bob + 2 * sl + 9 * jolt, tilt: 4 + 2.4 * w + 1.5 * sl, yaw: -sd * 5 }, legPole: [0.12, -0.3, 1], breath: Math.sin(t * 1.35), breathAmp: 0.022 } });
    if (o.travel !== false && !K) for (const Q of SIDES) st.pose.feet[Q].planted = G.feet[Q].planted;
    dress(st, o.state); const J = solved(st).J, l = P.ua + P.fa; let g = null, solids = [];
    if (o.both) {
      const c = L3(J["shoulder" + S], J["shoulder" + T], 0.5); g = add(c, X([0, -0.62, a.rings[8].d + 0.26 + 0.04 * sl])); const lean = o.lean ?? -16, dir = [Math.sin(lean * D), Math.cos(lean * D)], at = (v) => add(g, X([-dir[0] * v, dir[1] * v, 0]));
      const hi = within(st, S, { p: add(at(0.2), X([0, 0, 0.05])), aim: X([-sd * 0.85, 0.35, 0.05]), palm: X([0, 0, -1]), pose: "chest", pole: [0.9, -0.7, 0.1] }), lo = within(st, T, { p: add(at(-0.42), X([0, 0, 0.06])), aim: X([sd * 0.9, 0.1, 0.05]), palm: X([0, 0, -1]), pose: "chest", pole: [0.9, -0.7, 0.1] }); reach(st, S, hi.p, hi); reach(st, T, lo.p, lo);
      const q = crossIn(st, S, g, { ...o, lean: 0 }); if (q) { const mk = q.svg; solids = [{ ...q, by: undefined, z: (cam) => cam.z(add(g, X([0, 0, 0.02]))) + (cam.z(X([0, 0, 1])) > 0 ? 0.6 : -0.6), sign: (v, cam) => (Math.min(...[hi.p, lo.p].map((h) => len(sub(v, h)))) < 0.5 ? (cam.z(X([0, 0, 1])) > 0 ? 1 : -1) : 0), svg: (cam) => { const c0 = cam.px(g), h = (o.h ?? 1.5) * cam.k, A = lean * (cam.dir(X([-1, 0, 0]))[0] >= 0 ? 1 : -1), z = { x: c0[0], y: c0[1], h, ang: A, grip: c0.slice(0, 2), t }; void mk; return typeof o.cross === "function" ? o.cross(z) : standIn(z); } }]; }
      return { people: [st], solids, track: J.pelvis, grip: g };
    }
    const op = open(t), base = o.grip ?? add(J["shoulder" + S], X([-sd * 0.26, -0.2 + 0.03 * sl, (l + a.handLen * 0.4) * 0.95])), r = fistAt(st, S, o.grip ? base : add(base, X([0, 0.02 * bob, 0])));
    reach(st, S, r.p, { ...r, to: "palm", u: sm(0.05, 0.9, op) });
    // the other arm just hangs, a little late
    const lg = Math.sin(Math.PI * (p + pu) - 0.7) * clamp(p + pu); hang(st, T, { fwd: 0.1 + 0.1 * lg + 0.02 * sl, bend: K ? 0.5 : 0.15, out: 0.02, swing: 20 }); if (K) { const k = onThigh(st, T, 0.55); reach(st, T, k.p, k); }
    const x = crossIn(st, S, r.p, { lean: o.lean ?? 3 + 1.5 * sl, ...o }); if (x && op < 0.6) solids.push(x);
    return { people: [st], solids, track: J.pelvis, grip: r.p };
  } };
}
// ---------- 2  the tired man holds it out; then he is free: looks into his hand, turns, runs
const blendPose = (A, B, u) => { const q = { ...B, feet: {}, hands: {} }; for (const k of ["pitch", "bend", "side", "twist", "roll", "breath", "breathAmp"]) q[k] = lerp(A[k] ?? 0, B[k] ?? 0, u); q.root = L3(A.root, B.root, u); q.head = Object.fromEntries(["yaw", "nod", "tilt", "dy"].map((k) => [k, lerp(A.head?.[k] ?? 0, B.head?.[k] ?? 0, u)])); for (const S of SIDES) { const a = A.feet[S], b = B.feet[S]; q.feet[S] = { ...b, ball: L3(a.ball, b.ball, u), pitch: lerp(a.pitch ?? 0, b.pitch ?? 0, u), yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, u), planted: false, flat: u < 0.5 ? a.flat : b.flat }; q.hands[S] = { at: L3(A.hands[S].at, B.hands[S].at, u), elbow: L3(A.hands[S].elbow, B.hands[S].elbow, u) }; } return q; };
export function offer(o) {
  const a = o.a, P = a.prop, open = fn(o.open, 0), look = fn(o.look, 0), turn = fn(o.turn, 0), run = fn(o.run, 0), stand0 = carryCross({ ...o, open: 0 }), l = P.ua + P.fa, R = MOVES.run({ a, dist: 16, yaw: 0 });
  return { id: "offer", fast: true, dur: o.dur ?? 4, at(t) {
    const op = open(t), lk = look(t), tu = turn(t), { yaw, X } = place(o), f = stand0.at(t), st = f.people[0];
    if (lk > 0 || op > 0) { st.pose = { ...st.pose, bend: st.pose.bend + 5 * lk, head: { nod: lerp(st.pose.head.nod, 20, lk), tilt: lerp(st.pose.head.tilt, -3, lk), yaw: 8 * lk } }; st._s = null; const J = solved(st).J, r0 = fistAt(st, "R", o.grip ?? f.grip), r1 = palmUp(st, "R", add(J.shoulderR, X([0.16, -0.62, 0.52 * l]))); if (lk <= 0) reach(st, "R", r0.p, { ...r0, to: "palm", u: sm(0, 1, op) }); else blendReach(st, "R", { ...r0, pose: "palm" }, r1, lk, { arc: 0.04 }); f.solids = f.solids.filter(() => op < 0.55); }
    if (tu > 0) { const rn = run(t), rt = 0.55 + rn * rn / (rn + 0.45), q = R.at(rt).people[0], u = clamp(tu), d = (o.turnBy ?? 180) * u, z = MOVES.run ? R.at(rt).track[2] - R.at(0.55).track[2] : 0; st.pose = blendPose(st.pose, q.pose, u); st.yaw = yaw + d; st.pos = add(st.pos, mv(Ry(yaw + (o.turnBy ?? 180)), [0, 0, z * u])); for (const S of SIDES) { const h = q.hands[S], A = st.hands[S], turnV = (v) => mv(Ry(st.yaw), v); st.hands[S] = { ...h, aim: unit(L3(A.aim, turnV(h.aim), u)), thumb: unit(L3(A.thumb, turnV(h.thumb), u)), palm: null, target: null, touching: false }; } st.miss = {}; st._s = null; dress(st, o.state); }
    return { ...f, people: [st] };
  } };
}
// ---------- 3  her brother comes with the sack and takes it
const sackOf = (st, g, X) => { const c = add(g, X([0.06, -0.34, -0.5])), id = "sack", col = { get f() { return M.linenC; }, get d() { return mixc(M.linenC, M.woodD, 0.55); } }, bod = add(c, X([0.05, -0.32, 0])); return { id, z: (cam) => cam.z(bod), sign: (p, cam) => (len(sub(p, g)) < 0.4 ? (cam.z(g) > cam.z(bod) - 0.1 ? 1 : -1) : len(sub(cam.rot(p), cam.rot(bod))) < 0.75 ? (cam.z(p) >= cam.z(bod) ? 1 : -1) : 0), inside: () => 0, svg: (cam) => { const E = (p, a, b, u) => ellipsoid(p, X([a, 0, 0]), X([0, 0, b]), [0, u, 0], cam), w = lineW(cam.k), G = cam.px(g), B = cam.px(bod), L = (P) => P.map(([x, y]) => [B[0] + x * cam.k, B[1] + y * cam.k]); return blob(chainHulls([E(add(g, X([0, 0.02, -0.02])), 0.09, 0.09, 0.09), E(c, 0.24, 0.24, 0.2), E(bod, 0.5, 0.4, 0.5), E(add(bod, [0, -0.32, 0]), 0.46, 0.36, 0.3)]), col, cam, taperLine(L([[-0.2, -0.4], [-0.05, -0.1], [-0.08, 0.25]]), w * 0.6, { col: mixc(M.woodD, INK, 0.2) }) + taperLine(L([[0.12, -0.36], [0.18, -0.05], [0.3, 0.15]]), w * 0.5, { col: mixc(M.woodD, INK, 0.1) }) + taperLine(L([[-0.34, 0.1], [-0.2, 0.4]]), w * 0.5, { col: M.woodD })) + taperLine([[G[0] - 0.1 * cam.k, G[1] + 0.08 * cam.k], [G[0] + 0.1 * cam.k, G[1] + 0.1 * cam.k]], w * 2.2, { a: 0, b: 0 }) + taperLine([[G[0] - 0.1 * cam.k, G[1] + 0.08 * cam.k], [G[0] + 0.1 * cam.k, G[1] + 0.1 * cam.k]], w * 1.2, { a: 0, b: 0, col: M.rope }); } }; };
// the dark strap from the sack's neck over the shoulder down to his hand on the chest, a loose end under the fist; A5's fist closes round it (woodHand)
const strapOf = (st, n, g, X) => { const thumb = woodHand(st, "L", g), e = add(g, add(mul(unit(sub(g, n)), 0.3), X([0.02, -0.02, 0.02]))), P = [n, add(L3(n, g, 0.45), X([0.03, 0, 0.09])), g, e]; return { id: "strap", by: `${st.P.id}.L`, ends: [[n, g]], z: (cam) => cam.z(g), sign: () => 0, inside: () => 0, svg: (cam) => { const Q = P.map((p) => cam.px(p).slice(0, 2)), w = lineW(cam.k), k = cam.k, F = { a: 0, b: 0 }, [x, y] = Q[0], tie = (d) => { const T = [[x - 0.13 * k, y + (d - 0.02) * k], [x + 0.13 * k, y + (d + 0.03) * k]]; return taperLine(T, 0.055 * k + 1.8 * w, F) + taperLine(T, 0.055 * k, { ...F, col: M.rope }); };
  return thumb(cam) + taperLine(Q, 0.135 * k + 1.9 * w, F) + taperLine(Q, 0.135 * k, { ...F, col: mixc(M.woodD, M.wood, 0.35) }) + taperLine(Q.slice(0, 3).map(([a, b]) => [a - 0.035 * k, b]), 0.022 * k, { a: 0.2, b: 0.2, col: M.woodLit }) + tie(0.0) + tie(0.07); } }; };
export function takes(o) {
  const a = o.a, P = a.prop, rc = fn(o.reach, 0), cs = fn(o.close, 0), as = fn(o.asleep, 0), ph = fn(o.phase, 0);
  return { id: "takes", fast: true, dur: o.dur ?? 5, at(t) {
    const { yaw, pos, X } = place(o), u = rc(t), c = cs(t), s = as(t), G = gait(P, ph(t), { awake: true, last: o.last }), br = Math.sin(t * lerp(2.1, 1.3, s)), nod = hump((t - (o.yes ?? 1e9)) / 0.5);
    const st = standing(a, { t, yaw, pos: add(pos, X([0, 0, G.z])), face: face(t, 5, { expr: { from: "kind", to: "asleep", u: s }, look: [0, 0.1 * u], blink: blinkAt(t, 5) * (1 - s) }), pose: { root: [0.03 * Math.sin(t * 1.4) * (1 - s), G.y - 0.03 * u - 0.03 * s, 0.05 * u], feet: onSpot(G.feet, G.z), pitch: 2 + 4 * u, bend: 3 + 5 * u + 3 * s, side: -3 + 2 * s, twist: 12 * u - 4, head: { nod: 2 + 5 * u + 15 * s * (1 + 0.08 * br) + 9 * nod, tilt: lerp(6, -5, s), yaw: 5 - 10 * u }, breath: br, breathAmp: 0.024 } }); for (const S of SIDES) st.pose.feet[S].planted = G.feet[S].planted; dress(st, o.state);
    const J = solved(st).J, g = add(J.shoulderL, X([-0.02, 0.2 - 0.06 * s, 0.24])), solids = []; if (o.sack !== false) { const r = within(st, "L", { p: add(J.shoulderL, X([-0.16, -0.62 - 0.03 * s, 0.4])), aim: X([-0.42, 0.5, 0.75]), palm: X([-0.8, 0, -0.3]), pose: "fist", pole: [0.45, -1, -0.3] }); reach(st, "L", r.p, r); solids.push(sackOf(st, g, X), strapOf(st, g, r.p, X)); } else hang(st, "L");
    const h = hanging(st, "R", { fwd: 0.12 }), p = o.grip ?? add(J.shoulderR, X([0.24, -0.25, (P.ua + P.fa + 0.2) * 0.95])), r1 = fistAt(st, "R", p), r = { ...r1, pose: "palm" };
    if (u < 1) blendReach(st, "R", h, r, u, { arc: 0.1, via: X([-0.1, 0, 0.1]) }); else reach(st, "R", r.p, { ...r, to: "fist", u: c });
    if (o.cross && c > (o.mine ?? 0.6)) solids.push(crossIn(st, "R", r1.p, { lean: 3, ...o })); return { people: [st], solids, grip: r1.p, track: J.pelvis };
  } };
}
// ---------- 4  Iria in the circle, both hands behind her back
export function handsBehind(o) {
  const a = o.a, P = a.prop, sq = fn(o.squeeze, 0), sh = fn(o.shrink, 0);
  return { id: "handsBehind", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X } = place(o), q = sq(t), k = sh(t), br = Math.sin(t * 2.6) * (1 - k), tr = Math.sin(t * 31) * 0.006 * q, gulp = hump((t - (o.swallow ?? 1e9)) / 0.4);
    const st = standing(a, { t, yaw, pos, stance: P.hw * 1.05, face: face(t, 3, { expr: "brave" }), pose: { root: [tr, P.hip - 0.016 - 0.02 * k, -0.05 * k], pitch: -3 - 4 * k, bend: -1 - 2 * k, side: 0, head: { nod: 3 + 5 * k - 4 * gulp, tilt: -2, yaw: 0 }, breath: br, breathAmp: 0.028, breathSh: 0.03 + 0.05 * q } }); dress(st, o.state);
    for (const S of SIDES) { const sd = sdOf(S), one = S === "R", c = surf(st, P.hip + 0.5 + 0.03 * q, sd * 180 - sd * (one ? 12 : 3), one ? 0.2 - 0.03 * q : 0.09), r = within(st, S, { p: c.p, aim: X([-sd * 0.9, -0.35, one ? -0.12 : 0]), palm: mul(c.n, one ? -1 : 1), pose: "relax", pole: [0.85, -0.45, -0.9] }); reach(st, S, r.p, { ...r, to: "fist", u: 0.35 + 0.6 * q }); }
    return { people: [st], solids: [], track: solved(st).J.pelvis };
  } };
}
// ---------- 5  the chalk circle: she kneels in the middle, turns on her knees, the arm goes round with the line
export function drawCircle(o) {
  const a = o.a, P = a.prop, U = fn(o.u, (0)), R = o.r ?? 1.45, from = o.from ?? 0, all = 360 * (o.turns ?? 1) * (o.dir ?? 1), K = kneelTall(P, 26, 1.7), ck = 0.2, off = 24 * (o.dir ?? 1);
  let lean = null; const pose = (b, t, y) => ({ ...K, root: add(K.root, [0, y ?? 0, 0]), pitch: 0.42 * b, bend: 0.7 * b, twist: 16, head: { nod: -0.32 * b + 8, yaw: -10, tilt: 0 }, breath: Math.sin(t * 5), breathAmp: 0.025 });
  const tipOf = (deg, C) => C([R * Math.sin(deg * D), 0.02, R * Math.cos(deg * D)]);
  return { id: "drawCircle", fast: true, dur: o.dur ?? 3, at(t) {
    const { yaw, pos, C } = place(o), u = U(t), deg = from + all * u, wag = Math.sin(t * 13) * (u > 0 && u < 1 ? 1 : 0), y0 = deg + off * 0.4, need = (st) => { const J = solved(st).J, g = add(tipOf(deg, C), add([0, ck + 0.06, 0], mul(unit(sub(J.shoulderR, tipOf(deg, C))), 0.1))); return len(sub(g, J.shoulderR)) - (P.ua + P.fa + a.handLen * 0.42) * 0.93; };
    if (lean === null) { let lo = 8, hi = 88; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (need(standing(a, { t: 0, yaw: yaw + from + off * 0.4, pos, pose: pose(m, 0) })) > 0) lo = m; else hi = m; } lean = (lo + hi) / 2; if (u !== 0) { /* the lean only depends on the figure, not on the way round */ } }
    const st = standing(a, { t, yaw: yaw + y0 + 2 * wag, pos, face: face(t, 4, { expr: "brave", look: [0.1, 0.6] }), pose: pose(lean + 1.5 * wag, t, 0.012 * Math.abs(Math.sin(u * all / 26))) }); for (const S of SIDES) st.pose.feet[S].planted = false; dress(st, o.state);
    const J = solved(st).J, tip = tipOf(deg, C), ax = unit(add(mul(unit(sub(J.shoulderR, tip)), 0.55), [0, 1, 0])), g = add(tip, mul(ax, ck + 0.03)), tw = mv(Ry(st.yaw), [0, 0, 1]), r = within(st, "R", { ...grab("R", g, unit(add(tw, [0, -0.75, 0])), mul(ax, 1)), pole: [0.75, -0.4, -0.5] }); reach(st, "R", r.p, r);
    const lf = within(st, "L", { p: add(add(pos, W(st, [P.sw + 0.22, 0.07, 0.62])), [0, 0, 0]), aim: W(st, [0.2, -0.3, 1]), palm: [0, -1, 0], pose: "palm", pole: [0.8, 0, -0.6] }); reach(st, "L", lf.p, lf);
    const chalk = rod({ id: "chalk", grip: g, axis: ax, prof: [[-ck, 0.03], [-ck + 0.05, 0.05], [0.12, 0.052]], colours: { f: M.chalk, d: M.chalkD, l: M.chalk } }); return { people: [st], solids: o.chalk === false ? [] : [inHand(chalk, st, "R")], tip, deg: all * u, track: J.pelvis, grip: g };
  } };
}
// ---------- 6  over the line: a low lunge, the front foot stays in the circle, only the arm goes out
export function reachOver(o) {
  const a = o.a, P = a.prop, LU = fn(o.lunge, 1), RE = fn(o.reach, 1), GR = fn(o.grab, 0), PU = fn(o.pull, 0), L = P.thigh + P.shin;
  return { id: "reachOver", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X } = place(o), l = LU(t), r = RE(t), g = GR(t), p = PU(t), tr = (o.tremble ?? 1) * (0.25 * r * (1 - g) + 0.6 * p) * 0.014, shake = [Math.sin(t * 43) * tr, Math.sin(t * 37 + 1) * tr, 0], bz = -1.0, fz = lerp(bz, 1.02, sm(0.05, 0.92, l)), air = Math.sin(Math.PI * clamp((l - 0.05) / 0.87)), feet = { L: { ball: [P.hw * 1.15, 0.2 * air, fz + 0.47 * P.foot], planted: l >= 0.92 || l <= 0.05, pitch: 16 * air * (1 - l), yaw: 6 }, R: { ball: [-P.hw * 1.2, 0, bz + 0.47 * P.foot], planted: true, yaw: -22, pitch: 34 * l + 12 * p } };
    let y = P.hip - 0.016; const rz = lerp(bz, 0.16, l) + 0.2 * p - 0.04 * hump(l); for (const S of SIDES) { const k = footFrame(feet[S], P).ankle; y = Math.min(y, k[1] + Math.sqrt(Math.max(0.1, (L * (S === "L" ? 0.93 : 0.985)) ** 2 - (k[2] - rz) ** 2))); } y -= 0.2 * l;
    const st = standing(a, { t, yaw, pos, face: face(t, 3, { expr: p > 0 ? { from: "brave", to: "scream", u: p } : "brave" }), pose: { root: add([0, y, rz], shake), feet, pitch: 6 * l + 21 * l + 6 * r + 3 * p, bend: 10 * l + 4 * r - 7 * p, twist: 20 * r + 8 * p, side: 0, head: { nod: -20 * l - 5 * r - 6 * p, yaw: -16 * r - 6 * p, tilt: -3 * p }, legPole: [0.12, -0.2, 1], breath: Math.sin(t * 4.2), breathAmp: 0.026 * (1 - 0.7 * r), breathSh: 0.03 } }); dress(st, o.state);
    const J = solved(st).J, l0 = P.ua + P.fa + a.handLen * 0.42, tgt = add(o.grip ?? add(J.shoulderR, X([0.2, -0.02, l0 * 0.97])), mul(shake, 1.6)), h = hanging(st, "R", { fwd: 0.05 }), full = { ...fistAt(st, "R", tgt), pose: "palm", pole: [0.5, -0.9, 0] };
    if (r < 1) blendReach(st, "R", h, full, r, { arc: 0.12, via: X([-0.1, 0, -0.1]) }); else reach(st, "R", full.p, { ...full, to: "fist", u: g });
    const b0 = hanging(st, "L"), b = within(st, "L", { p: add(J.shoulderL, X([0.42 + 0.1 * p, -0.62 + 0.4 * p, -0.72])), aim: X([0.35, -0.35, -0.8]), palm: X([-0.4, -0.8, 0.3]), pose: "relax", pole: [0.5, 0.2, -1] }), bu = sm(0.1, 1, l); if (bu < 1) blendReach(st, "L", b0, b, bu, { arc: 0 }); else reach(st, "L", b.p, { ...b, to: "fist", u: 0.3 + 0.7 * Math.max(r, p) });
    const c = o.cross && g > 0.5 ? crossIn(st, "R", full.p, { lean: -4 - 5 * p, ...o }) : null; return { people: [st], solids: bits(c), grip: full.p, track: J.pelvis };
  } };
}
// ---------- 7  from behind her shoulder: the hand comes up, shaking      8  she looks into her hand: nothing
export function fromBehind(o) {
  const a = o.a, P = a.prop, U = fn(o.up, 1), H = o.hand ?? "R", T = H === "R" ? "L" : "R", sd = sdOf(H);
  return { id: "fromBehind", fast: true, dur: o.dur ?? 3, at(t) {
    const { yaw, pos, X } = place(o), u = U(t), k = (o.shake ?? 1) * u * 0.013, d = [Math.sin(t * 39) * k, Math.sin(t * 33 + 2) * k, 0];
    const st = standing(a, { t, yaw, pos, stance: P.hw * 1.2, face: face(t, 3, { expr: "holdBreath" }), pose: { root: [0, P.hip - 0.02, 0.05 * u], pitch: 2 * u, bend: 3 * u, twist: -sd * 14 * u, head: { nod: 1, yaw: sd * 10 * u, tilt: 1.5 }, breath: Math.sin(t * 2.4), breathAmp: 0.03, breathSh: 0.045 } }); dress(st, o.state);
    const J = solved(st).J, r = within(st, H, { p: add(o.grip ?? add(J["shoulder" + H], X([-sd * 0.1, 0.02, (P.ua + P.fa + 0.2) * 0.95])), d), aim: X(H === "L" ? [0.6, 0.45, 0.7] : [0.1, 0.12, 1]), palm: X([-sd * 0.8, -0.6, 0]), pose: "palm", pole: [0.75, -0.8, 0] }), h = hanging(st, H); if (u < 1) blendReach(st, H, h, r, u, { arc: 0.05, via: X([sd * 0.08, 0, 0.05]) }); else reach(st, H, r.p, r);
    hang(st, T, { fwd: 0.02, bend: 0.3 }); return { people: [st], solids: [], grip: r.p, track: J.pelvis };
  } };
}
export function lookHand(o) {
  const a = o.a, P = a.prop, U = fn(o.u, 1), S = o.hand ?? "R", sd = sdOf(S), l = P.ua + P.fa;
  return { id: "lookHand", fast: true, dur: o.dur ?? 3, at(t) {
    const { yaw, pos, X } = place(o), u = U(t), br = Math.sin(t * 2.2), turn = Math.sin(t * 1.1);
    const st = standing(a, { t, yaw, pos, stance: P.hw * 1.35, face: face(t, 3, { expr: "empty" }), pose: { root: [0.02 * turn, P.hip - 0.03, 0], pitch: 2, bend: 3 + 5 * u, twist: -sd * -4 * u, side: 1.5 * turn, head: { nod: 6 + 17 * u, yaw: sd * 12 * u, tilt: sd * 4 * u }, breath: br, breathAmp: 0.03 } }); dress(st, o.state);
    const J = solved(st).J, r = palmUp(st, S, o.grip ?? add(J["shoulder" + S], X([-sd * 0.1, -0.55 + 0.02 * br, 0.56 * l + 0.2]))), h = hanging(st, S); if (u < 1) blendReach(st, S, h, r, u, { arc: 0.03 }); else reach(st, S, r.p, r); hang(st, S === "R" ? "L" : "R", { fwd: 0.04 + 0.02 * turn, bend: 0.3 }); return { people: [st], solids: [], grip: r.p, track: J.pelvis };
  } };
}
// ---------- 9  he sits up in the lane and finds his feet (o.prop: deg he leans on the hand in the grass; o.knee: true = the other hand hangs over the knee)
export function sitUpLane(o) {
  const a = o.a, P = a.prop, L = P.thigh + P.shin, U = fn(o.u, 1), LK = fn(o.look, 0), dp = Math.max(...a.rings.map((r) => r.d));
  return { id: "sitUpLane", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X, C } = place(o), u = U(t), lk = LK(t), s3 = (a, b) => { const v = clamp((u - a) / (b - a)); return v * v * (3 - 2 * v); }, up = s3(0, 0.95), kn = s3(0.25, 1), w = Math.sin(t * 1.7), feet = Object.fromEntries(SIDES.map((S) => { const k = S === "L" ? kn : kn * 0.55; return [S, { ball: [sdOf(S) * lerp(P.hw * 1.3, P.hw * 1.7, kn), lerp(0.42, 0.06, k), lerp(0.985, S === "L" ? 0.66 : 0.86, k) * L + 0.12], planted: false, pitch: lerp(-58, S === "L" ? -8 : -40, k), yaw: sdOf(S) * 14 }]; }));
    const st = standing(a, { t, yaw, pos, face: face(t, 6, { expr: { from: { name: "wake", u: sm(0.1, 0.7, u) }, to: "puzzled", u: lk }, look: [0, 0.6 * lk] }), pose: { root: [0, lerp(dp + 0.02, 0.4, up), 0], pitch: lerp(-80, -6, up) + 5 * lk, bend: lerp(2, 16, up) + 8 * hump(u) + 3 * lk, side: 2 * w * up + (o.prop ?? 0) * up, feet, legPole: [0.5, 1, 0.3], head: { nod: lerp(-4, 2, up) + 16 * lk + 8 * hump(u), yaw: 8 * lk, tilt: 5 * lk }, breath: Math.sin(t * 2), breathAmp: 0.025 } }); dress(st, o.state);
    const J = solved(st).J; for (const S of SIDES) { const sd = sdOf(S), g = within(st, S, { p: C([sd * lerp(P.sw + 0.42, P.sw + (o.prop ? 0.36 : 0.3), up), 0.1, lerp(-0.45, -0.5, up)]), aim: X([sd * (o.prop ? lerp(0.45, 0.9, up) : 0.45), -0.1, lerp(0.9, o.prop ? 0.3 : -0.55, sm(0.2, 0.7, u))]), palm: [0, -1, 0], pose: "palm", pole: [0.9, 0.2, -0.6] }); if (S === "R") { const k = o.knee ? { p: add(J["knee" + S], X([sd * 0.02, 0.24, 0.2])), aim: X([-sd * 0.12, -0.8, 0.6]), palm: X([0, -0.6, -0.8]), pose: "relax", pole: [1, -0.3, -0.2] } : onThigh(st, S, 0.72), v = sm(0.5, 1, u); if (v <= 0) reach(st, S, g.p, g); else if (v < 1) blendReach(st, S, g, k, v, { arc: 0.15 }); else reach(st, S, k.p, k); } else reach(st, S, g.p, g); }
    return { people: [st], solids: [], track: J.pelvis };
  } };
}
// ---------- 10  she flies round his neck and they fall over. a runs along +z of the move, b sits and looks at her
function tip(st, piv, th) {   // the whole figure turns round a line on the ground (rigid, in the plane of the move)
  const yaw = st.yaw * D, c = Math.cos(yaw), s = Math.sin(yaw), M0 = st.tipYaw * D, fwd = [Math.sin(M0), 0, Math.cos(M0)], rot = (v) => { const z = dot(v, fwd), r = sub(v, mul(fwd, z)), y = v[1], cc = Math.cos(th * D), ss = Math.sin(th * D); return add([r[0], y * cc - z * ss, r[2]], mul(fwd, z * cc + y * ss)); }, Wd = (p) => add(st.pos, mv(Ry(st.yaw), p)), back = (w) => mv(Ry(-st.yaw), sub(w, st.pos)), T = (p) => back(add(piv, rot(sub(Wd(p), piv)))); void c; void s;
  const sg = dot([Math.sin(yaw), 0, Math.cos(yaw)], fwd) > 0 ? 1 : -1, q = st.pose; st.pose = { ...q, root: T(q.root), pitch: q.pitch + sg * th, feet: Object.fromEntries(Object.entries(q.feet).map(([S, f]) => [S, { ...f, ball: T(f.ball), pitch: (f.pitch ?? 0) + sg * th, planted: false, flat: false }])), hands: Object.fromEntries(Object.entries(q.hands).map(([S, h]) => [S, { at: T(h.at), elbow: T(h.elbow) }])) }; if (q.legPole) { const v = mv(Ry(-st.yaw), rot(mv(Ry(st.yaw), [0, q.legPole[1], q.legPole[2]]))); st.pose.legPole = [q.legPole[0], v[1], v[2]]; } if (q.legPoles) { st.pose.legPoles = Object.fromEntries(Object.entries(q.legPoles).map(([S, p]) => [S, mv(Ry(-st.yaw), rot(mv(Ry(st.yaw), p)))])); }
  for (const S of SIDES) { const h = st.hands[S]; st.hands[S] = { ...h, aim: rot(h.aim), thumb: h.thumb && rot(h.thumb), palm: h.palm && rot(h.palm), target: h.target && add(piv, rot(sub(h.target, piv))) }; } st._s = null; return st;
}
export function flyHug(o) {
  const A = o.a, B = o.b, pa = A.prop, pb = B.prop, RU = fn(o.run, (t) => 1 - (1 - clamp(t / 0.7)) ** 1.45), HU = fn(o.hug, (t) => sm(0.36, 0.72, t)), FA = fn(o.fall, (t) => sm(0.56, 1.15, t)), LA = fn(o.laugh, (t) => sm(1.0, 1.3, t)), q = o.cheek ?? 1, La = pa.thigh + pa.shin, Lb = pb.thigh + pb.shin, from = o.from ?? 3.4, gap = 0.98;
  return { id: "flyHug", fast: true, dur: o.dur ?? 2.2, at(t) {
    const { yaw, pos, X, C } = place({ ...o, yaw: o.yaw ?? 60 }), r = RU(t), h = HU(t), f = FA(t), la = LA(t), ha = Math.sin(t * 17) * la, land = sm(0.5, 1, r), bump = Math.sin(clamp((f - 0.9) / 0.1) * Math.PI) * 0;
    // he sits, legs apart, leans back a little, then takes her
    const seat = 0.42, b = standing(B, { t, yaw: yaw + 180, pos, face: face(t, 6, { expr: { from: { from: "puzzled", to: "fear", u: 0.6 }, to: "laugh", u: sm(0.15, 0.7, Math.max(h, la)) }, look: [0.35 * (1 - h), -0.25 * (1 - h)], blink: 0 }), pose: { root: [q * 0.16 * h, seat, 0], pitch: -4 - 5 * h + 1.5 * ha * 0.5, bend: 12 - 6 * h + 1.2 * ha, side: q * 3 * h, feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * 1.0, 0.02, 0.72 * Lb + 0.1], planted: false, pitch: -6, yaw: sdOf(S) * 26 }])), legPole: [0.75, 1, 0.3], head: { nod: 2 - 6 * h - 6 * (1 - h), tilt: q * 9 * h, yaw: q * lerp(40, 20, h) }, breath: Math.sin(t * 3), breathAmp: 0.02 } });
    // she runs, throws herself forward, lands on her knees between his feet
    const K = kneelTall(pa, 4, 1.15), z = lerp(-from, -gap, r), st2 = 2.1 * r * Math.PI, runF = Object.fromEntries(SIDES.map((S) => { const k = Math.sin(st2 + (S === "L" ? 0 : Math.PI)), cz = Math.cos(st2 + (S === "L" ? 0 : Math.PI)); return [S, { ball: [sdOf(S) * pa.hw, 0.04 + 0.34 * clamp(-cz) + 0.02, 0.62 * k + 0.2], planted: false, pitch: 20 + 40 * clamp(-k), flat: false }]; })), feet = Object.fromEntries(SIDES.map((S) => [S, { ...K.feet[S], ball: L3(runF[S].ball, K.feet[S].ball, land), pitch: lerp(runF[S].pitch, K.feet[S].pitch, land), planted: false }]));
    const a = standing(A, { t, yaw, pos: C([0, 0, z]), face: face(t, 3, { expr: { from: "relief", to: "laughCry", u: Math.max(land, h) } }), pose: { root: [-q * 0.16 * Math.max(h, land * 0.6), lerp(pa.hip - 0.2 - 0.06 * Math.cos(st2 * 2), K.root[1], land) + 0.22 * hump((r - 0.4) / 0.6), 0.06 * land], pitch: lerp(12, 7, h) + 8 * hump(land) + 1.5 * ha, bend: 6 + 4 * h, side: -q * 3 * h, feet, legPoles: Object.fromEntries(SIDES.map((S) => [S, L3([sdOf(S) * 0.1, -0.3, 1], K.legPoles[S], land)])), head: { nod: -8 + 6 * h, tilt: -q * 9 * h, yaw: -q * 20 * h }, breath: Math.sin(t * 5), breathAmp: 0.02 } });
    const ja = solved(a).J;
    for (const S of SIDES) { const sd = sdOf(S), far = sd === q, Y = (v) => W(a, v), Z = (v) => W(b, v), hr = Math.sin(st2 + (S === "L" ? Math.PI : 0)), h0 = { ...hanging(a, S, { fwd: 0.42 + 0.12 * hr * (1 - land), bend: 0.6 }), pole: [0.95, -0.7, -0.1] }, op = within(a, S, { p: add(ja["shoulder" + S], Y(far ? [sd * 0.2, -0.3, 0.95] : [sd * 0.42, 0.22, 1.1])), aim: Y([sd * 0.15, 0.15, 1]), palm: Y([-sd, 0, 0.1]), pose: "palm", pole: [0.9, -0.5, 0] }), g = surf(b, pb.shoulder + (far ? -0.3 : 0.06), -sd * (far ? 35 : 136), far ? 0.1 : 0.18), c = within(a, S, { p: g.p, aim: Y([-sd * 0.8, 0.05, 0.55]), palm: mul(g.n, -1), pose: "chest", pole: [0.95, 0.15, 0] }), o1 = sm(0, 0.7, r);
      if (h <= 0) blendReach(a, S, h0, op, o1, { arc: 0.05 }); else if (h < 1) blendReach(a, S, op, c, h, { arc: 0.05, via: Y(far ? [0, -0.2, -0.3] : [sd * 0.25, -0.38, 0]) }); else reach(a, S, c.p, c);
      const k0 = within(b, S, { p: add(solved(b).J["shoulder" + S], Z(far ? [sd * 0.72, -0.3, 0.95] : [sd * 0.05, -0.42, 1.25])), aim: Z([sd * 0.25, 0.2, 1]), palm: Z([-sd * 0.8, 0.4, 0]), pose: "palm", pole: far ? [0.9, -0.6, -0.2] : [0, -1, 0.1] }), g2 = surf(a, sd === q ? pa.shoulder - 0.36 : pa.hip + (sd === q ? 0.62 : 1.3), 180 + sd * (sd === q ? 20 : 60), 0.1), k1 = within(b, S, { p: g2.p, aim: Z([-sd * 0.95, 0.1, 0.2]), palm: mul(g2.n, -1), pose: "chest", pole: far ? [0.95, -0.35, 0] : [0, -1, 0.1] }); if (h < 1) blendReach(b, S, k0, k1, h, { arc: 0, via: Z([sd * (far ? 0.42 : 0.05), 0, 0.1]) }); else reach(b, S, k1.p, k1); }
    if (f > 0) { const th = (o.over ?? 52) * f * f * (1.7 - 0.7 * f) + bump, piv = add(pos, X([0, 0.16, 0.2])); a.tipYaw = b.tipYaw = yaw; tip(a, piv, th); tip(b, piv, th); }
    dress(a, o.state); dress(b, o.stateB); return { people: [a, b], solids: [], track: solved(b).J.pelvis };
  } };
}
// ---------- 11  awake: he walks away from us, stops on the sill, looks back
export function walkOut(o) {
  const a = o.a, P = a.prop, ph = fn(o.phase, 0), LK = fn(o.look, 0), q = o.over === "R" ? -1 : 1, last = o.last ?? 1e9;
  return { id: "walkOut", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X } = place(o), p = ph(t), k = LK(t), G = gait(P, p, { awake: true, last: o.last, step: o.step }), w = G.sway, still = clamp(p) * (1 - clamp(p - last)), l = P.ua + P.fa;
    const st = standing(a, { t, yaw, pos: o.travel === false ? pos : add(pos, X([0, 0, G.z])), face: face(t, 5, { expr: "calm" }), pose: { root: [-0.05 * w, G.y, 0.01], feet: onSpot(G.feet, G.z), roll: -2.6 * w, pitch: 2 * still, bend: 2 + 3 * k, side: 1.5 * w, twist: 5 * w + q * 24 * k, head: { yaw: -4 * w + q * 52 * k, nod: 3 + 5 * k, tilt: -q * 3 * k }, legPole: [0.1, -0.3, 1], breath: Math.sin(t * 1.9), breathAmp: 0.024 } }); if (o.travel !== false) for (const S of SIDES) st.pose.feet[S].planted = G.feet[S].planted; dress(st, o.state);
    for (const S of SIDES) { const s = -sdOf(S) * Math.sin(Math.PI * (p - 0.12)) * still; hang(st, S, { fwd: l * (0.06 + 0.2 * s), bend: 0.25 + 0.5 * clamp(s), out: 0.02 }); } return { people: [st], solids: [], track: solved(st).J.pelvis };
  } };
}
// ---------- 12  sixty years later: she holds it out, his hand closes over hers
export function oldGive(o) { const m = carryCross({ h: 1.3, lean: 4, ...o }); return { ...m, id: "oldGive", dur: o.dur ?? 4 }; }
export function oldTake(o) {
  const a = o.a, P = a.prop, OV = fn(o.over, 0), l = P.ua + P.fa;
  return { id: "oldTake", fast: true, dur: o.dur ?? 4, at(t) {
    const { yaw, pos, X, C } = place(o), u = OV(t), br = Math.sin(t * 1.5), sway = Math.sin(t * 0.8);
    const st = standing(a, { t, yaw, pos, stance: P.hw * 1.3, face: face(t, 6, { expr: "oldSmile", look: [0, 0.05] }), pose: { root: [0.03 * sway, P.hip - 0.05, 0.05 * u], pitch: 3 + 3 * u, bend: 3 * u, side: 1.2 * sway, twist: 10 * u, head: { nod: -5 + 2 * u, yaw: -7 * u, tilt: 3 + 1.5 * sway }, legPole: [0.3, 0, 1], breath: br, breathAmp: 0.026 } }); dress(st, o.state);
    const J = solved(st).J, solids = [], h = hanging(st, "R", { fwd: 0.1 }), p = o.grip ?? add(J.shoulderR, X([0.24, -0.25, (l + 0.2) * 0.93])), r = { ...fistAt(st, "R", add(p, X([-0.05, 0.02, 0.0]))), pose: "palm" }, v = sm(0, 0.72, u); if (v < 1) { blendReach(st, "R", h, r, v, { arc: 0.08 }); if (o.clasp) woodHand(st, "R", st.hands.R.target, { pose: "rest", to: "reach", u: v, stub: false }); } else reach(st, "R", r.p, { ...r, to: "fist", u: 0.92 * sm(0.72, 1, u) }); if (o.clasp && v >= 1) woodHand(st, "R", add(p, X([0, 0.05, 0])), { pose: "reach", to: "clasp", u: sm(0.72, 1, u), stub: false, turn: 26 * (X([0, 0, 1])[0] < 0 ? 1 : -1) });      // clasp: his hand lies OVER hers round the wood, as in 30B
    if (o.stick !== false) { const foot = C([P.sw + 0.34, 0.03, 0.62]), g = C([P.sw + 0.26, P.hip + 0.42, 0.52]), ax = unit(sub(g, foot)), k = within(st, "L", { ...grab("L", g, X([-0.25, -0.35, 0.9]), X([0, 1, 0.1])), pole: [0.6, -0.7, -0.5] }), K = rod({ id: "stick", grip: k.p, axis: ax, colours: { f: M.wood, d: M.woodD, l: M.woodLit }, prof: [[-len(sub(k.p, foot)), 0.035], [-0.9, 0.05], [0.1, 0.058], [0.22, 0.075], [0.28, 0.05]] }); reach(st, "L", k.p, k); solids.push(inHand(K, st, "L")); } else hang(st, "L");
    return { people: [st], solids, grip: r.p, track: J.pelvis };
  } };
}
const OWN = { carryCross, offer, takes, handsBehind, drawCircle, reachOver, fromBehind, lookHand, sitUpLane, flyHug, walkOut, oldGive, oldTake };
export const SC_MOVES = Object.fromEntries(Object.entries(OWN).map(([id, f]) => [id, (o) => swinging(f(o), o)]));

// ---------- on the anchors of the plan
// the camera that puts this person's head on [x, y] with k px per head
export function camAt(st, [x, y, k], o = {}) {
  const kk = k / (st.P.headSize ?? 1), c0 = camera({ x: 0, y: 0, k: kk, yaw: o.camYaw ?? 0, tilt: o.tilt }), h = c0.px(solved(st).J.head), c = camera({ x: x - h[0], y: y - h[1], k: kk, yaw: o.camYaw ?? 0, tilt: o.tilt });
  c.world = ([px, py], z = 0) => mv(Ry(-c.yaw), [(px - c.x) / kk, (c.y - py + z * kk * c.tilt) / kk, z]);
  // the point under a pixel that this hand can hold: as far in front of the shoulder as the arm goes
  c.near = (s, S, p, part = 0.95) => { const sh = c.rot(solved(s).J["shoulder" + S]), R = (s.P.prop.ua + s.P.prop.fa + s.P.handLen * 0.42) * part, f = (z) => len(sub(c.rot(c.world(p, z)), sh)) - R; let a = sh[2], b = sh[2] + R * 1.2; const fw = c.z(mv(solved(s).Ru, [0, 0, 1])); if (fw < -0.3) b = sh[2] - R * 1.2; if (f(a) > 0) return c.world(p, a); for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return c.world(p, a); };
  return c;
}
export function stage(name, o, anchor, q = {}) {
  const make = typeof name === "function" ? name : SC_MOVES[name] ?? MOVES[name]; if (!make) throw new Error(`sc-people: no move "${name}"`);
  const o1 = { ...o, yaw: o.yaw ?? (name === "flyHug" ? undefined : anchor[3]) }, m0 = make(o1), t0 = q.t0 ?? 0, i = q.who ?? 0, s0 = m0.at(t0).people[i], cam = camAt(s0, anchor, q); if (q.grip) o1.grip = q.grip.length === 3 ? q.grip : cam.near(s0, o.hand ?? "R", q.grip, q.part);
  const m = q.grip ? make(o1) : m0, own = !SC_MOVES[name] && typeof name === "string"; let bend = null;
  if (q.feetY) { const ref = m.at(t0).people[i], J = solved(ref).J, y0 = cam.px(J.head)[1] + 1.25 * cam.k, y1 = cam.px([J.pelvis[0], 0, J.pelvis[2]])[1], cx = cam.px(J.pelvis)[0], DD = y1 - y0, mw = 0.5 * cam.k, e = 1 - Math.exp(-DD / mw), kk = clamp(((q.feetY - y0) - mw * e) / (DD - mw * e), 0.45, 1), kx = lerp(1, kk, 0.55); bend = (x, y) => { const d = y - y0; if (d <= 0) return [x, y]; const s = lerp(1, kx, clamp(d / DD) ** 0.8); return [cx + (x - cx) * s, y0 + kk * d + (1 - kk) * mw * (1 - Math.exp(-d / mw))]; }; bend.k = kk; }
  return { move: m, cam, bend, draw(t) {
    const f = m.at(t); if (own) { dress(f.people[0], o.state); if (f.people[1]) dress(f.people[1], o.stateB); } if (q.hide) for (const st of f.people) st.hide = { ...st.hide, ...q.hide };
    const r = scene(f.people, [...(q.bare ? [] : f.solids), ...(q.solids?.(t, f) ?? [])], cam), at = {}; for (const st of f.people) at[st.P.id] = marksOf(st, cam); if (f.tip) at.tip = cam.px(f.tip).slice(0, 2); if (bend) for (const id in at) { if (Array.isArray(at[id])) at[id] = bend(...at[id]); else for (const n in at[id]) if (Array.isArray(at[id][n])) at[id][n] = bend(...at[id][n]); }
    return { svg: slim(r.svg.replace(NOTHUMB, ""), bend), at, f, notes: r.notes };
  } };
}
// ---------- the same picture, fewer bytes: one path for a body instead of forty twice, straight runs thinned out; map(x, y) bends it on the way
const NUM = /[MLHVCSQTAZmlhvcsqtaz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g, r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
const joinN = (L) => { let s = ""; for (const v of L) { const q = r1(v); s += s && q[0] !== "-" ? " " + q : q; } return s; };
const thin = (P, e) => { if (P.length < 4) return P; const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const S = [[0, P.length - 1]]; while (S.length) { const [a, b] = S.pop(); let m = 0, k = -1; const [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l < 1e-6 ? Math.hypot(P[i][0] - ax, P[i][1] - ay) : Math.abs((P[i][0] - ax) * dy - (P[i][1] - ay) * dx) / l; if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; S.push([a, k], [k, b]); } } return P.filter((_, i) => keep[i]); };
const EPS = 0.6, TINY = 9;   // px: what the eye does not see at 1080 wide
function redo(d, map) {
  const T = d.match(NUM) ?? []; let i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, out = "", px = 0, py = 0, run = null; const n = () => +T[i++], F = map ?? ((a, b) => [a, b]);
  const flush = () => { if (!run) return; const P = thin(run, EPS); if (P.length > 1) { const L = []; for (let j = 1; j < P.length; j++) { const a = Math.round((P[j][0] - px) * 10) / 10, b = Math.round((P[j][1] - py) * 10) / 10; L.push(a, b); px += a; py += b; } out += "l" + joinN(L); } run = null; }, start = () => { run ??= [[px, py]]; };
  while (i < T.length) { if (/[a-zA-Z]/.test(T[i]) && T[i].length === 1) c = T[i++]; const rel = c === c.toLowerCase(), C = c.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "Z") { flush(); out += "Z"; x = sx; y = sy; const q = F(x, y); px = Math.round(q[0] * 10) / 10; py = Math.round(q[1] * 10) / 10; continue; }
    if (C === "M") { flush(); x = ox + n(); y = oy + n(); sx = x; sy = y; const q = F(x, y); px = Math.round(q[0] * 10) / 10; py = Math.round(q[1] * 10) / 10; out += "M" + joinN([px, py]); c = rel ? "l" : "L"; continue; }
    if (C === "L" || C === "H" || C === "V") { const nx = C === "V" ? x : ox + n(), ny = C === "H" ? y : oy + n(); start(); if (map && Math.hypot(nx - x, ny - y) > 60) for (const u of [0.25, 0.5, 0.75]) run.push(F(lerp(x, nx, u), lerp(y, ny, u))); x = nx; y = ny; run.push(F(x, y)); continue; }
    if (C === "C") { const j = i, ex = ox + +T[i + 4], ey = oy + +T[i + 5]; if (Math.hypot(ex - x, ey - y) < TINY) { start(); i += 6; x = ex; y = ey; run.push(F(x, y)); continue; } i = j; }
    flush(); if (C === "C" || C === "Q" || C === "S" || C === "T") { const m = { C: 3, Q: 2, S: 2, T: 1 }[C], L = []; for (let j = 0; j < m; j++) { x = ox + n(); y = oy + n(); const q = F(x, y); L.push(q[0] - px, q[1] - py); } const z = L.length; px += Math.round(L[z - 2] * 10) / 10; py += Math.round(L[z - 1] * 10) / 10; out += c.toLowerCase() + joinN(L); continue; }
    if (C === "A") { const a = [n(), n(), n(), n(), n()]; x = ox + n(); y = oy + n(); const q = F(x, y); out += "A" + joinN([...a, q[0], q[1]]); px = Math.round(q[0] * 10) / 10; py = Math.round(q[1] * 10) / 10; continue; } break; }
  flush(); return out;
}
export function slim(svg, map) {
  let s = svg.replace(/<clipPath id="(\w+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (_, id, L) => `<defs><path id="${id}" d="${L.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`);
  s = s.split(/(<pattern[\s\S]*?<\/pattern>)/).map((p, i) => (i % 2 ? p : p.replace(/ d="([^"]+)"/g, (_, d) => ` d="${redo(d, map)}"`).replace(/<(ellipse|circle) cx="([^"]+)" cy="([^"]+)"/g, (m, e, a, b) => { if (!map) return m; const q = map(+a, +b); return `<${e} cx="${r1(q[0])}" cy="${r1(q[1])}"`; }))).join("");
  // a long outline that is drawn twice (ink, fill, clip) is written once
  const seen = new Map(); for (const m of s.matchAll(/<path d="([^"]{160,})"/g)) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1); const ids = new Map(); let defs = ""; for (const [d, n] of seen) if (n > 1) { const id = SC.uid("d"); ids.set(d, id); defs += `<path id="${id}" d="${d}"/>`; }
  return ids.size ? `<defs>${defs}</defs>` + s.replace(/<path d="([^"]{160,})"/g, (m, d) => (ids.has(d) ? `<use href="#${ids.get(d)}"` : m)) : s;
}
export const OWN_MOVES = OWN;

// the lines of basecheck.mjs (ids "sc ..."): the new moves at the speed of the film, and the five people in the base moves the shots use
export function scCases(c) {
  const ln = (a, b) => (t) => clamp((t - a) / (b - a)), so = (a, b) => (t) => sm(a, b, t), steps = (v, n) => (t) => clamp(t / v, 0, n), p = Object.fromEntries(Object.entries(SC_PEOPLE).map(([n, f]) => [n, f()])), clog = SC_PEOPLE.boy({ shoes: true, id: "clog" }), k = (id, m, o) => ({ id: "sc " + id, move: SC_MOVES[m](o) }), b = (id, m, o) => ({ ...c("sc " + id, m, o) });
  return [k("carry walk boy", "carryCross", { a: p.boy, cross: true, phase: steps(0.62, 5), last: 4, dur: 3.6 }), k("carry push boy", "carryCross", { a: p.boy, cross: true, push: so(0.6, 1.1), dur: 2 }), k("carry walk girl", "carryCross", { a: p.girl, cross: true, phase: steps(0.62, 5), last: 4, dur: 3.6 }), k("carry both boy", "carryCross", { a: p.boy, cross: true, both: true, phase: steps(0.62, 4), dur: 2.5 }), k("carry kneel boy", "carryCross", { a: p.boy, cross: true, kneel: true, open: so(1, 1.4), dur: 2 }),
    k("offer man", "offer", { a: p.man, cross: true, open: so(0.3, 0.7), look: so(0.5, 1.2), turn: so(1.4, 2.2), run: (t) => Math.max(0, t - 1.9), dur: 3 }), k("takes clog", "takes", { a: clog, reach: so(0.3, 1.1), close: so(1.1, 1.5), asleep: so(1.7, 3), cross: true, dur: 3.4 }), k("hands behind", "handsBehind", { a: p.girl, squeeze: so(0.5, 1), shrink: so(1.2, 1.8), dur: 2.4 }), k("circle", "drawCircle", { a: p.girl, u: so(0.2, 2), dur: 2.3 }),
    k("reach over", "reachOver", { a: p.girl, cross: true, lunge: so(0, 0.8), reach: so(0.4, 1.4), grab: so(1.5, 1.9), pull: so(2.3, 2.5), dur: 3 }), k("from behind", "fromBehind", { a: p.girl, up: so(0.3, 1.5), dur: 2.2 }), k("look hand", "lookHand", { a: p.girl, u: so(0.3, 1.2), dur: 2 }), k("sit up", "sitUpLane", { a: p.boy, u: so(0.2, 1.1), look: so(1.3, 1.7), dur: 2.4 }), k("fly hug", "flyHug", { a: p.girl, b: p.boy, dur: 1.9 }), k("walk out", "walkOut", { a: clog, phase: ln(0.0, 1), last: 3, dur: 2.6, ...{ phase: steps(0.5, 4), look: so(2, 2.5) } }), k("old give", "oldGive", { a: p.oldgirl, cross: true, dur: 1.5 }), k("old take", "oldTake", { a: p.oldboy, over: so(0.3, 1.3), dur: 2 }),
    ...["boy", "girl", "man", "oldgirl", "oldboy"].flatMap((n) => [b(`stand ${n}`, "stand", { a: p[n] }), b(`walk ${n}`, "walk", { a: p[n] })]), ...["boy", "girl"].flatMap((n) => [b(`table ${n}`, "table", { a: p[n], sit: "talk" }), b(`eat ${n}`, "eat", { a: p[n] }), b(`bed ${n}`, "bedEdge", { a: p[n] }), b(`run ${n}`, "run", { a: p[n] }), b(`turn ${n}`, "turn", { a: p[n] })]), b("dig girl", "dig", { a: p.girl }), b("wake boy", "wake", { a: p.boy }), b("blanket boy", "blanket", { a: p.boy }), b("shoulder", "touch", { a: p.boy, b: p.girl })];
}
