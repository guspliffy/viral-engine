// The ladle (Funayurei): THE MOVES OF NAMI AND GRANDPA (designer P, 23 Dec 2026), on the movement base (folklore/base): joints and contacts, right from every side; no arm is drawn by hand.
// ============================== USAGE ==============================
//   import { FM, aimCam, spot, waterline } from "./folklore/cast/fy-moves.mjs";      import { makeNami } from "./folklore/base/people/fy-nami.mjs";  import { makeGran } from "./folklore/base/people/fy-gran.mjs";
//   import { scene, resetIds } from "./folklore/base/figure.mjs";
//   ONCE:        const nami = makeNami(), mv = FM.kneelLadle({ a: nami }), cam = aimCam(mv, 0, FP.VIEWS.ABOVE.heads.nami);
//   EACH FRAME:  FY.resetIds(); resetIds(); FY.mood("lamp");  const f = mv.at(t);  svg += scene(f.people, f.solids, cam).svg;
//   aimCam(mv, t0, { x, y, k, yaw }, { who = 0, tilt })   a camera of the base that puts the head of people[who] at time t0 on that point of the picture, size k; yaw = the way the FACE looks then. Keep it for the whole shot.
//   f = { people, solids (ladle, oar; leave them out to draw your own), at: { WORLD points }, ... }      spot(cam, f.at.cup) -> [x, y] on the screen
//   waterline(st, "ankles" | "knees" | "waist" | "chest") -> world height; spot(cam, [st.pos[0], h, st.pos[2]]) = where your water has to cut
//   ALL MOVES take: a (the person; b = the second one), yaw, x, z (place), face: { expr, look, talk, blink, tears0 } or (t) => ({...}) (goes over the move's own acting), wet 0..1 or (t) =>, wind [dx, dy] or (t) =>.
//   -- Nami --
//   kneelLadle  { pull: 0..1 | (t) => , kind: "good" }        1, 3    kneels on her heels, both hands press the ladle to her chest, looks up; pull = makes herself small. at.cup
//   searchCord  { t1 = 1.0 }                                  4       looks along the hands on her left, then lifts her right wrist and looks at the red cord. at.cord
//   knockRail   { knocks: FP.KNOCKS[6], railY = 1.05 }        6       kneels at the edge, three knocks with the right fist, then looks out and waits. at.knock, at.rail
//   bail        { T = 1.5, to: 1 }                            14b     dips, lifts, throws over the edge (to = 1 her left, -1 her right). f.fill 0..1, f.pour 0..1, at.cup, at.lip
//   holdUp      { up = 0.9, turn = 2.2 }                      15      lifts the full ladle high, looks at it; at `turn` she hears them. f.fill, at.cup
//   waistDeep   { cover = 99, cross: true = the forearms cross over the crown, elbows out }                                21, 22  stands, arms a little off the water, waits; from `cover` s on she covers her head
//   row         { T = 1.1, faster = 0 }                       25c 26c one long oar, both hands, whole body; faster = how much of the pace is added per second. f.ph (strokes), at.blade, at.grip
//   runSurf     { stop = 1.35 }                               27      runs in, then holds her right hand out as far as it goes (holdOut = the same from `stop` on). at.tip
//   find        {}                                            31      bends down, lifts the broken ladle and looks through it. at.cup
//   cheek       { a: nami, b: gran, stop = 2.6, hold: { phi, h, up, out, aim, pole } his hand }              33      the cord on the handle to her cheek, eyes shut, his hand on her shoulder; at `stop` her head comes up and she freezes. at.cord
//   fromBehind  { up }                                            34, 35  stands, the broken ladle hangs in her right hand (camera behind her). at.cup
//   -- Grandpa --
//   swim        { T = 1.3 }                                   8       crawl towards his own front; the water surface is world y = 0. at.water
//   overRail    { railY = 1.0 }                               9a      hands on the edge, throws himself over, lands on one knee at f.land = 1.3 s. The edge is the line z = 0. at.knee
//   smash       { hit = 1.15 }                                10a     pulls the old ladle from under the bench, one blow on its edge at `hit`; f.broken true from then. at.cup, at.bench
//   throwIt     { rel = 0.62 }                                10c     swings and throws it over the edge to his left; from `rel` on the ladle is yours: f.gone, at.cup, at.fly (direction)
//   feelCrack   { jet = 1.0 }                                 13b     on his knees, both hands feel along the boards; at `jet` the sea shoots up between them. at.crack
//   plank       { push: 0..1, brace: true = no arms (14a, 25a: scene B draws them spread on the planks) }     14a 25a sits low, back against the planks behind him, feet braced, pushes. at.back
//   nod         { t0 = 0.8 }                                  28      stands, understands, one slow nod
//   -- both --
//   hugBoat     { a: gran, b: nami }                          12      he kneels and pulls her in (her crying face shows when aimCam gets yaw -130 for his head)         standTwo { a: gran, b: nami, find = 1.4 }   30   side by side, listening, their hands find each other
//   Every move: .dur, .at(t) for any t >= 0 (it holds its end). ladleIn({ kind, grip, axis, up, len, fill, t }) = H's ladle as a thing of the base (also with knot: true = his cord on it).
// ===================================================================
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { add, sub, mul, unit, len, mv, Ry, lerp, clamp, dot } from "../../kit/skeleton.mjs";
import { camera, reach, solved, surf, within, cross } from "../base/figure.mjs";
import { standing, hang } from "../base/stand.mjs";
import { MOVES, blendReach, hanging, soft, steps } from "../base/moves.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { swinging } from "../base/swing.mjs";
import { rod } from "../base/things.mjs";
import { ladle, CUP } from "./fy-ladle.mjs";
import { cordOnHandle, knockMove } from "./fy-hands.mjs";
import { blinkNow } from "./fy-nami.mjs";
const TAU = Math.PI * 2, D = Math.PI / 180, sdOf = (S) => (S === "L" ? 1 : -1), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), val = (f, t, d) => (typeof f === "function" ? f(t) : f ?? d), KNEE = 0.24;
export { soft };
// keys through time: a smooth curve through [t, number | array] with no stop at the keys
export function kf(t, K) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (K[i + 1][0] < t) i++;
  const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, one = (g) => { const v = (j) => g(K[j][1]), sl = (j) => (v(j + 1) - v(j)) / (K[j + 1][0] - K[j][0]), tan = (j) => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v(i) + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * v(i + 1) + (u3 - u2) * h * tan(i + 1); };
  return Array.isArray(K[0][1]) ? K[0][1].map((_, q) => one((v) => v[q])) : one((v) => v);
}
const hump = (a, b, c, d, t) => soft(a, b, t) * (1 - soft(c, d, t));
// ---------- the frame of a move
export function aimCam(m, t0, h, o = {}) { const st = m.at(t0).people[o.who ?? 0], f = mv(solved(st).Rh, [0, 0, 1]), face = Math.atan2(f[0], f[2]) / D, c = { k: h.k, yaw: (h.yaw ?? 0) - face, tilt: o.tilt ?? 0.12 }, p = camera({ x: 0, y: 0, ...c }).px(solved(st).J.head); return camera({ x: h.x - p[0], y: h.y - p[1], ...c }); }
export const spot = (cam, p) => cam.px(p).slice(0, 2);
export const waterline = (st, what = "waist") => { const P = st.P.prop; return { ankles: P.ankle * 1.3, knees: P.knee, waist: P.hip + 0.12, chest: lerp(P.hip, P.shoulder, 0.72) }[what] + (st.pos?.[1] ?? 0); };
const frame = (o) => { const yaw = o.yaw ?? 0, at = [o.x ?? 0, o.y ?? 0, o.z ?? 0]; return { yaw, X: (v) => mv(Ry(yaw), v), C: (v) => add(at, mv(Ry(yaw), v)) }; };
const acting = (o, t, own, seed = 1, key = "face") => { const f = val(o[key], t, {}); return { blink: blinkNow(t, seed), look: [0, 0], ...own, ...f }; };
// a wrist bends 72 degrees at most: a hand that is turned further follows its forearm (the wrist stays where it is)
const easeWrist = (st, max = 72) => { const J = solved(st).J; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h?.aim) continue; const f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(h.aim), c = dot(f, a), g = Math.acos(clamp(c, -1, 1)) / D; if (g <= max) continue; const n = sub(a, mul(f, c)), q = len(n) > 0.02 ? unit(n) : unit(sub([0, 1, 0], mul(f, f[1]))); h.aim = add(mul(f, Math.cos(max * D)), mul(q, Math.sin(max * D))); } };
const finish = (o, t, ...L) => { for (const st of L) { easeWrist(st); st.t = t; st.wet = val(o.wet, t, 0); const w = val(o.wind, t, null); if (w) st.wind = w; if (o.rim) st.rim = val(o.rim, t); } return L; };
const mix2 = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { mix: [a, b, u] });
// expressions along the time: [[t, name], ...]; every change takes 0.3 s
const mood = (t, L, d = 0.3) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; return i ? mix2(L[i - 1][1], L[i][1], (t - L[i][0]) / d) : L[0][1]; };
const go = (st, S, A, B, u, o) => (u <= 0 ? reach(st, S, A.p, { ...A, touching: false }) : u >= 1 ? reach(st, S, B.p, B) : blendReach(st, S, A, B, u, o));
// on both knees, u 0 = tall, 1 = sits on the heels
function kneeling(P, u, wide = 1.35) { const K = kneelTall(P, 6, wide), x = P.hw * wide, y = lerp(K.root[1], KNEE + 0.3, u), z = -Math.sqrt(Math.max(0, P.thigh ** 2 - (y - KNEE) ** 2 - (x - P.hw) ** 2)), root = [0, y, z]; return { root, feet: K.feet, legPoles: Object.fromEntries(["L", "R"].map((S) => [S, sub([sdOf(S) * x, KNEE, 0], add(root, [sdOf(S) * P.hw, 0, 0]))])) }; }
const oneKnee = (P, near = "R", y0) => { const y = y0 ?? KNEE + P.thigh * 0.97, sd = sdOf(near), K = kneelTall(P, 6, 1.3), z = -Math.sqrt(Math.max(0, P.thigh ** 2 - (y - KNEE) ** 2)), o = near === "R" ? "L" : "R"; return { root: [0, y, z], feet: { [near]: K.feet[near], [o]: { ball: [-sd * P.hw * 1.7, 0, z + P.thigh * 0.95 + 0.47 * P.foot], planted: true, yaw: -sd * 12 } }, legPoles: { [near]: [sd * 0.05, KNEE - y, -z], [o]: [-sd * 0.35, 0.35, 1] } }; };

// ---------- H's ladle as a thing with a volume: axis = from the grip to the cup, up = where the cup opens
export function ladleIn(o) {
  const ax = unit(o.axis), u0 = o.up ?? [0, 1, 0], up = unit(sub(u0, mul(ax, dot(u0, ax)))), L = o.len ?? CUP.len, cup = add(add(o.grip, mul(ax, L + CUP.r)), mul(up, CUP.h * 0.35)), end = add(o.grip, mul(ax, -CUP.tail)), grips = [o.grip, ...(o.more ?? [])];
  const g = (cam) => { const d = cam.dir(ax), l = Math.hypot(d[0], d[1]), ang = Math.atan2(d[1], d[0]) / D, u = cam.dir(up), s = d[0] * u[1] - d[1] * u[0], p = cam.px(o.grip), tilt = clamp(Math.asin(clamp(cam.z(up) + 0.0, -1, 1)) / D, -80, 88); return ladle(o.kind ?? "good", { x: p[0], y: p[1], k: cam.k, ang, side: s <= 0 ? 1 : -1, tilt, len: L * Math.max(0.12, l), fill: o.fill ?? 0, t: o.t ?? 0, seed: 2 }); };
  return { id: o.id ?? "ladle", by: o.by, long: o.long, ends: [[end, cup]], at: { cup, end, up, ax, grip: o.grip }, z: (cam) => cam.z(o.mid ?? o.grip) + (o.lift ?? 0.02), inside: () => 0,
    sign: (p, cam) => { if (grips.some((q) => len(sub(p, q)) < 0.34)) return o.under ? -1 : 1; const A = cam.px(end), B = cam.px(cup), P = cam.px(p), dx = B[0] - A[0], dy = B[1] - A[1], u = clamp(((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy || 1)), r = u > 0.75 ? 0.36 : 0.16; return Math.hypot(P[0] - A[0] - dx * u, P[1] - A[1] - dy * u) / cam.k < r ? (P[2] >= lerp(A[2], B[2], u) ? 1 : -1) : 0; },
    svg: (cam) => { const q = g(cam); let kn = ""; if (o.knot) { const d = cam.dir(ax), p = cam.px(add(o.grip, mul(ax, o.knotAt ?? 0.34))); const c = cordOnHandle({ x: p[0], y: p[1], k: cam.k, ang: Math.atan2(d[1], d[0]) / D, t: o.t ?? 0, seed: 4 }); return c.under + q.back + q.front + c.over; } return q.back + q.front + kn; }, screen: g };
}
// low = the same person in the jacket for kneeling and sitting (knees are seen)
const LOWS = new Set(["kneelLadle", "searchCord", "knockRail", "cheek", "swim", "overRail", "smash", "throwIt", "feelCrack", "plank"]);
const M = (id, fast, fn) => (o0) => { const o = LOWS.has(id) ? { ...o0, a: o0.a.low ?? o0.a } : o0, m = fn(o); return swinging({ id, fast, ...m }, o); };

// ================================================================== NAMI
const pressLadle = (st, X, o) => {   // both hands press the ladle to the chest: right hand low on the handle, left hand over it
  const P = st.P.prop, g = surf(st, P.shoulder - 0.62, 2, 0.13), s = solved(st), B = (v) => mv(s.Ru, v), ax = unit(B([0.62, 0.72, 0.3])), G = add(g.p, B([0.0, 0.0, 0])), low = add(G, mul(ax, -0.2)), hi = add(add(G, mul(ax, 0.16)), B([0, 0, 0.1]));
  return { ax, G, ladle: ladleIn({ kind: o.kind ?? "good", grip: G, more: [low, hi], axis: ax, up: B([-0.35, 0.45, 0.75]), len: 0.62, fill: 0, t: st.t, lift: 0.1 }), R: { p: add(low, B([0, 0, 0.03])), aim: B([0.86, 0.42, 0.12]), palm: B([0.1, 0, -1]), pose: "grip", pole: [0.75, -0.8, -0.1] }, L: { p: hi, aim: B([-0.95, 0.02, 0.1]), palm: B([-0.05, 0, -1]), pose: "grip", pole: [0.8, -0.75, 0.1] } };
};
const kneelLadle = M("kneelLadle", false, (o) => ({ dur: 6, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, u = clamp(val(o.pull, t, 0)), br = Math.sin(t * 2.0), sh = 0.006 * Math.sin(t * 23) * u, K = kneeling(P, 0.86 + 0.14 * u);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, root: add(K.root, [sh, -0.02 * u, 0]), pitch: 2 + 8 * u, bend: 2 + 15 * u, head: { nod: (o.up ?? -12) + 6 * u, tilt: 2 * Math.sin(t * 0.7) + 3 * u, yaw: val(o.turn, t, 0) }, breath: br, breathAmp: 0.02 + 0.012 * u }, face: acting(o, t, { expr: mix2("afraid", "waiting", 0.35), look: [0.1 * Math.sin(t * 0.8), -0.25] }, 1) });
  const q = pressLadle(st, X, o); reach(st, "R", q.R.p, q.R); reach(st, "L", q.L.p, q.L); finish(o, t, st); return { people: [st], solids: [q.ladle], at: { cup: q.ladle.at.cup, grip: q.G } };
} }));
const searchCord = M("searchCord", false, (o) => ({ dur: 4, at(t) {
  const { yaw, C } = frame(o), P = o.a.prop, t1 = o.t1 ?? 1.0, u = soft(t1, t1 + 1.0, t), see = soft(t1 - 0.12, t1 + 0.4, t), K = kneeling(P, 0.9), scan = kf(t, [[0, 10], [0.35, 18], [0.7, 30], [t1, 34]]) * (1 - see);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, pitch: 2, bend: 3 + 4 * u, head: { nod: 2 + 13 * see, yaw: scan - 9 * see, tilt: -4 * see }, breath: Math.sin(t * 2), breathAmp: 0.02 }, face: acting(o, t, { expr: mix2("search", "hope", see), look: [lerp(0.7, -0.25, see), lerp(0.15, 0.7, see)] }, 1) });
  const s = solved(st), B = (v) => mv(s.Ru, v), rest = (S) => { const J = s.J, p = add(L3(J["hip" + S], J["knee" + S], 0.72), B([sdOf(S) * 0.04, 0.27, 0.12])); return { p, aim: B([-sdOf(S) * 0.35, -0.25, 1]), palm: B([0, -1, -0.2]), pose: "relax", pole: [0.9, -0.3, -0.5] }; }, up = { p: add(J2(s, "chest"), B([-0.12, -0.1, 0.82])), aim: B([0.35, 0.92, 0.12]), palm: B([0.45, 0, -1]), pose: "relax", to: undefined, pole: [0.75, -0.9, 0] };
  go(st, "R", rest("R"), up, u, { arc: 0.05, via: B([-0.12, 0, 0.12]) }); const w = solved(st).J.wristR, l0 = rest("L"), hold = { p: add(w, B([0.12, -0.1, 0.08])), aim: B([-0.9, 0.3, 0.1]), palm: B([-0.2, 0, -1]), pose: "hold", pole: [0.8, -0.8, 0] }; go(st, "L", l0, hold, soft(t1 + 0.35, t1 + 1.3, t), { arc: 0.04, via: B([0.1, 0, 0.15]) });
  finish(o, t, st); return { people: [st], solids: [], at: { cord: w } };
} }));
const J2 = (s, n) => s.J[n];
const knockRail = M("knockRail", true, (o) => { const N = o.knocks ?? FP.KNOCKS[6], end = N[N.length - 1]; return { dur: Math.max(3.4, end + 1.2), at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, y = o.railY ?? 1.05, zr = o.railZ ?? 0.72, m = knockMove(t, N), u = soft(N[0] - 1.05, N[0] - 0.35, t), wait = soft(end + 0.15, end + 0.65, t), K = kneeling(P, 0.12), jolt = m.hit;
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, pitch: 7 + 3 * u - 3 * wait, bend: 6 + 6 * u + 1.6 * jolt - 5 * wait, twist: 7 * u * (0.5 + 0.5 * m.lift), head: { nod: 7 * u * (1 - wait) - 5 * wait, yaw: val(o.turn, t, -6 * u + 14 * wait), tilt: 5 * wait }, breath: Math.sin(t * 2.2), breathAmp: 0.02 * (1 - 0.8 * wait) }, face: acting(o, t, { expr: mood(t, [[0, "search"], [N[0] - 0.9, "brave"], [end + 0.2, "hope"]]), look: [lerp(0.1, 0.55, wait), lerp(0.6 * u, -0.15, wait)] }, 1) });
  const rl = C([0.74, y, zr - 0.06]), kp = C([0.14, y, zr + 0.06]), aimR = X([0.12, -0.3 + 0.55 * m.lift, 1]), hit = { p: add(kp, add([0, 0.13 + 0.5 * m.lift * u, 0], X([0, 0, -0.16 - 0.1 * m.lift]))), aim: aimR, palm: X([0.25, -1, 0.1]), pose: "fist", pole: [0.75, -0.35, -0.6] }, hold = { p: add(rl, [0, 0.07, 0]), aim: X([-0.25, -0.2, 1]), palm: [0, -1, 0], pose: "hold", pole: [0.8, -0.4, -0.5] };
  const h0 = hanging(st, "R", { fwd: 0.3, bend: 0.6, out: 0.06 }), h1 = hanging(st, "L", { fwd: 0.3, bend: 0.6, out: 0.06 }); go(st, "R", { ...h0, pole: hit.pole }, hit, u, { arc: 0.1, via: X([-0.1, 0, 0]) }); go(st, "L", { ...h1, pole: hold.pole }, hold, soft(0, 0.5, t + (o.ready ?? 0.2)), { arc: 0.08, via: X([0.14, 0, 0.1]) });
  finish(o, t, st); return { people: [st], solids: [], at: { knock: kp, rail: rl }, hit: m.hit };
} }; });
// two hands on one handle: R near the end, L further to the cup
const twoOn = (st, G, ax, X, o = {}) => { const gap = o.gap ?? 0.34, n = unit(o.n ?? [0, -0.25, 1]), one = (S, v) => within(st, S, { p: add(G, mul(ax, v)), aim: (() => { const d = unit(sub(add(G, mul(ax, v)), solved(st).J["shoulder" + S])), q = add(sub(d, mul(ax, dot(d, ax))), X([-sdOf(S) * 0.35, 0, 0])); return unit(q); })(), palm: X(mul(n, -1).map((q, i) => q + (o.palm?.[i] ?? 0))), pose: "grip", pole: o.pole ?? [0.8, -0.7, -0.2] }, 0.985), r = one("R", 0), l = one("L", gap); return { r, l }; };
const bail = M("bail", true, (o) => { const T = o.T ?? 1.5; return { dur: T * 2, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, sg = o.to ?? 1, v = (t / T) % 1, y0 = P.shoulder;
  // the way of the grip: down in front, up, out to the side, back
  const loop = (K) => kf(v, [[-0.2, K[3]], [0, K[0]], [0.18, K[1]], [0.45, K[2]], [0.64, K[3]], [0.86, K[4] ?? L3(K[3], K[0], 0.5)], [1, K[0]], [1.18, K[1]]]);
  const g = loop([[0.0, y0 - 1.15, 0.74], [0.0, y0 - 1.38, 0.82], [0.02 * sg, y0 - 0.62, 0.72], [0.34 * sg, y0 - 0.34, 0.7], [0.12 * sg, y0 - 0.72, 0.72]]), ax = unit(loop([[0.16, -0.8, 0.58], [0.1, -0.62, 0.78], [0.35 * sg, 0.05, 0.94], [0.93 * sg, 0.28, 0.26], [0.5 * sg, -0.4, 0.75]])), up = unit(loop([[0, 0.6, 0.8], [0, 0.9, 0.5], [0, 1, 0], [0.65 * sg, 0.1, 0.75], [0.2 * sg, 0.6, 0.6]]));
  const dn = hump(-0.25, 0.1, 0.18, 0.5, v) + soft(0.75, 1.1, v), fl = v < 0.14 ? 0 : v < 0.24 ? (v - 0.14) / 0.1 : v < 0.52 ? 1 : clamp(1 - (v - 0.52) / 0.12), tw = hump(0.42, 0.64, 0.64, 0.95, v), d = clamp(dn);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.7, pose: { root: [0.05 * sg * tw, P.hip - 0.06 - 0.14 * d, -0.1 * d], pitch: 13 * d, bend: 8 + 13 * d - 5 * tw, twist: 14 * sg * tw, side: -3 * sg * tw, head: { nod: -5 * d - 4 * tw, yaw: 12 * sg * tw, tilt: 0 }, legPole: [0.2, -0.2, 1], breath: Math.sin(t * 3), breathAmp: 0.025 }, face: acting(o, t, { expr: "strength", look: [0.4 * sg * tw, 0.5 * d] }, 1) });
  const G = C(g), A = X(ax), q = twoOn(st, G, A, X, { gap: 0.32 }); reach(st, "R", q.r.p, q.r); reach(st, "L", q.l.p, q.l); const La = ladleIn({ kind: o.kind ?? "good", grip: G, more: [q.l.p], axis: A, up: X(up), len: 0.72, fill: fl, t }); finish(o, t, st);
  return { people: [st], solids: [La], fill: fl, pour: v > 0.5 && v < 0.78 ? (v - 0.5) / 0.28 : 0, at: { cup: La.at.cup, lip: add(La.at.cup, mul(A, 0.2)), grip: G } };
} }; });
const holdUp = M("holdUp", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, e = o.up ?? 0.9, tn = o.turn ?? 2.2, u = soft(0, e, t), h = soft(tn, tn + 0.35, t), y0 = P.shoulder, trem = 0.006 * Math.sin(t * 27) * u;
  const G = C(kf(t, [[0, [0.02, y0 - 1.1, 0.72]], [e * 0.55, [0.2, y0 - 0.2, 0.92]], [e, [0.56, y0 + 0.44 + trem, 0.56]], [9, [0.56, y0 + 0.44 + trem, 0.56]]])), A = X(unit(kf(t, [[0, [0.15, -0.7, 0.7]], [e * 0.55, [0.35, 0.1, 0.9]], [e, [0.08, 0.97, 0.2]]]))), up = X(unit(kf(t, [[0, [0, 0.8, 0.6]], [e, [-0.3, 0.92, 0.35]]])));
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.6, pose: { root: [0, P.hip - 0.03 - 0.1 * (1 - u), -0.05 * (1 - u)], pitch: 9 * (1 - u) - 2 * u, bend: 14 * (1 - u) - 5 * u, twist: 4 * u + 6 * h, head: { nod: lerp(16, -20, u) + 16 * h, yaw: 10 * u - 52 * h, tilt: 3 * u }, breath: Math.sin(t * 2.4) * (1 - 0.8 * h), breathAmp: 0.022 }, face: acting(o, t, { expr: mood(t, [[0, "strength"], [e * 0.8, "hope"], [tn, "stops"]], 0.22), look: [0.35 * u * (1 - h) - 0.7 * h, -0.5 * u * (1 - h)] }, 1) });
  const n = [0.2, -0.45 * u, 1], q = twoOn(st, G, A, X, { gap: 0.3, n, pole: [0.9, -0.5, 0.1] }); reach(st, "R", q.r.p, q.r); reach(st, "L", q.l.p, q.l); const La = ladleIn({ kind: "good", grip: G, more: [q.l.p], axis: A, up, len: 0.66, fill: o.fill ?? 1, t }); finish(o, t, st);
  return { people: [st], solids: [La], fill: 1, at: { cup: La.at.cup, grip: G } };
} }));
const waistDeep = M("waistDeep", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, c = o.cover ?? 99, u = soft(c, c + 0.42, t), sw = Math.sin(t * 1.5), sh = u * 0.01 * Math.sin(t * 31);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.5, pose: { root: [0.03 * sw + sh, P.hip - 0.03 - 0.2 * u, 0], side: 1.2 * sw, pitch: 9 * u, bend: 2 + 20 * u, head: { nod: 3 + 20 * u, yaw: val(o.turn, t, 6 * Math.sin(t * 0.7)) * (1 - u), tilt: 1.5 * sw }, legPole: [0.2, -0.2, 1], breath: Math.sin(t * 2.3), breathAmp: 0.026 }, face: acting(o, t, { expr: mood(t, [[0, "waiting"], [c, "drenched"]], 0.15), look: [0.25 * Math.sin(t * 0.9), 0.35 * (1 - u)], ...(u > 0.6 ? { blink: 1 } : {}) }, 1) }), s = solved(st);
  for (const S of ["L", "R"]) { const sd = sdOf(S), w = 0.03 * Math.sin(t * 1.5 + (S === "L" ? 0 : 1.4)), off = { p: add(s.J["shoulder" + S], X([sd * 0.52, -0.86 + w, 0.42])), aim: X([sd * 0.5, 0.02, 0.86]), palm: [0, -1, 0], pose: "relax", pole: [0.7, -0.4, -0.7] }, hd = add(s.J.head, mv(s.Rh, [sd * 0.2, 0.48, 0.2])), cov = o.cross ? within(st, S, { p: add(s.J.head, mv(s.Rh, [-sd * (0.1 + 0.02 * Math.sin(t * 23)), 0.6 + (sd > 0 ? 0.06 : 0), 0.12 + (sd > 0 ? 0.1 : 0)])), aim: mv(s.Rh, [-sd * 0.96, -0.12, 0.1]), palm: mv(s.Rh, [0, -1, -0.15]), pose: "cover", pole: [0.95, 0.5, 0.6] }) : within(st, S, { p: hd, aim: mv(s.Rh, [-sd * 0.62, 0.35, -0.55]), palm: mv(s.Rh, [-sd * 0.2, -0.95, -0.2]), pose: "cover", pole: [0.95, 0.2, 0.5] }); go(st, S, off, cov, u, { arc: 0, via: X([sd * 0.22, 0, 0.2]) }); }
  finish(o, t, st); return { people: [st], solids: [], at: { waist: C([0, waterline(st, "waist"), 0]) } };
} }));
const row = M("row", true, (o) => { const T = o.T ?? 1.1; return { dur: T * 3, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, ph = t / T + 0.5 * (o.faster ?? 0) * t * t / T, a = TAU * ph, z = Math.sin(a), q = Math.cos(a), y0 = P.shoulder, pivot = C([0.75, 0.62, 1.05]);   // z +1 = pushed out, -1 = pulled in
  const g = [0.12 + 0.05 * q, y0 - 0.55 + 0.1 * q, 0.86 + 0.2 * z], G = C(g), A = unit(sub(pivot, G)), hd = -0.16 * A[1];
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { root: [0.02 * q, P.hip - 0.1 - 0.05 * z * z, 0.02 + 0.17 * z], feet: { L: { ball: [P.hw * 1.5, 0, 0.5], planted: true, yaw: 10 }, R: { ball: [-P.hw * 1.8, 0, -0.18], planted: true, yaw: -22 } }, pitch: 4 + 11 * z, bend: 6 + 9 * z, twist: 9 + 6 * z, side: 2 * q, head: { nod: -6 - 8 * z, yaw: -8 - 4 * z, tilt: 2 * q }, legPole: [0.2, -0.1, 1], breath: Math.sin(a), breathAmp: 0.03 }, face: acting(o, t, { expr: mix2("strength", { name: "strength", mt: 0.7, mo: 0.07, open: 0.7 }, 0.5 + 0.5 * z), look: [0, -0.1] }, 1) }); void hd;
  const hr = within(st, "R", { p: G, aim: X([0.75, 0.25, 0.6]), palm: X([0.35, -0.75, 0.5]), pose: "grip", pole: [0.85, -0.6, -0.3] }), hl = within(st, "L", { p: add(G, mul(A, 0.4)), aim: X([-0.75, 0.2, 0.6]), palm: X([-0.35, -0.75, 0.5]), pose: "grip", pole: [0.85, -0.6, -0.2] }); reach(st, "R", hr.p, hr); reach(st, "L", hl.p, hl);
  const oar = { ...rod({ id: "oar", grip: G, axis: A, colours: { get f() { return FY.M.wood; }, get d() { return FY.M.woodD; }, get l() { return FY.M.woodL; } }, prof: [[-0.42, 0.05], [-0.36, 0.062], [0, 0.05], [1.3, 0.056], [1.7, 0.075], [2.0, 0.13], [2.9, 0.15], [3.0, 0.1]] }), long: true }, sg = oar.sign, near = [G, hl.p]; oar.sign = (p, cam) => (near.some((e) => len(sub(p, e)) < 0.34) ? 1 : sg(p, cam)); finish(o, t, st);
  return { people: [st], solids: o.oar === false ? [] : [oar], ph, at: { grip: G, pivot, blade: add(G, mul(A, 2.7)), axis: A } };
} }; });
const runSurf = M("runSurf", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, e = o.stop ?? 1.35, u = clamp(t / e), S0 = steps(P, -(o.from ?? 2.7), 0, 5, u), h = soft(e - 0.35, e + 0.35, t), late = soft(e + 0.6, e + 2.4, t), br = Math.sin(t * 3.2), run = Math.sin(Math.PI * u) ** 0.5 * (u < 1 ? 1 : 0), dip = 0.05 * Math.abs(Math.sin(u * Math.PI * 5)) * run;
  const feet = { L: steps(P, -(o.from ?? 2.7), 0.42, 5, u).feet.L, R: steps(P, -(o.from ?? 2.7), -0.4, 5, u).feet.R };   // the last step is a lunge: the left foot stands in front
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { root: [0, P.hip - 0.05 - dip - 0.12 * h, S0.z + 0.12 * h + 0.03 * late], feet, pitch: 10 * run + 11 * h, bend: 6 * run + 9 * h + 2 * late, twist: 24 * h, head: { nod: -6 * run - 14 * h, yaw: -20 * h, tilt: 0 }, legPole: [0.12, -0.2, 1], breath: br, breathAmp: 0.03 }, face: acting(o, t, { expr: mood(t, [[0, "joy"], [e + 0.2, "hope"], [e + 1.6, "itsYou"]]), look: [0.3 * h, 0.05] }, 1) }), s = solved(st), sh = s.J.shoulderR;
  const sw = (S) => sdOf(S) * Math.cos(u * Math.PI * 5) * run, h0 = hanging(st, "R", { fwd: 0.12 + 0.5 * sw("R"), bend: 0.6 * run, out: 0.05 }), out = within(st, "R", { p: add(sh, X([0.04, 0.02 - 0.1 * (1 - h) + 0.012 * br, 3])), aim: X([0.02, 0.06, 1]), palm: X([0.55, 0.8, 0]), pose: "relax", to: "palm", u: 0.6, pole: [0.6, -0.9, 0] }, 0.99); go(st, "R", { ...h0, pole: [0.5, -0.4, -0.9] }, out, h, { arc: 0.05 });
  hang(st, "L", { fwd: 0.12 + 0.5 * sw("L") - 0.35 * h, bend: 0.6 * run + 0.3 * h, out: 0.05 + 0.18 * h }); finish(o, t, st); const w = solved(st).J.wristR;
  return { people: [st], solids: [], at: { tip: add(w, mul(st.hands.R.aim, o.a.handLen)), wrist: w } };
} }));
const find = M("find", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, d = hump(0.15, 0.95, 1.25, 2.2, t), up = soft(1.25, 2.35, t), turn = soft(1.7, 2.7, t), y0 = P.shoulder, floor = [-0.2, 0.12, 0.86], face = [0.0, y0 + 0.72, 0.86];
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.5, pose: { root: [0, P.hip - 0.02 - 0.66 * d, -0.26 * d], pitch: 26 * d, bend: 26 * d + 2, head: { nod: 2 + 8 * d - 3 * turn, tilt: 3 * turn }, legPole: [0.35, 0.1, 1], breath: Math.sin(t * 1.9), breathAmp: 0.02 }, face: acting(o, t, { expr: mood(t, [[0, "waiting"], [1.5, "dawn"]]), look: [0, 0.6 * d] }, 1) });
  // the ladle: lies on the sand, comes up, its ring stands upright before her face
  const cupAt = kf(t, [[1.2, [0.15, 0.2, 1.0]], [1.75, [0.05, y0 - 0.5, 1.0]], [2.45, face], [9, face]]), A = unit(kf(t, [[1.2, [0.93, 0.05, 0.3]], [2.45, [0.42, 0.9, 0.05]]])), U = unit(kf(t, [[1.2, [0, 1, 0]], [2.45, [0, 0, -1]]])), G = C(sub(cupAt, mul(A, 0.62 + CUP.r))), ax = X(A);
  const La = ladleIn({ kind: "goodBroken", grip: G, axis: ax, up: X(U), len: 0.62, t, knot: o.knot !== false, knotAt: 0.3, more: [] }), h0 = hanging(st, "R"), g = within(st, "R", { p: G, aim: X(unit(L3([0.1, -0.75, 0.65], [0.85, 0.2, 0.45], up))), palm: X(unit(L3([0, -0.5, -0.8], [0.15, 0, 1], up))), pose: "grip", pole: [0.85, -0.6, -0.2] }); void floor;
  go(st, "R", { ...h0, pole: [0.6, -0.3, -0.8] }, g, soft(0.25, 1.15, t), { arc: 0, via: X([-0.12, 0, 0.12]) });
  const cc = C(cupAt), l1 = within(st, "L", { p: add(cc, X([0.33, -0.2, 0.02])), aim: X([-0.05, 0.85, 0.35]), palm: X([-1, 0, 0]), pose: "hold", pole: [0.9, -0.6, 0] }); go(st, "L", hanging(st, "L"), l1, soft(1.75, 2.6, t), { arc: 0.1, via: X([0.2, 0, 0.1]) }); finish(o, t, st);
  return { people: [st], solids: [La], at: { cup: cc, grip: G } };
} }));
const fromBehind = M("fromBehind", false, (o) => ({ dur: 6, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, w = Math.sin(t * 0.8), wind = val(o.wind, t, [0.05 + 0.03 * Math.sin(t * 1.3) + 0.015 * Math.sin(t * 2.9), 0]);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.5, pose: { root: [0.02 * w, P.hip - 0.015, 0], side: 0.8 * w, bend: 3, head: { nod: 1, tilt: 1.2 * w, yaw: val(o.turn, t, 0) }, breath: Math.sin(t * 1.7), breathAmp: 0.018 }, face: acting(o, t, { expr: "stops" }, 1) }); hang(st, "L", { out: 0.04, fwd: 0.04 });
  const s = solved(st), sw = 0.05 * Math.sin(t * 1.1), G = add(s.J.shoulderR, X([-0.34, -(P.ua + P.fa) * 0.99 - 0.12, 0.12])), A = X(unit([-0.86, -0.42 + sw, 0.12])), h = within(st, "R", { p: G, aim: X([-0.15, -0.95, 0.25]), palm: X([0.75, -0.1, -0.55]), pose: "grip", pole: [0.6, -0.2, -0.8] }); reach(st, "R", h.p, h);
  const La = ladleIn({ kind: "goodBroken", grip: h.p, axis: A, up: X(o.up ?? [-0.35, 0.75, -0.55]), len: 0.62, t, knot: o.knot !== false, knotAt: 0.36 }); finish({ ...o, wind }, t, st); if (st.swing?.skirt) st.swing.skirt.o = add(st.swing.skirt.o, X([wind[0], 0, 0])); return { people: [st], solids: [La], at: { cup: La.at.cup, grip: h.p } };
} }));

// ================================================================== GRANDPA
const swim = M("swim", true, (o) => { const T = o.T ?? 1.3; return { dur: T * 3, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, a = TAU * t / T, roll = Math.sin(a), y = -0.62 + 0.05 * Math.sin(2 * a), breathe = Math.max(0, Math.sin(a * 0.5)) ** 2;
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { root: [0, y - 0.3, -1.1], pitch: 48, bend: 8, twist: 0, side: 7 * roll, feet: { L: { ball: [P.hw, y - 0.75 + 0.12 * Math.sin(a * 2), -2.7], planted: false, pitch: 60 }, R: { ball: [-P.hw, y - 0.75 - 0.12 * Math.sin(a * 2), -2.7], planted: false, pitch: 60 } }, legPole: [0.1, -1, 0.3], head: { nod: -36 + 5 * roll * roll, yaw: 9 * roll, tilt: -4 * roll }, breath: Math.sin(a), breathAmp: 0.03 }, face: acting(o, t, { expr: mix2("strain", "shout", breathe), look: [0, -0.2] }, 5) }), s = solved(st), l = P.ua + P.fa;
  for (const S of ["L", "R"]) { const sd = sdOf(S), b = a + (S === "L" ? 0 : Math.PI), c = Math.cos(b), z = Math.sin(b), over = clamp(z * 1.5 + 0.3); const p = add(s.J["shoulder" + S], X([sd * (0.34 + 0.24 * over), l * (z > 0 ? 0.62 : 0.72) * z + 0.06, l * (0.42 + 0.5 * c)])), h = within(st, S, { p, aim: X([-sd * 0.12, -0.35 * c - 0.3, 0.9]), palm: X([0, -0.9, -0.4]), pose: "relax", pole: [1, 0.55, -0.1] }, 0.97); reach(st, S, h.p, h); }
  finish({ wet: 1, ...o }, t, st); return { people: [st], solids: [], at: { water: C([0, 0, 0]) } };
} }; });
const overRail = M("overRail", true, (o) => { const L = o.land ?? 1.3; return { dur: L + 1.1, land: L, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, y = o.railY ?? 1.0, K = oneKnee(P, "R"), z1 = 1.25 - K.root[2] - 0.87, r1 = add(K.root, [0, 0, z1 + 0.4]), s0 = L / 1.3, rec = Math.exp(-Math.max(0, t - L) * 5) * soft(L - 0.05, L + 0.06, t);
  const root = kf(t, [[0, [0, y - 1.0, -0.62]], [0.32 * s0, [0, y - 0.92, -0.6]], [0.72 * s0, [0, y + 0.42, -0.42]], [1.02 * s0, [0, y + 0.62, 0.35]], [L, add(r1, [0, -0.12, 0])], [L + 0.45, r1], [L + 3, r1]]), pitch = kf(t, [[0, 6], [0.72 * s0, 40], [1.0 * s0, 46], [L, 22], [L + 0.45, 8]]), bend = kf(t, [[0, 6], [0.72 * s0, 24], [1.0 * s0, 26], [L, 26], [L + 0.45, 8]]);
  const fr = K.feet.R.ball, fl = K.feet.L.ball, F = { R: { ball: kf(t, [[0, [-0.3, y - 2.7, -0.9]], [0.5 * s0, [-0.3, y - 2.0, -1.1]], [0.85 * s0, [-0.5, y + 0.1, -1.15]], [1.05 * s0, [-0.44, y - 0.15, 0.2]], [L, add(fr, [0, 0, z1 + 0.4])]]), pitch: kf(t, [[0, 40], [0.85 * s0, 70], [L, 62]]), planted: t >= L, yaw: 0 }, L: { ball: kf(t, [[0, [0.3, y - 2.7, -0.9]], [0.42 * s0, [0.32, y - 1.6, -1.0]], [0.72 * s0, [0.62, y + 0.42, -0.6]], [0.95 * s0, [0.58, y + 0.18, 0.75]], [L - 0.04, add(fl, [0, 0, z1 + 0.4])]]), pitch: kf(t, [[0, 40], [0.6 * s0, 40], [L - 0.1, 0]]), planted: t >= L - 0.04, yaw: 12 } };
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { root: add(root, [0, -0.05 * rec, 0]), pitch, bend: bend + 6 * rec, twist: 0, feet: F, legPoles: { R: [-0.12, -0.6, 1], L: [0.5, 0.35, 1] }, head: { nod: kf(t, [[0, -16], [0.7 * s0, -26], [L, -10], [L + 0.5, -10]]) + 10 * rec, yaw: 0, tilt: 0 }, breath: Math.sin(t * 4), breathAmp: 0.03 }, face: acting(o, t, { expr: mood(t, [[0, "strain"], [L + 0.25, "urgent"]]), look: [0, 0] }, 5) });
  for (const S of ["L", "R"]) { const sd = sdOf(S), g = C([sd * 1.3, y, 0]), hold = within(st, S, { p: add(g, [0, 0.08, 0]), aim: X([-sd * 0.2, -0.25, 1]), palm: [0, -1, 0], pose: "hold", pole: [0.9, 0.25, -0.5] }, 0.98), J = solved(st).J, off = S === "L" ? { p: add(J.kneeL, X([0.05, 0.26, 0.05])), aim: X([-0.2, -0.3, 1]), palm: [0, -1, 0], pose: "relax", pole: [0.8, 0, -0.6] } : { p: C([-0.66, 0.1, z1 + 0.78]), aim: X([-0.3, -0.25, 0.9]), palm: [0, -1, 0], pose: "palm", pole: [0.9, 0.2, -0.4] }, w = within(st, S, off, 0.98); go(st, S, hold, w, soft(0.94 * s0, L + (S === "L" ? 0.3 : 0.16), t), { arc: 0.2, via: X([sd * (S === "L" ? 0.5 : 0.28), 0.1, 0.1]) }); }
  finish({ wet: 1, ...o }, t, st); return { people: [st], solids: [], at: { knee: C([-P.hw * 1.3, 0, z1 + 0.4]), rail: C([0, y, 0]) }, land: L };
} }; });
const OLDLEN = 0.66;
const smash = M("smash", true, (o) => { const H = o.hit ?? 1.15; return { dur: H + 1.0, hit: H, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, K = oneKnee(P, "R"), by = o.benchY ?? 1.3, bz = o.benchZ ?? 1.62, y0 = K.root[1] + P.shoulder - P.hip, bench = [0.06, by, bz], u0 = 0.36 * H, u1 = 0.68 * H;
  const cup = kf(t, [[0, [-0.35, 0.5, 1.4]], [u0 * 0.8, [-0.25, 1.15, 1.6]], [u1, [-0.92, y0 + 0.86, 0.34]], [(u1 + H) / 2, [-0.34, y0 + 1.25, 1.2]], [H, bench], [H + 0.08, add(bench, [0, 0.06, 0])], [H + 0.5, [0.1, by + 0.3, bz - 0.05]]]), A = unit(kf(t, [[0, [-0.2, -0.45, 0.8]], [u0 * 0.8, [-0.1, 0.05, 0.95]], [u1, [-0.34, 0.9, -0.26]], [(u1 + H) / 2, [-0.06, 0.82, 0.56]], [H, [0.05, -0.18, 0.98]], [H + 0.5, [0.18, 0.35, 0.9]]])), G = sub(cup, mul(A, OLDLEN + CUP.r));
  const sw = soft(u0, u1, t) * (1 - soft(u1, H, t)), blow = soft(u1 + 0.05, H, t) * (1 - 0.55 * soft(H + 0.1, H + 0.6, t)), dn = 1 - soft(0, u0 + 0.1, t), jolt = Math.exp(-Math.max(0, t - H) * 9) * (t >= H ? 1 : 0);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, root: add(K.root, [0, 0.03 * sw - 0.06 * blow, 0]), pitch: 14 * dn - 6 * sw + 12 * blow, bend: 22 * dn - 8 * sw + 18 * blow + 3 * jolt, twist: 6 * dn - 16 * sw + 6 * blow, head: { nod: 14 * dn - 8 * sw + 3 * blow, yaw: 14 * sw - 5 * blow, tilt: 0 }, breath: Math.sin(t * 3), breathAmp: 0.025 }, face: acting(o, t, { expr: mood(t, [[0, "urgent"], [u0, "strain"], [H + 0.15, "urgent"]], 0.2), look: [0.1, 0.4 * (1 - sw)], ...(Math.abs(t - H) < 0.09 ? { blink: 1 } : {}) }, 5) });
  const g = C(G), ax = X(A), q = twoOn(st, g, ax, X, { gap: 0.3, n: unit([0, 0.35 + 0.4 * sw, -0.6]).map((v) => -v), pole: [0.95, -0.35 + 0.5 * sw, 0] }); reach(st, "R", q.r.p, q.r); reach(st, "L", q.l.p, q.l);
  const broken = t >= H, La = ladleIn({ id: "old", kind: broken ? "oldBroken" : "old", grip: g, more: [q.l.p], axis: ax, up: X(unit(kf(t, [[0, [0, 0.8, 0.5]], [u1, [0, 0.1, 1]], [H, [0, 0.98, 0.15]], [H + 0.5, [0, 0.8, -0.5]]]))), len: OLDLEN, t }); finish({ wet: 1, ...o }, t, st); return { people: [st], solids: [La], broken, hit: H, at: { cup: C(cup), bench: C(bench), grip: g } };
} }; });
const throwIt = M("throwIt", true, (o) => { const R = o.rel ?? 0.62; return { dur: R + 1.1, rel: R, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, K = oneKnee(P, "R"), y0 = K.root[1] + P.shoulder - P.hip, b = soft(0, R * 0.5, t), f = soft(R * 0.5, R + 0.1, t), e = soft(R + 0.25, R + 0.9, t);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, root: add(K.root, [0.05 * f, 0.02, 0]), pitch: 4 + 6 * f, bend: 8 - 4 * b + 12 * f - 8 * e, twist: -26 * b + 58 * f - 14 * e, side: -4 * f, head: { nod: -2, yaw: 22 * b - 14 * f, tilt: 0 }, breath: Math.sin(t * 3), breathAmp: 0.025 }, face: acting(o, t, { expr: mood(t, [[0, "strain"], [R, "shout"], [R + 0.7, "urgent"]], 0.2), look: [0.6, 0.1] }, 5) });
  const p = kf(t, [[0, [-0.25, y0 - 0.55, 0.85]], [R * 0.5, [-0.95, y0 - 0.2, 0.35]], [R, [0.35, y0 - 0.1, 1.15]], [R + 0.22, [0.8, y0 - 0.2, 0.85]], [R + 0.9, [0.45, y0 - 0.75, 0.8]]]), A = unit(kf(t, [[0, [0.25, 0.4, 0.88]], [R * 0.5, [-0.7, 0.55, 0.1]], [R, [0.75, 0.35, 0.55]], [R + 0.22, [0.95, 0.1, 0.25]]])), h = within(st, "R", { p: C(p), aim: X(unit(kf(t, [[0, [0.5, 0.3, 0.8]], [R * 0.5, [-0.35, 0.75, 0.4]], [R, [0.5, 0.45, 0.75]], [R + 0.3, [0.8, -0.05, 0.6]]]))), palm: X([0.5, -0.45, -0.1]), pose: "grip", to: "palm", u: soft(R - 0.02, R + 0.1, t), pole: [0.9, -0.35, -0.3] }, 0.98); reach(st, "R", h.p, h);
  { const J = solved(st).J, r = within(st, "L", { p: add(J.kneeL, X([0.02, 0.27, 0.02])), aim: X([-0.3, -0.3, 1]), palm: [0, -1, 0], pose: "relax", pole: [0.9, 0, -0.5] }, 0.98); reach(st, "L", r.p, r); }
  const La = ladleIn({ id: "old", kind: "oldBroken", grip: h.p, axis: X(A), up: X([0, 0.6, -0.8]), len: OLDLEN, t, by: `${o.a.id}.R` }), gone = t >= R; finish({ wet: 1, ...o }, t, st); return { people: [st], solids: gone ? [] : [La], gone, at: { cup: La.at.cup, grip: h.p, fly: X(unit([0.85, 0.45, 0.3])) } };
} }; });
const feelCrack = M("feelCrack", true, (o) => ({ dur: 3, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, K = kneeling(P, 0.35, 1.6), j = o.jet ?? 1.0, u = soft(j, j + 0.18, t), back = soft(j + 0.05, j + 0.5, t);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, pitch: 34 - 10 * back, bend: 34 - 12 * back, head: { nod: 2 - 6 * back, yaw: 5 * Math.sin(t * 2.1) * (1 - back) }, breath: Math.sin(t * 3), breathAmp: 0.025 }, face: acting(o, t, { expr: mood(t, [[0, "urgent"], [j, "fault"]], 0.25), look: [0.2 * Math.sin(t * 2.1), 0.7] }, 5) });
  for (const S of ["L", "R"]) { const sd = sdOf(S), g = (S === "L" ? 0.1 : 0.08) * Math.sin(t * 2.6 + (S === "L" ? 0 : 1.9)), r = within(st, S, { p: C([sd * (0.3 + 0.12 * back) + g * (1 - u), 0.1 + 0.16 * back, 0.78 + 0.05 * Math.sin(t * 2.2 + sd)]), aim: X([-sd * 0.28, -0.16 + 0.35 * back, 1]), palm: X([0, -1, 0.1 * back]), pose: "palm", pole: [0.95, 0.25, -0.2] }, 0.985); reach(st, S, r.p, r); }
  finish({ wet: 1, ...o }, t, st); return { people: [st], solids: [], at: { crack: C([0, 0, 0.95]) } };
} }));
const plank = M("plank", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, p = clamp(val(o.push, t, 0.6 + 0.4 * Math.sin(t * 2.2) ** 2)), tr = 0.007 * Math.sin(t * 29) * p, y = 0.42, zf = 1.18;
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { root: [tr, y + 0.02 * p, -0.03 * p], feet: { L: { ball: [P.hw * 1.55, 0, zf], planted: true, yaw: 14 }, R: { ball: [-P.hw * 1.55, 0, zf], planted: true, yaw: -14 } }, legPole: [0.32, 0.95, 0.5], pitch: -9 - 3 * p, bend: -2 + 2 * p, side: 2 * Math.sin(t * 1.3), head: { nod: 2 - 13 * p, yaw: 7 * Math.sin(t * 1.1), tilt: 3 * Math.sin(t * 1.7) }, breath: Math.sin(t * 3.4), breathAmp: 0.035 }, face: acting(o, t, { expr: mix2("urgent", "strain", clamp(p * 1.5 - 0.2)), look: [0.3, -0.1] }, 5) });
  if (o.brace) st.hide = { L: true, R: true };   // the spread arms are drawn by the scene (bracing)
  else for (const S of ["L", "R"]) { const sd = sdOf(S), r = within(st, S, { p: C([sd * 1.0, 0.86 + tr, -0.18]), aim: X([sd * 0.55, 0.62, -0.35]), palm: X([0.1 * sd, 0, -1]), pose: "palm", pole: [0.9, -0.5, 0.4] }, 0.98); reach(st, S, r.p, r); }
  st.noShorts = true; finish({ wet: 1, ...o }, t, st); return { people: [st], solids: [], at: { back: C([0, 1.4, -0.45]) } };
} }));
const nod = M("nod", false, (o) => ({ dur: 4, at(t) {
  const { yaw, C } = frame(o), P = o.a.prop, t0 = o.t0 ?? 0.8, n = kf(t, [[t0, 0], [t0 + 0.75, 1], [t0 + 1.0, 1], [t0 + 1.9, 0.25], [t0 + 9, 0.25]]);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.35, pose: { root: [0, P.hip - 0.03, 0], bend: 3 + 4 * n, head: { nod: -5 + 21 * n, tilt: 2, yaw: 0 }, breath: Math.sin(t * 1.5), breathAmp: 0.024 }, face: acting(o, t, { expr: mood(t, [[0, "fault"], [t0 - 0.5, "understands"]], 0.5), look: [0, 0.25 * n], ...(n > 0.75 ? { blink: soft(0.75, 1, n) } : {}) }, 5) }); finish({ wet: 0.7, ...o }, t, st); return { people: [st], solids: [], at: {} };
} }));

// ================================================================== BOTH
const hugBoat = (o) => { const m = MOVES.hugKneel({ from: 0.7, gap: 0.95, ...o, face: { expr: "relief" }, faceB: { expr: "cry" } }); return { ...m, at(t) { const f = m.at(t), [g, n] = f.people, c = soft(1.4, 2.3, t); g.face = { ...g.face, expr: mix2("urgent", "relief", c), ...(c > 0.6 ? { blink: 1 } : {}), ...val(o.face, t, {}) }; n.face = { ...n.face, expr: mix2("afraid", "cry", c), ...(c > 0.7 ? { blink: 1 } : {}), ...val(o.faceB, t, {}) }; g.t = n.t = t; g.wet = val(o.wet, t, 1); n.wet = val(o.wetB, t, 0.25); if (o.wind) g.wind = n.wind = val(o.wind, t); return { ...f, at: {} }; } }; };
const standTwo = M("standTwo", false, (o) => { const A = o.a, B = o.b, e = o.find ?? 1.4; return { dur: 5, at(t) {
  const { yaw, C, X } = frame(o), pa = A.prop, pb = B.prop, gap = o.gap ?? 1.62, u = soft(e, e + 1.1, t), ls = Math.sin(t * 0.6);
  const mk = (P, x, s, ex, f, seed, key) => standing(P, { t, yaw, pos: C([x, 0, 0]), stance: P.prop.hw * 1.35, pose: { root: [0.01 * ls, P.prop.hip - 0.016, 0], bend: 4, side: s * 2 * u, head: { nod: 4, yaw: s * 3, tilt: s * 3 * u }, breath: Math.sin(t * (seed === 1 ? 1.9 : 1.5) + seed), breathAmp: 0.024 }, face: acting(o, t, { expr: ex, look: [0, 0.15] }, seed, key) });
  const a = mk(A, gap / 2, -1, "listen", 0, 5, "face"), b = mk(B, -gap / 2, 1, "listen", 0, 1, "faceB"), y = Math.max(solved(a).J.shoulderR[1] - (pa.ua + pa.fa) * 0.93, solved(b).J.shoulderL[1] - (pb.ua + pb.fa) * 0.9) - 0.08, m = C([lerp(-gap / 2 + pb.sw, gap / 2 - pa.sw, 0.5), y, 0.26]);
  hang(a, "L"); hang(b, "R"); const ra = within(a, "R", { p: m, aim: X([-0.3, -0.92, 0.2]), palm: X([-0.75, 0.2, -0.5]), pose: "grip", pole: [0.15, 0, -1] }), rb = within(b, "L", { p: add(m, X([-0.03, 0.03, 0.04])), aim: X([0.55, -0.8, 0.12]), palm: X([0.4, 0, -1]), pose: "hold", pole: [0.15, -0.6, -0.7] });
  go(a, "R", hanging(a, "R"), ra, soft(e + 0.12, e + 1.1, t), { arc: 0.02 }); go(b, "L", hanging(b, "L"), rb, soft(e, e + 0.95, t), { arc: 0.02, via: X([0, 0, 0.08]) }); finish({ wet: 0.6, ...o }, t, a, b); return { people: [a, b], solids: [], at: { hands: m } };
} }; });
const cheek = M("cheek", false, (o) => { const e = o.stop ?? 2.6; return { dur: e + 1.6, at(t) {
  const { yaw, C, X } = frame(o), P = o.a.prop, Q = o.b?.prop, up = soft(e, e + 0.4, t), K = kneeling(P, 0.35), sob = Math.sin(t * 5.5) * 0.004 * (1 - up);
  const st = standing(o.a, { t, yaw, pos: C([0, 0, 0]), pose: { ...K, root: add(K.root, [0, sob, 0]), pitch: 3 - 2 * up, bend: 12 - 9 * up, head: { nod: 14 - 17 * up, tilt: -9 * (1 - up), yaw: val(o.turn, t, 0) }, breath: Math.sin(t * 2.2) * (1 - up), breathAmp: 0.026 }, face: acting(o, t, { expr: mood(t, [[0, "dawn"], [e + 0.12, "stops"]], 0.22), look: [0, 0.3 * (1 - up)], blink: 1 - soft(e - 0.05, e + 0.14, t), tears0: 0.9 }, 1) }), s = solved(st), ch = add(s.J.head, mv(s.Rh, [-0.3, -0.27, 0.33])), dn = mul([0, -0.16, 0.08], up), kn = add(ch, X(dn)), A = X(unit([0.42, -0.88, 0.2])), G = add(kn, mul(A, 0.36));
  const La = ladleIn({ kind: "goodBroken", grip: G, axis: A, up: X([0.25, 0.3, 0.9]), len: 0.42, t, knot: true, knotAt: -0.34, lift: 0.3 }), r = within(st, "R", { p: G, aim: X([0.8, 0.45, 0.25]), palm: X([0.25, -0.1, -1]), pose: "grip", pole: [0.75, -0.9, 0] }), l = within(st, "L", { p: add(G, mul(A, 0.62)), aim: X([-0.8, 0.1, 0.45]), palm: X([-0.25, 0.75, -0.5]), pose: "hold", pole: [0.75, -0.9, 0] }); reach(st, "R", r.p, r); reach(st, "L", l.p, l); const people = [st];
  if (o.b) { const g = standing(o.b, { t, yaw, pos: C([o.dx ?? 1.05, 0, o.dz ?? -0.95]), stance: Q.hw * 1.35, pose: { root: [0, Q.hip - 0.03, 0], pitch: 4, bend: 14, twist: -8, side: 3, head: { nod: 16 - 6 * soft(e + 0.4, e + 0.9, t), yaw: -22 + 14 * soft(e + 0.4, e + 0.9, t), tilt: -3 }, breath: Math.sin(t * 1.4), breathAmp: 0.022 }, face: acting(o, t, { expr: mood(t, [[0, "gentle"], [e + 0.5, "understands"]], 0.4), look: [-0.4, 0.4] }, 5, "faceB") }), Hd = o.hold ?? { phi: 78, h: 0.02, up: 0.03, aim: [-0.72, -0.25, 0.6], pole: [0.95, -0.1, 0.1] }, sh = surf(st, P.shoulder + Hd.h, Hd.phi, Hd.out ?? 0.12), h = within(g, "R", { p: add(sh.p, [0, Hd.up + 0.01 * Math.sin(t * 1.2), 0]), aim: X(Hd.aim), palm: Hd.palm ? X(Hd.palm) : mul(sh.n, -1), pose: Hd.pose ?? "cover", pole: Hd.pole }, 0.985), h0 = hanging(g, "R"); go(g, "R", h0, h, soft(o.lay ?? -1, (o.lay ?? -1) + 0.9, t), { arc: 0.1 }); hang(g, "L"); people.push(g); }
  finish({ wet: 0.35, ...o }, t, ...people); return { people, solids: [La], at: { cord: kn, cup: La.at.cup } };
} }; });
// a folded arm: the base lays the round end of the bare elbow over the short straw sleeve, a loose ball of skin on the cape. Here the straw lies on top: that one clipped piece (circle clip, its group, its arc) is left out
export function noCap(svg) { let i; const re = /<clipPath id="([^"]+)"><circle [^>]*\/><\/clipPath><g clip-path="url\(#\1\)">/; for (let n = 0; n < 6 && (i = svg.search(re)) >= 0; n++) { const m = svg.slice(i).match(re)[0]; let j = i + m.length, d = 1; while (d > 0) { const o = svg.indexOf("<g", j), c = svg.indexOf("</g>", j); if (c < 0) return svg; if (o >= 0 && o < c) { d++; j = o + 2; } else { d--; j = c + 4; } } const arc = svg.slice(j).match(/^<path [^>]*\/>/); svg = svg.slice(0, i) + svg.slice(j + (arc ? arc[0].length : 0)); } return svg; }
export const FM = { kneelLadle, searchCord, knockRail, bail, holdUp, waistDeep, row, runSurf, holdOut: (o) => { const m = runSurf(o); return { ...m, at: (t) => m.at(t + (o.stop ?? 1.35)) }; }, find, cheek, fromBehind, swim, overRail, smash, throwIt, feelCrack, plank, nod, hugBoat, standTwo };
// what the checks and the proof sheets walk through: [id, move, the views (camera yaw) the film shows]
export const FM_CASES = (nami, gran) => [["kneelLadle", FM.kneelLadle({ a: nami, pull: (t) => soft(2, 3.5, t) }), [-15, 0, 20, 45]], ["searchCord", FM.searchCord({ a: nami }), [-15, 0, 20]], ["knockRail", FM.knockRail({ a: nami }), [15, 35, 50]], ["bail", FM.bail({ a: nami }), [-15, 0, 20]], ["holdUp", FM.holdUp({ a: nami }), [-10, 10, 25]], ["waistDeep", FM.waistDeep({ a: nami, cover: 2.4 }), [-10, 0, 15]], ["row", FM.row({ a: nami, faster: 0.15 }), [0, 15, 30]], ["runSurf", FM.runSurf({ a: nami }), [60, 75, 90]], ["find", FM.find({ a: nami }), [-10, 0, 20]], ["fromBehind", FM.fromBehind({ a: nami }), [170, 180, 190]],
  ["swim", FM.swim({ a: gran }), [-10, 0, 10]], ["overRail", FM.overRail({ a: gran }), [-30, 0, 40]], ["smash", FM.smash({ a: gran }), [0, 14, 30]], ["throwIt", FM.throwIt({ a: gran }), [0, 14, 30]], ["feelCrack", FM.feelCrack({ a: gran }), [-10, 0, 20]], ["plank", FM.plank({ a: gran }), [-15, 0, 15]], ["nod", FM.nod({ a: gran }), [0, 12, 40]], ["hugBoat", FM.hugBoat({ a: gran, b: nami }), [-110, -130, -90]], ["standTwo", FM.standTwo({ a: gran, b: nami }), [-10, 0, 10]], ["cheek", FM.cheek({ a: nami, b: gran }), [0, 10, 20]]];
void TAU;
