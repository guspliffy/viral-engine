// White foam, red foam: EVERYTHING THE PEOPLE DO (designer P). Built on the movement base (reach / solids): pure functions of t, nobody is drawn by hand here.
// ============================== USAGE ==============================
//   import { EMV, draw, aimCam, headPx, spot, waterline, moods, mix2, kf, soft } from "./folklore/cast/eg-moves.mjs";
//   import { makeEgle } from "./folklore/base/people/eg-egle.mjs"; makeKid from ".../eg-kids.mjs"; makeBrother, makeEldest ... from ".../eg-brothers.mjs"
//   EG.resetIds(); resetBase(); EG.mood("gold");                      once a frame, before anything is drawn
//   const egle = makeEgle(), girl = makeKid(3);                       once a scene, outside the frame function. makeEgle({ night: true, plait: "front" }), makeKid(i, { night: true })
//   const m = EMV.call({ a: egle, b: girl, yaw: 0, ...options });     once a scene
//   const cam = aimCam(m, t0, { x, y, k, yaw }, { who: 0, tilt: 0.12 });    puts the HEAD of person `who` at t0 on x, y with k px per head, turned by yaw: { ...EP.VIEWS.CALL.heads.egle }. ONE cam per shot: take it at a fixed t0
//   const f = m.at(t), g = draw(f, cam);                              -> g.svg (all) | g.under + YOUR SNOUT, NECK OR TABLE + g.over (sitHug, forehead, sit, eatSit, tieCloth) | g.notes = [] when nobody touches anything wrongly
//   headPx(f.people[i], cam) -> { x, y, k }      spot(cam, f.at.xxx) -> [px, px]      waterline(st, "knees" | "shins" | "ankles" | "waist") -> height in hh: spot(cam, [x, that, z]) is where your water cuts the person
// OPTIONS every move knows (number, or function of t):
//   a, b (persons) | x, y, z, yaw (place in the set, hh and deg; + = turned to screen right) | face, faceB: { expr, look: [x, y], talk, blink, tears } or (t) => ({...}), only what you name is changed
//   head, headB: { yaw, nod, tilt } deg ON TOP of the move | wet 0..1, wetSleeves 0..1, wetFace, band 0 | 1 (his bandage) | wind (as in the base) | rim { side, col, a } | tremble 0..1 = the girl's right hand, in every move | swing: false = cloth and hair without lag
//   expr along the time: moods(t, [[0, "smile"], [2.1, "puzzled"], [2.9, "heKnows"]], 0.35)
// THE MOVES (shot)                                                                                                   people          f.at
//   call      10 11 23 24 31-34  a kneels, RIGHT hand flat on the water, LEFT holds b's right hand behind her           [a, b]          water (that hand), held | back
//             front: true = LAST (b stands at screen right) | from: t0 = the hand goes down then (0.9 s; left out = it is down) | press 0..1 | cloth 0..1 | sit 0..1 (how deep on the heels) | girlAt [x, z], girlYaw
//             the eldest: call({ a: eldest }) = left hand behind his back; f.at.back = the grip for a scythe behind him: draw it BEFORE g.svg.  back: false = hand on the knee
//   forehead  8 25   kneels, both hands and forehead on a wall of snout in front of her: wall (hh, 1.15), from t0, sink 0..1 (his weight comes down, her hands sink)      wall, forehead, handL, handR
//   sitHug    2      girl sits up from lying, arms go up and round a ball of radius r (1.15) in front of her: up, hug = times; start: "up"          snout (centre), r: put his snout there
//   fingerLips 5 8   finger on her own lips from t0 | to: [x, y, z] = on HIS mouth (local hh) | side "R" | "L"                                       finger
//   count     8      the smallest taps on her open hand at beats: [0.9, 1.9]                                                                          palm
//   rider     7      sits astride at seat [x, y, z], w = half the width of the neck; b = the girl, held in front of her | free: "L" = waves | rock (t) -1..1 | drop 0..1 how far the legs hang       seat
//   lieDune   9c 12  flat on his belly from behind (yaw 172), crawl: t (backwards), up: t (gets up, turns, runs away TOWARDS us)                      .running 0..1
//   sit       12 13 17 18   on the bench at the table (table top at 2.76 hh, front edge 0.95 in front of him) lean 0..1 | up: t = stands up (upFor: seconds it takes). standUp = sit with up 0.4. Children sit higher by themselves    table, plate
//   eatSit    13 27 28   spoon from bowl to mouth every T s (3.1), phase, hold 0..1 (spoon stays there), rattle 0..1 (her spoon shakes); you draw the bowl at f.at.bowl                                        bowl, spoon
//   tieCloth  29     both hands tie the headcloth under the chin: t0, stop (2.4: everything stands still, then she knows) | stand: true = not sitting   knot
//   hugBrother 14 15 a = eldest, b = Egle, holding | walkIn: true = from the walk (the base's hugAdults) | smile: (t) => 1..0 = THE SMILE THAT STOPS
//   standKid  16-19  a child stands (yaw 165-180 = from behind) | step: [t0, hh] walks | small 0..1 (shrinks) | shake 0..1 (sobs)
//   lookBack  19     the same, looks back over her shoulder at t0: to "R" | "L", deg 118, end: t (turns away again). Eyes first, head, shoulders last
//   lieBed    20     { egle, kids: [0, 1, 2, girl] } all night persons | shake 0..1 (the oldest) | face, faceG, face2, face1, face0.  Draw f.art(cam): people, pillows, ONE blanket.  cam: aimCam(m, 1, {...}, { tilt: 1.05, fixed: true })
//   walkScythe 22    walks on the spot, scythe over the right shoulder: i (own small differences), ph 0..1 (the SAME for all = in step), T 1.12, far: true. Move him m.speed hh a second (x = m.speed * t along yaw)      grip, axis
//   runDown   30     a runs, b by her left hand; on the spot, m.speed hh a second                                                                      held
//   jump      11     a child jumps for joy from t0, own beat
// COST at k 200: one person 55-90 KB, at k 60 35-60 KB. Many men: makeBrother(i, { far: true }) and st.covered (legs left out behind a table) by o.covered: true
import * as EG from "../../legend-eg-look.mjs";
import { add, sub, mul, unit, len, mv, Ry, lerp, clamp, dot } from "../../kit/skeleton.mjs";
import { camera, reach, solved, surf, within, scene, cross } from "../base/figure.mjs";
import { standing, hang } from "../base/stand.mjs";
import { MOVES, blendReach, hanging, soft, steps, elbowOn } from "../base/moves.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { walkPose, onThigh } from "../base/moves-ground.mjs";
import { swinging } from "../base/swing.mjs";
import { table } from "../base/solids.mjs";
import { spoon } from "../base/things.mjs";
import { slim } from "../base/people/eg-egle.mjs";
import { blinkNow, lighten } from "./eg-headkit.mjs";
import { tremble } from "./eg-hands.mjs";
import * as SC from "./eg-scythe.mjs";
const TAU = Math.PI * 2, D = Math.PI / 180, sdOf = (S) => (S === "L" ? 1 : -1), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), val = (f, t, d) => (typeof f === "function" ? f(t) : f ?? d), KNEE = 0.24, SIDES = ["L", "R"];
export { soft, resetBase };
import { resetIds as resetBase } from "../base/figure.mjs";
// keys through time: a smooth curve through [t, number | array], no stop at the keys
export function kf(t, K) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (K[i + 1][0] < t) i++;
  const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, one = (g) => { const v = (j) => g(K[j][1]), sl = (j) => (v(j + 1) - v(j)) / (K[j + 1][0] - K[j][0]), tan = (j) => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v(i) + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * v(i + 1) + (u3 - u2) * h * tan(i + 1); };
  return Array.isArray(K[0][1]) ? K[0][1].map((_, q) => one((v) => v[q])) : one((v) => v);
}
const hump = (a, b, c, d, t) => soft(a, b, t) * (1 - soft(c, d, t));
// ---------- camera and drawing
export function aimCam(m, t0, h, o = {}) { const st = m.at(t0).people[o.who ?? 0], s = solved(st), f = mv(o.body ? s.M : s.Rh, [0, 0, 1]), face = Math.atan2(f[0], f[2]) / D, c = { k: h.k / (st.P.headSize ?? 1), yaw: o.fixed ? h.yaw ?? 0 : (h.yaw ?? 0) - face, tilt: o.tilt ?? 0.12, lt: o.lt ?? 1 }, p = camera({ x: 0, y: 0, ...c }).px(s.J.head); return camera({ x: h.x - p[0], y: h.y - p[1], ...c }); }
export const spot = (cam, p) => cam.px(p).slice(0, 2);
export const headPx = (st, cam) => { const p = cam.px(solved(st).J.head); return { x: p[0], y: p[1], k: cam.k * (st.P.headSize ?? 1) }; };
export const waterline = (st, what = "knees") => { const P = st.P.prop; return { ankles: P.ankle * 1.3, shins: P.knee * 0.55, knees: P.knee, waist: P.hip + 0.12 }[what] + (st.pos?.[1] ?? 0); };
export function draw(f, cam, o = {}) { const s = scene(f.people, f.solids ?? [], cam), [u, v = ""] = s.svg.split("<!--CUT-->"), L = (x) => (x ? lighten(slim(x), o.tol ?? (cam.k < 135 ? 0.5 : 0.35)) : ""), under = L(u), over = L(v); return { svg: under + over, under, over, notes: s.notes }; }
const frame = (o) => { const yaw = o.yaw ?? 0, at = [o.x ?? 0, o.y ?? 0, o.z ?? 0]; return { yaw, X: (v) => mv(Ry(yaw), v), C: (v) => add(at, mv(Ry(yaw), v)) }; };
const acting = (o, t, own, seed = 1, key = "face") => { const f = val(o[key], t, {}); return { blink: blinkNow(t, seed), look: [0, 0], ...own, ...f }; };
const headOf = (o, t, h, key = "head") => { const a = val(o[key], t, {}) ?? {}; return { nod: (h.nod ?? 0) + (a.nod ?? 0), yaw: (h.yaw ?? 0) + (a.yaw ?? 0), tilt: (h.tilt ?? 0) + (a.tilt ?? 0) }; };
export const mix2 = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { mix: [a, b, u] });
// feelings along the time: [[t, name], ...], every change takes d seconds
export const moods = (t, L, d = 0.3) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; return i ? mix2(L[i - 1][1], L[i][1], (t - L[i][0]) / d) : L[0][1]; };
// a wrist bends 75 degrees at most: a hand that is turned further follows its forearm (the wrist stays where it is)
const easeWrist = (st, max = 75) => { const J = solved(st).J; for (const S of SIDES) { const h = st.hands?.[S]; if (!h?.aim || h.free) continue; const f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(h.aim), c = dot(f, a), g = Math.acos(clamp(c, -1, 1)) / D; if (g <= max) continue; const n = sub(a, mul(f, c)), q = len(n) > 0.02 ? unit(n) : unit(sub([0, 1, 0], mul(f, f[1]))); h.aim = add(mul(f, Math.cos(max * D)), mul(q, Math.sin(max * D))); } };
// THE tremble: only the hand turns in the wrist, never the arm
const shaky = (st, S, a) => { if (!(a > 0.01)) return; const h = st.hands?.[S]; if (!h?.aim) return; const q = tremble(st.t ?? 0, a), ax = unit(h.aim), n = unit(h.palm ?? [0, 0, 1]), side = cross(n, ax), r = q.r * D; h.aim = unit(add(add(mul(ax, Math.cos(r)), mul(side, Math.sin(r))), mul(n, q.n * D))); };
const finish = (o, t, ...L) => { L.forEach((st, i) => { easeWrist(st); st.t = t; if (o.covered) st.covered = true; const w = val(o.wind, t, null); if (w) st.wind = w; if (o.rim) st.rim = val(o.rim, t); for (const q of ["wet", "wetSleeves", "wetFace", "band"]) if (o[q] !== undefined && (i === 0 || !["band", "wetSleeves"].includes(q))) st[q] = val(o[q], t, 0); if (st.P.kid === 3) shaky(st, "R", val(o.tremble, t, 0)); }); return L; };
const go = (st, S, A, B, u, o) => (u <= 0 ? reach(st, S, A.p, { ...A, touching: false }) : u >= 1 ? reach(st, S, B.p, B) : blendReach(st, S, A, B, u, o));
const put = (st, S, r) => { const q = within(st, S, r); reach(st, S, q.p, q); return q; };
// on both knees, u 0 = tall, 1 = sits on the heels. The knees stand at z = 0
function kneeling(P, u, wide = 1.35) { const K = kneelTall(P, 6, wide), x = P.hw * wide, y = lerp(K.root[1], KNEE + 0.3, u), z = -Math.sqrt(Math.max(0, P.thigh ** 2 - (y - KNEE) ** 2 - (x - P.hw) ** 2)), root = [0, y, z]; return { root, feet: K.feet, legPoles: Object.fromEntries(SIDES.map((S) => [S, sub([sdOf(S) * x, KNEE, 0], add(root, [sdOf(S) * P.hw, 0, 0]))])) }; }
// a big round thing that somebody else draws (his snout): only its volume. draw() cuts the picture in two there: .under | your snout | .over
export const ball = ({ c, r, id = "snout" }) => ({ id, z: (cam) => cam.z(c), sign: (p, cam) => { const a = cam.px(c), b = cam.px(p), d = Math.hypot(b[0] - a[0], b[1] - a[1]) / cam.k; return d > r ? 0 : b[2] - a[2] > -0.12 * r ? 1 : -1; }, inside: () => 0, svg: () => "<!--CUT-->" });
const cutTable = (T) => ({ ...T, svg: () => "<!--CUT-->" });
// R's scythe in a hand of the base
export function scytheIn(o) { const ax = unit(o.axis); return { id: o.id ?? "scythe", by: o.by, long: true, ends: [[add(o.grip, mul(ax, -3)), add(o.grip, mul(ax, 4))]], z: (cam) => cam.z(o.grip) + 0.02, inside: () => 0, sign: (p, cam) => { if (len(sub(p, o.grip)) < 0.34) return 1; const A = cam.px(add(o.grip, mul(ax, -2))), B = cam.px(add(o.grip, mul(ax, 3.4))), q = cam.px(p), dx = B[0] - A[0], dy = B[1] - A[1], u = clamp(((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(q[0] - A[0] - dx * u, q[1] - A[1] - dy * u) / cam.k < 0.1 ? (q[2] >= lerp(A[2], B[2], u) ? 1 : -1) : 0; }, svg: (cam) => { const d = cam.dir(ax), p = cam.px(o.grip); return SC.scythe({ x: p[0], y: p[1], k: cam.k, ang: Math.atan2(d[0], -d[1]) / D, side: o.side ?? -1, wet: o.wet ?? 0, t: o.t ?? 0, i: o.i ?? 0, far: o.far, len: (o.len ?? 7.0) * clamp(Math.hypot(d[0], d[1]), 0.5, 1) }).back; } }; }
const M = (id, fast, fn) => (o = {}) => swinging({ id, fast, ...fn(o) }, o);

// ================================================================== at the water
// 10, 11, 23, 24, 31-34   THE CALL
const call = M("call", false, (o) => {
  const A = o.a, B = o.b, P = A.prop, man = A.kind === "man", front = !!o.front, u0 = o.sit ?? (front ? 0.3 : 0.62), W0 = o.hand ?? (front ? [-0.5, 0.07, 0.95] : [-0.36, 0.07, 1.6]), K = kneeling(P, u0, man ? 1.7 : 1.35);
  const body = (t, lean, dn) => standing(A, { t, yaw: o.yaw ?? 0, pos: frame(o).C([0, 0, 0]), pose: { ...K, pitch: lerp(6, lean * 0.55, dn), bend: lerp(5, lean * 0.5, dn), twist: (B ? 5 : -4) * (front ? 0.4 : 1), side: -2 * dn, breath: Math.sin(t * 1.75), breathAmp: 0.022, head: { nod: 0 } } });
  // how far down the body has to bend until the flat hand reaches the water
  let lo = 8, hi = 74; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, st = body(0, m, 1), w = frame(o).C(W0); reach(st, "R", w, { p: w, aim: frame(o).X([0.12, -0.05, 1]), palm: [0, -1, 0], pose: "palm", pole: [0.75, 0.1, -0.7] }); const J = solved(st).J, r = len(sub(add(w, frame(o).X([0, 0.05, -A.handLen * 0.5])), J.shoulderR)); if (r > (P.ua + P.fa) * 0.955) lo = m; else hi = m; } const lean = hi;
  const gAt = o.girlAt ?? (front ? [1.42, -0.45] : [0.34, -1.95]), gy = o.girlYaw ?? (front ? -4 : -6);
  return { dur: o.dur ?? 6, at(t) {
    const { yaw, C, X } = frame(o), dn = o.from === undefined ? 1 : soft(o.from, o.from + 0.9, t), pr = val(o.press, t, 0), st = body(t, lean, dn); st.pose = { ...st.pose, head: headOf(o, t, { nod: -lean * (front ? 0.62 : 0.5) * dn, yaw: 0, tilt: 2 * Math.sin(t * 0.7) }) }; st._s = null; st.face = acting(o, t, { expr: man ? "gentle" : "calls" }, man ? 21 : 1); if (o.cloth !== undefined) st.cloth = val(o.cloth, t, 0);
    const w = C([W0[0], W0[1] - 0.02 * pr, W0[2]]), flat = { p: w, aim: X([0.12, -0.05, 1]), palm: [0, -1, 0], pose: "palm", pole: [0.75, 0.1, -0.7] }; go(st, "R", { ...hanging(st, "R", { fwd: 0.35, bend: 0.5 }), pole: flat.pole }, flat, dn, { arc: 0.05 });
    const at = { water: w }, L = [st];
    if (B) {
      const pb = B.prop, g = standing(B, { t: t + 0.6, yaw: yaw + gy, pos: C([gAt[0], 0, gAt[1]]), face: acting(o, t, { expr: "calm" }, 14, "faceB"), pose: { root: [0.012 * Math.sin(t * 0.9), pb.hip - 0.014, 0], breath: Math.sin(t * 2.3 + 1), breathAmp: 0.02, bend: 2, head: headOf(o, t, { nod: 2, yaw: 0 }, "headB") } });
      const sa = solved(st).J.shoulderL, sb = solved(g).J.shoulderR, m0 = o.hold ? C(o.hold) : L3(sa, sb, front ? 0.6 : 0.68), m = [m0[0], o.hold ? m0[1] : Math.max(sb[1] - (pb.ua + pb.fa) * (front ? 0.98 : 0.86), Math.min(sa[1], sb[1]) - (front ? 1.5 : 1.12)), m0[2]], h = o.hold ? m : add(m, X(front ? [0.04, 0, 0.3] : [0.06, 0, 0.16]));
      const ra = within(st, "L", { p: add(h, X([0, -0.05, 0])), aim: X(front ? [0.75, -0.25, 0.6] : [0.3, -0.35, -0.9]), palm: X(front ? [0.2, 0.85, -0.45] : [0.9, 0.3, 0.2]), pose: "grip", pole: front ? [0.5, -1, -0.25] : [0.9, -0.25, -0.25] }), rb = within(g, "R", { p: add(ra.p, [0, 0.07, 0]), aim: X(front ? [-0.55, -0.5, 0.62] : [-0.3, -0.7, 0.64]), palm: X(front ? [-0.25, -0.75, -0.5] : [-0.55, -0.5, -0.5]), pose: "relax", pole: [0.25, -0.8, -0.5] });
      reach(st, "L", ra.p, ra); reach(g, "R", rb.p, rb); hang(g, "L", { out: 0.02 }); g.face = { ...g.face }; L.push(g); at.held = rb.p;
    } else if (o.back !== false) { const g = surf(st, P.hip + 0.5, 180, 0.2), r = within(st, "L", { p: add(g.p, X([0.04, 0, 0])), aim: X([-0.7, -0.55, -0.1]), palm: g.n, pose: "grip", pole: [0.95, 0.05, -0.65] }); reach(st, "L", r.p, r); st.hands.L.back = true; at.back = r.p; }
    else { const r = onThigh(st, "L", 0.6, { lift: 0.24 }); const q = within(st, "L", r); reach(st, "L", q.p, q); }
    finish(o, t, ...L); return { people: L, solids: [], at };
  } };
});
// 8   on her knees, both hands and the forehead against his snout
const forehead = M("forehead", false, (o) => {
  const A = o.a, P = A.prop, u0 = o.sit ?? 0.1, K = kneeling(P, u0), zW = o.wall ?? 1.15, build = (t, lean, sk) => standing(A, { t, yaw: o.yaw ?? 0, pos: frame(o).C([0, 0, 0]), pose: { ...K, root: add(K.root, [0, -0.1 * sk, 0]), pitch: lean * 0.5, bend: lean * 0.45, breath: Math.sin(t * 1.6), breathAmp: 0.024, head: { nod: 15 + 3 * sk } } });
  const front = (st) => { const s = solved(st), f = add(s.J.head, mv(s.Rh, mul([0, 0.2, 0.41], A.headSize ?? 1))); return dot(sub(f, frame(o).C([0, 0, 0])), frame(o).X([0, 0, 1])); }; let lo = -6, hi = 60; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (front(build(0, m, 0)) < zW) lo = m; else hi = m; } const lean = hi;
  return { dur: 5, at(t) {
    const { yaw, C, X } = frame(o), on = o.from === undefined ? 1 : soft(o.from, o.from + 1.5, t), sk = clamp(val(o.sink, t, 0)), st = build(t, lerp(2, lean, on), sk); st.pose = { ...st.pose, head: headOf(o, t, { nod: lerp(2, 15, on) + 3 * sk, tilt: 1.5 * Math.sin(t * 0.6) }) }; st._s = null; st.face = acting(o, t, { expr: mix2("longing", "loves", on), ...(on > 0.7 ? { blink: 0 } : {}) }, 1); void yaw;
    const s = solved(st), y0 = s.J.shoulderL[1] - (P.shoulder * 0), hands = {}; for (const S of SIDES) { const sd = sdOf(S), w = within(st, S, { p: C([sd * (S === "R" ? 0.46 : 0.4), lerp(y0 - 0.1, y0 - 0.46, sk) - (S === "R" ? 0.26 : 0), zW - 0.18]), aim: X([-sd * 0.2, 0.95, 0.1]), palm: X([0, 0, 1]), pose: "palm", pole: [0.75, -0.7, 0.1] }), h0 = { ...hanging(st, S, { fwd: 0.4, bend: 0.8 }), pole: w.pole }; go(st, S, h0, w, soft(0.1, 0.9, on), { arc: 0.05, via: X([sd * 0.1, 0, 0.1]) }); hands[S] = w.p; }
    finish(o, t, st); return { people: [st], solids: o.snout === false ? [] : [ball({ c: C([0, y0, zW + (o.r ?? 2)]), r: o.r ?? 2 })], at: { wall: C([0, y0, zW]), forehead: add(s.J.head, mv(s.Rh, mul([0, 0.2, 0.41], A.headSize ?? 1))), handL: hands.L, handR: hands.R } };
  } };
});
// 2   sits up, the arms go up and round a big round thing; at the end its weight lies on her
const sitHug = M("sitHug", true, (o) => {
  const A = o.a, P = A.prop, r = o.r ?? 1.15, y0 = 0.3 * (A.headSize ?? 1), up1 = o.up ?? 0.75, hug0 = o.hug ?? 0.35;
  return { dur: 3.2, at(t) {
    const { yaw, C, X } = frame(o), u = o.start === "up" ? 1 : soft(0, up1, t), h = soft(hug0, hug0 + 0.85, t), rest = soft(hug0 + 0.8, hug0 + 1.8, t), br = Math.sin(t * 2.1); void yaw;
    const legs = Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.7, 0.16 + 0.47 * P.foot * 0.9, (P.thigh + P.shin) * 0.93], pitch: -66, planted: false, yaw: sdOf(S) * 14 }]));
    const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: [0, y0, -0.02], feet: legs, legPole: [0.35, 0.9, 0.2], pitch: lerp(-68, 2, u) + 5 * h, bend: lerp(-4, 3, u) + 5 * h, breath: br, breathAmp: 0.026, head: headOf(o, t, { nod: lerp(16, -15, u) + 12 * h, tilt: 6 * rest, yaw: 0 }) }, face: acting(o, t, { expr: moods(t, [[0, "sleep"], [0.3, "smile"], [hug0 + 0.35, "hugHappy"]]), ...(t > hug0 + 0.4 ? { blink: 0 } : {}) }, 14) });
    const s = solved(st), c = C([0, s.J.shoulderL[1] + (o.dy ?? 0.32), (o.dz ?? 0.36) + r + 0.24 * (1 - h)]);
    for (const S of SIDES) { const sd = sdOf(S), a = (S === (o.near ?? "R") ? 70 : 62) * D, p = add(c, X([sd * r * Math.sin(a), (S === "R" ? 0.12 : 0.02) + 0.02 * br, -r * Math.cos(a) - 0.05])), g = within(st, S, { p, aim: X([sd * Math.cos(a) * 0.7, 0.42, Math.sin(a) + 0.35]), palm: X([-sd * Math.sin(a), 0, Math.cos(a)]), pose: "palm", pole: [0.95, -0.25, 0.1] }), mid = { p: add(s.J["shoulder" + S], X([sd * 0.36, 0.42, 0.5])), aim: X([sd * 0.25, 0.9, 0.35]), palm: X([-sd * 0.5, 0, 0.8]), pose: "palm", pole: [0.95, -0.2, 0] }, h0 = { p: C([sd * 0.42, 0.42, 0.35]), aim: X([sd * 0.2, -0.1, 1]), palm: [0, -1, 0], pose: "relax", pole: [0.9, -0.2, -0.4] }; const v = soft(0, 0.55, h); if (h < 0.5) go(st, S, within(st, S, h0), within(st, S, mid), soft(0, 0.5, h), { arc: 0.05 }); else go(st, S, within(st, S, mid), g, soft(0.5, 1, h), { arc: 0 }); void v; }
    finish(o, t, st); return { people: [st], solids: [ball({ c, r })], at: { snout: c, r } };
  } };
});
// 5   a finger on the lips; to = "own" or a point (his mouth)
const fingerLips = M("fingerLips", false, (o) => ({ dur: 3, at(t) {
  const { yaw, C, X } = frame(o), A = o.a, P = A.prop, t0 = o.t0 ?? 0.4, his = o.to && o.to !== "own", u = soft(t0, t0 + 0.75, t), hs = A.headSize ?? 1; void yaw;
  const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: [0.012 * Math.sin(t * 0.8), P.hip - 0.014, his ? 0.03 * u : 0], pitch: his ? 6 * u : 0, bend: his ? 4 * u : 1, head: headOf(o, t, { nod: 3 * u - (his ? 12 * u : 0), tilt: his ? 0 : -3 * u }), breath: Math.sin(t * 2.1 + P.H), breathAmp: 0.02 }, face: acting(o, t, { expr: mix2("calm", A.kid === 3 ? "proudSecret" : "secret", u) }, 11 + (A.kid ?? 0) * 3) });
  const s = solved(st), lip = his ? C(o.to) : add(s.J.head, mv(s.Rh, mul([-0.02, -0.33, 0.44], hs))), e = o.side ?? "R", sd = sdOf(e), r = within(st, e, his ? { p: lip, aim: X([0, 0.42, 0.9]), palm: X([-sd * 0.3, -0.75, 0.6]), pose: "pointUp", pole: [0.7, -0.75, 0] } : { p: lip, aim: mv(s.Rh, [-sd * 0.3, 0.93, 0.02]), palm: mv(s.Rh, [-sd * 0.75, 0, -0.6]), pose: "pointUp", pole: [0.8, -0.8, 0.15] }); go(st, e, { ...hanging(st, e), pole: [0.6, -0.5, -0.6] }, r, u, { arc: 0, via: X([sd * 0.06, 0, 0.14]) });
  if (o.then && t > o.then.t) { const r2 = within(st, e, { p: C(o.then.to), aim: X([0, 0.42, 0.9]), palm: X([-sd * 0.3, -0.75, 0.6]), pose: "pointUp", pole: [0.7, -0.75, 0] }); go(st, e, r, r2, soft(o.then.t, o.then.t + 0.5, t), { arc: 0 }); }   // then: { t, to } = from her own lips to a point (his mouth)
  finish(o, t, st); return { people: [st], solids: [], at: { finger: lip } };
} }));
// 8   the smallest counts: one tap on the open hand, a second tap
const count = M("count", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), A = o.a, P = A.prop, n = o.beats ?? [0.9, 1.9], up = soft(0.1, 0.7, t); void yaw;
  const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: [0, P.hip - 0.014, 0], bend: 3 * up, head: headOf(o, t, { nod: 9 * up + n.reduce((a, b) => a + 5 * hump(b - 0.12, b, b, b + 0.25, t), 0), tilt: 3 }), breath: Math.sin(t * 2.2), breathAmp: 0.02 }, face: acting(o, t, { expr: "counts", talk: n.reduce((a, b) => a + hump(b - 0.08, b + 0.04, b + 0.12, b + 0.32, t), 0) }, 14) });
  const s = solved(st), q = add(s.J.chest, X([0.1, -0.2, 0.62])), l = within(st, "L", { p: q, aim: X([-0.55, 0.35, 0.6]), palm: X([0.1, 0.85, -0.45]), pose: "palm", pole: [0.7, -0.8, -0.1] }), tap = n.reduce((a, b) => a + hump(b - 0.16, b, b + 0.04, b + 0.3, t), 0), r = within(st, "R", { p: add(q, X([-0.04 - 0.06 * (t > (n[0] + n[1]) / 2 ? -1 : 1), 0.34 - 0.24 * tap, 0.05])), aim: X([0.55, -0.6, 0.45]), palm: X([0.3, -0.7, -0.5]), pose: "pointUp", pole: [0.8, -0.6, -0.1] });
  go(st, "L", hanging(st, "L"), l, up, { via: X([0.05, 0, 0.1]) }); go(st, "R", hanging(st, "R"), r, up, { via: X([-0.05, 0, 0.12]) }); finish(o, t, st); return { people: [st], solids: [], at: { palm: q } };
} }));
// 7   astride on his neck. seat = [x, y, z] of the seat, w = half the width of the neck there. b = the girl in front of her
const rider = M("rider", true, (o) => ({ dur: 4, at(t) {
  const { yaw, C, X } = frame(o), A = o.a, P = A.prop, w = o.w ?? 0.62, rk = val(o.rock, t, Math.sin(t * 2.4)), bob = 0.05 * Math.sin(t * 2.4 + 0.8), S0 = o.seat ?? [0, 0, 0], hs = A.headSize ?? 1, L = [];
  const sit = (Q, seat, seed, key, hk, w2) => { const p = Q.prop, y = 0.24 * (Q.headSize ?? 1) + bob, ft = Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * (w2 + 0.22), y - (p.thigh + p.shin) * (o.drop ?? 0.5), 0.1 + 0.2 * p.foot], pitch: 24, planted: false, yaw: sdOf(S) * 26 }])); return standing(Q, { t, yaw: yaw, pos: C(add(S0, seat)), face: acting(o, t, { expr: Q.kid === undefined ? "laughs" : "joy" }, seed, key), pose: { root: [0, y, 0], feet: ft, legPole: [1, 0.55, 0.5], pitch: 4 * rk, bend: 5 - 3 * rk, side: 1.6 * Math.sin(t * 1.2 + seed), breath: Math.sin(t * 2.4 + seed), breathAmp: 0.022, head: headOf(o, t, { nod: -3 * rk, tilt: 2 * Math.sin(t * 1.2 + seed) }, hk) } }); };
  const st = sit(A, [0, 0, 0], A.kid === undefined ? 1 : 11 + 3 * A.kid, "face", "head", w); L.push(st);
  if (o.b) { const g = sit(o.b, [0, 0.05, 0.62], 14, "faceB", "headB", w * 0.9); for (const S of SIDES) { const sd = sdOf(S), q = surf(g, o.b.prop.hip + 0.5 + (S === "L" ? 0.14 : 0), sd * -14, 0.14), r = within(st, S, { p: q.p, aim: X([-sd, -0.12, 0.15]), palm: mul(q.n, -1), pose: "chest", pole: [0.95, -0.4, 0] }); reach(st, S, r.p, r); const a = surf(g, o.b.prop.hip + 0.72 + (S === "L" ? 0.12 : 0), sd * 24, 0.36), h = within(g, S, { p: a.p, aim: X([-sd * 0.75, -0.3, 0.45]), palm: X([-sd * 0.1, -0.75, -0.6]), pose: "hold", pole: [0.95, -0.4, 0.1] }); reach(g, S, h.p, h); } L.push(g); }
  else for (const S of SIDES) { const sd = sdOf(S), arm = o.free === S ? { p: add(solved(st).J["shoulder" + S], X([sd * 0.45, 0.75 * hs, 0.25])), aim: X([sd * 0.3, 0.95, 0.1]), palm: X([0, 0, 1]), pose: "palm", pole: [0.9, 0, 0] } : { p: C(add(S0, [sd * 0.17, 0.62 * hs + bob, 0.8 * hs])), aim: X([-sd * 0.15, -0.3, 1]), palm: [0, -1, 0], pose: "hold", pole: [0.8, -0.5, -0.1] }, r = within(st, S, arm); reach(st, S, r.p, r); }
  finish(o, t, ...L); return { people: L, solids: [], at: { seat: C(S0) } };
} }));
// ================================================================== the brother on the dune
// 9c, 12   flat on his belly, chin over his arm; from `crawl` on backwards, from `up` on his feet, turned round, off he runs
const lieDune = M("lieDune", true, (o) => {
  const A = o.a, P = A.prop, tc = o.crawl ?? 99, tu = o.up ?? tc + 1.5, ll = P.thigh + P.shin;
  return { dur: tu < 50 ? tu + 2.6 : 5, at(t) {
    const { yaw, C, X } = frame(o), cr = clamp((t - tc) / (tu - tc)), back = -1.15 * soft(0, 1, cr), ph = cr * 4, al = Math.sin(TAU * ph / 2) * (cr > 0 && cr < 1 ? 1 : 0), u = soft(tu - 0.1, tu + 0.75, t), turn = soft(tu + 0.35, tu + 1.0, t), rn = Math.max(0, t - tu - 0.75), run = soft(tu + 0.7, tu + 1.25, t), br = Math.sin(t * 1.7);
    // lying: hips on the sand, chest up on the forearms, legs long behind
    const lieR = [0.02 * al, 0.36, back], feetL = Object.fromEntries(SIDES.map((S) => { const s = sdOf(S) * al, q = 0.2 * clamp(s); return [S, { ball: [sdOf(S) * (P.hw * 1.9 + 0.12 * clamp(s)), 0.07 + 0.03 * clamp(s), back - ll * 1.03 - 0.36 * P.foot + 0.42 * clamp(s)], pitch: 74, planted: false, yaw: sdOf(S) * 30 }, q]; }).map(([S, f]) => [S, f]));
    const T = 0.6, spd = 1.5 * (P.hip - P.ankle) / T, pr = rn / T, wk = walkPose(A, pr + 0.1, { stride: 1.5, w: 1.2 }), r0 = clamp((rn + 0.05) / 0.55), zr = -spd * (0.55 * (r0 ** 3 - r0 ** 4 / 2) + Math.max(0, rn - 0.5)), crouch = 1 - run, stR = [wk.root[0], wk.root[1] - 0.1 - 0.62 * crouch * (1 - run) + 0.07 * Math.abs(Math.sin(TAU * pr)) * run, 0];
    const h = yaw + 172 * turn, face0 = X([0, 0, 0]); void face0;
    const pos = add(C([0, 0, u <= 0 ? 0 : back - 0.15 * u]), X([0, 0, zr]));
    const pose = u <= 0 ? { root: lieR, feet: feetL, legPole: [0.25, -1, 0.1], pitch: 74, bend: -26 - 1.5 * al, twist: 5 * al, side: 0, head: headOf(o, t, { nod: -38, yaw: 0 }), breath: br, breathAmp: 0.02 } : (() => { const f = {}; for (const S of SIDES) { const a = feetL[S], b = wk.feet[S], q = run; const st0 = { ball: [sdOf(S) * P.hw * 1.6, 0, sdOf(S) * 0.34], pitch: 10 * (1 + sdOf(S)), planted: false, yaw: sdOf(S) * 8 }, m = u < 1 ? { ball: L3(add(a.ball, [0, 0, -back]), st0.ball, soft(0, 1, u)).map((v, i) => (i === 1 ? v + 0.25 * Math.sin(Math.PI * u) : v)), pitch: lerp(a.pitch, st0.pitch, u), yaw: st0.yaw } : st0; f[S] = q > 0 ? { ball: L3(m.ball, b.ball, q), pitch: lerp(m.pitch, b.pitch, q), planted: false, yaw: lerp(m.yaw, b.yaw ?? 0, q) } : m; } return { root: L3([0, lerp(lieR[1], P.hip - 0.85, u) + 0.1 * Math.sin(Math.PI * u), 0], stR, run), feet: f, legPole: [0.3, 0.1, 1], pitch: lerp(lerp(74, 30, u), 13, run), bend: lerp(lerp(-26, 24, u), 9, run), twist: wk.twist * 1.6 * run, side: 0, head: { nod: lerp(-38, -14, u) + 6 * run, yaw: 0 }, breath: br, breathAmp: 0.02 }; })();
    const st = standing(A, { t, yaw: h, pos, pose, face: acting(o, t, { expr: A.men ? "watching" : "calm" }, 22) }), s = solved(st), Y = (v) => mv(Ry(h), v);
    for (const S of SIDES) { const sd = sdOf(S), k0 = add(C([0, 0, back]), X([0, 0, 0])), fld = { p: add(k0, X(S === "R" ? [0.16, 0.13, 1.78 + 0.1 * al] : [-0.12, 0.2, 1.98 - 0.1 * al])), aim: X([-sd, 0.03, 0.1]), palm: [0, -1, 0], pose: "relax", pole: [0.95, -0.35, 0.15] }, l = P.ua + P.fa, sw = -sd * Math.cos(TAU * pr), h0 = { ...hanging(st, S, { fwd: l * (0.12 + 0.42 * sw * run), bend: 0.5 + 0.5 * run, out: 0.06 + 0.2 * (1 - run) }), pole: [0.4, -0.3, -0.95] }, psh = within(st, S, { p: add(s.J["shoulder" + S], Y([sd * 0.25, -1.5, 0.55])), aim: Y([0, -0.7, 0.7]), palm: Y([0, -0.7, -0.6]), pose: "palm", pole: [0.7, -0.2, -0.7] }); if (u <= 0) { const r = within(st, S, fld); reach(st, S, r.p, r); } else if (u < 0.5) go(st, S, within(st, S, fld), psh, soft(0, 0.5, u), { arc: 0.05 }); else go(st, S, psh, h0, soft(0.5, 1, u), { arc: 0.05 }); }
    finish(o, t, st); return { people: [st], solids: [], running: run, at: { chin: s.J.head } };
  } };
});
// ================================================================== the kitchen
const seatY = 1.72, tableY = 2.76;
// one of the men at the table: sits, leans over it (lean 0..1), stands up at `up`. draw() gives .under and .over your table
const sit = M("sit", true, (o) => {
  const A = o.a, P = A.prop, child = A.kind === "child", seat = o.seat ?? (child ? 1.95 - 0.25 * (A.kid === 3 ? -0.6 : 0.5) : seatY), ty = o.tableY ?? tableY, seed = o.seed ?? A.men?.seed ?? 3, hy = (q) => Math.sin(seed * 12.9 + q) * 0.5 + 0.5, zT = child ? 0.62 : 0.95;
  return { dur: 4, at(t) {
    const { yaw, C, X } = frame(o), up = o.up === undefined ? 0 : soft(o.up, o.up + (o.upFor ?? 0.7 + 0.12 * hy(1)), t), ln = clamp(val(o.lean, t, 0.15)), br = Math.sin(t * (1.5 + 0.3 * hy(2)) + seed), sway = Math.sin(t * 0.5 + seed); void yaw;
    const y0 = seat + (child ? 0.26 : 0.33), low = child && y0 - P.knee > 0.2, ank = low ? Math.max(0, y0 - (P.knee - P.ankle) * 0.93 - P.ankle) : 0, zK = P.hip - P.knee, ft = Object.fromEntries(SIDES.map((S) => [S, low ? { ball: [sdOf(S) * P.hw * 1.35, ank, zK * 0.98 + 0.22 * P.foot], planted: false, pitch: 16 } : { ball: [sdOf(S) * P.hw * 1.5, 0, 0.5 + 0.47 * P.foot], planted: true, yaw: sdOf(S) * 9 }]));
    const rise = Math.sin(Math.PI * up), root = [0.012 * sway, lerp(y0, P.hip - 0.03, up), lerp(0, 0.48, up) + 0.16 * rise], lean = 5 + 24 * ln;
    const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root, feet: ft, legPole: [0.25, 0.9, 0.6], pitch: lerp(lean * 0.45, 0, up) + 22 * rise, bend: lerp(lean * 0.6, 2, up) + 8 * rise, side: sway, breath: br, breathAmp: 0.022, head: headOf(o, t, { nod: lerp(-lean * 0.5, 0, up) - 14 * rise, tilt: 1.5 * sway, yaw: 0 }) }, face: acting(o, t, { expr: child ? "calm" : "still" }, seed) });
    if (o.table !== undefined || true) { const s = solved(st), J = s.J; for (const S of SIDES) { const sd = sdOf(S), k = (S === "L" ? 0.06 : 0) + 0.05 * (hy(sd + 4) - 0.5), rest = within(st, S, { p: C([sd * (P.sw * 0.42) + 0.02, ty + 0.1, zT + 0.46 + k + 0.3 * ln]), aim: X([-sd * 0.86, 0, 0.5]), palm: [0, -1, 0], pose: "relax", pole: [0.85, -0.55, -0.35] }), push = within(st, S, { p: C([sd * (P.sw + 0.1), ty + 0.08, zT + 0.2]), aim: X([sd * 0.1, 0, 1]), palm: [0, -1, 0], pose: "palm", pole: [0.6, 0.1, -0.8] }), h0 = { ...hanging(st, S), pole: [0.5, -0.3, -0.8] }; void J; if (up <= 0) reach(st, S, rest.p, rest); else if (up < 0.4) go(st, S, rest, push, soft(0, 0.4, up), { arc: 0.04 }); else go(st, S, push, h0, soft(0.4, 1, up), { arc: 0.06, via: X([sd * 0.12, 0, 0.12]) }); } }
    const T = cutTable(table({ at: [C([0, 0, zT + 1.0])[0], C([0, 0, zT + 1.0])[2]], y: ty, size: [12, 2], yaw: o.yaw ?? 0 })); finish(o, t, st); if (o.after) o.after(st, t); return { people: [st], solids: [T], at: { table: C([0, ty, zT]), plate: C([0, ty, zT + 0.55]) }, up };
  } };
});
const standUp = (o) => sit({ up: 0.4, ...o });
// 27, 28   eats with a wooden spoon: bowl to mouth, once every T seconds. rattle(t) 0..1 = the girl's spoon rattles on the bowl
const eatSit = M("eatSit", true, (o) => {
  const m = sit({ ...o, tableY: o.tableY ?? (o.a.kind === "child" ? 2.45 : tableY), swing: false }), A = o.a, P = A.prop, T = o.T ?? 3.1, hs = A.headSize ?? 1, ty = o.tableY ?? (A.kind === "child" ? 2.45 : tableY);
  return { dur: T * 2, at(t) {
    const { C, X } = frame(o), f = m.at(t), st = f.people[0]; st.swing = null; const v = ((t + (o.phase ?? 0)) / T) % 1, up = val(o.hold, t, null) ?? hump(0.18, 0.46, 0.6, 0.86, v), rt = clamp(val(o.rattle, t, 0)); st.pose = { ...st.pose, bend: st.pose.bend + 7 * (1 - Math.abs(up - 0.5)) , head: headOf(o, t, { nod: 4 + 6 * up }) }; st._s = null; if (up > 0.5 && v > 0.5 && !o.quiet) st.face = { ...st.face, talk: hump(0.5, 0.58, 0.62, 0.72, v) * 0.6 };
    const s = solved(st), mouth = add(s.J.head, mv(s.Rh, mul([0.0, -0.3, 0.5], hs))), bowl = C([0, ty + 0.3, 1.02]), tip = add(L3(bowl, mouth, up), [0, 0.14 * Math.sin(Math.PI * up) + 0.012 * rt * Math.sin(t * TAU * 6.5), 0]), ax = unit(L3(X([0.62, -0.42, 0.5]), X([0.86, 0.02, -0.1]), up)), g = sub(tip, mul(ax, 0.42)), r = within(st, "R", { p: g, aim: X([0.7, 0.05, 0.5]), palm: X([0.15, -0.35, -0.9]), pose: "grip", pole: [0.85, -0.6, -0.1] }); reach(st, "R", r.p, r);
    const l = within(st, "L", { p: C([0.3 * hs, ty + 0.14, 1.0]), aim: X([-0.6, 0.05, 0.7]), palm: X([-0.7, -0.2, -0.1]), pose: "hold", pole: [0.8, -0.6, -0.3] }); reach(st, "L", l.p, l); finish(o, t, st);
    const W = { get f() { return EG.M.wood; }, get d() { return EG.M.woodD; }, get l() { return EG.M.woodL; } }; return { ...f, people: [st], solids: [...f.solids, { ...spoon({ id: "spoon", grip: r.p, axis: ax, colours: W }), by: `${A.id}.R` }], at: { ...f.at, bowl, spoon: add(r.p, mul(ax, 0.42)) } };
  } };
});
// 29   she ties her headcloth: hands up to the chin, cross, pull; at `stop` everything stands still
const tieCloth = M("tieCloth", true, (o) => {
  const m = o.stand ? null : sit({ ...o, lean: 0.05, swing: false }), A = o.a, t0 = o.t0 ?? 0.2, stop = o.stop ?? 2.4;
  return { dur: 4, at(t0_) {
    const t = Math.min(t0_, stop + 0.12 * (1 - Math.exp(-(Math.max(0, t0_ - stop)) / 0.12))), { C, X } = frame(o), f = m ? m.at(t0_) : { people: [standing(A, { t: t0_, yaw: o.yaw ?? 0, pos: C([0, 0, 0]) })], solids: [], at: {} }, st = f.people[0]; st.swing = null; const up = soft(t0, t0 + 0.8, t), tie = soft(t0 + 0.75, t0 + 1.25, t), pull = hump(t0 + 1.2, t0 + 1.55, t0 + 1.9, t0 + 2.3, t) + 0.5 * soft(t0 + 1.9, t0 + 2.4, t);
    st.cloth = up; st.pose = { ...st.pose, head: headOf(o, t0_, { nod: 7 * up - 7 * soft(stop, stop + 0.4, t0_) }) }; st._s = null; st.face = acting(o, t0_, { expr: moods(t0_, [[0, "smile"], [stop + 0.15, "puzzled"], [stop + 0.9, "heKnows"]], 0.35) }, 1);
    const s = solved(st), kn = add(s.J.head, mv(s.Rh, [0, -0.66, 0.36])); for (const S of SIDES) { const sd = sdOf(S), a = 0.17 * (1 - tie) + 0.1 + 0.22 * pull, p = add(kn, mv(s.Ru, [sd * a, 0.02 - 0.1 * pull, 0.09 + (S === "L" ? 0.03 : 0)])), r = within(st, S, { p, aim: mv(s.Ru, [-sd * 0.62, 0.72, 0.1]), palm: mv(s.Ru, [-sd * 0.25, -0.1, -0.95]), pose: "fist", pole: [0.9, -0.75, 0.1] }), h0 = m ? { p: st.hands[S].target, aim: st.hands[S].aim, palm: st.hands[S].palm, pose: "relax", pole: [0.85, -0.55, -0.2] } : { ...hanging(st, S), pole: [0.85, -0.55, -0.2] }; go(st, S, h0, r, soft(0.1 * (S === "L"), 1, up), { arc: 0, via: X([sd * 0.1, 0, 0.12]) }); }
    finish(o, t0_, st); return { ...f, people: [st], at: { ...f.at, knot: kn } };
  } };
});
// 14, 15   he holds his sister (the base's own hug of two grown-ups, from its closed hold on)
const hugBrother = (o) => { const m = MOVES.hugAdults({ ...o, gap: o.gap, cheek: o.cheek ?? 1, high: o.high ?? "L" }), t0 = o.walkIn ? 0 : 2.9; return { ...m, dur: 4, at(t) { const f = m.at(t0 + t * (o.walkIn ? 1 : 0.55) % (o.walkIn ? 99 : 2.4)), [a, b] = f.people, s = val(o.smile, t, 1); a.t = b.t = t; a.face = { blink: blinkNow(t, 21), look: [0, 0], ...(o.smile === undefined ? { expr: "moved" } : { expr: mix2("gone", "smile", s) }), ...val(o.face, t, {}) }; b.face = { blink: blinkNow(t, 1), look: [0, 0], expr: "laughs", ...val(o.faceB, t, {}) }; for (const [st, k] of [[a, "head"], [b, "headB"]]) { const h = val(o[k], t, null); if (h) { const q = st.pose.head ?? {}; st.pose = { ...st.pose, head: { nod: (q.nod ?? 0) + (h.nod ?? 0), yaw: (q.yaw ?? 0) + (h.yaw ?? 0), tilt: (q.tilt ?? 0) + (h.tilt ?? 0) } }; st._s = null; } } finish(o, t, a, b); return f; } }; };
// 16-19   a child stands (from behind); step = [t0, hh] walks that far
const standKid = M("standKid", true, (o) => { const A = o.a, P = A.prop, [ts, dist] = o.step ?? [99, 0], n = Math.max(1, Math.round(dist / (0.55 * P.hip))), Ts = n * 0.46; return { dur: ts < 50 ? ts + Ts + 1 : 4, at(t) {
  const { C } = frame(o), u = clamp((t - ts) / Ts), S0 = steps(P, 0, dist || 1e-6, n, u), sw = Math.sin(t * 0.85 + P.H), walking = u > 0 && u < 1, sh = val(o.shake, t, 0); const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: [0.02 * sw, P.hip - 0.014 - (walking ? 0.03 * Math.abs(Math.sin(u * n * Math.PI)) : 0), S0.z], ...(dist ? { feet: S0.feet } : {}), side: 0.7 * sw, bend: 2 + 2 * val(o.small, t, 0) * 4, pitch: walking ? 2 : 0, twist: val(o.twist, t, 0), breath: Math.sin(t * 2.1 + P.H), breathAmp: 0.022 + 0.02 * sh, breathSh: 0.06 * sh, head: headOf(o, t, { nod: 2, tilt: 1.2 * sw }) }, face: acting(o, t, { expr: "afraid" }, 11 + 3 * (A.kid ?? 0)) });
  for (const S of SIDES) { const s = sdOf(S) * Math.sin(u * n * Math.PI) * (walking ? 1 : 0); hang(st, S, { fwd: 0.05 + 0.16 * s, bend: 0.25, out: 0.01 }); } finish(o, t, st); return { people: [st], solids: [] };
} }; });
// 19   she looks back at us over her shoulder: eyes first, then the head, then the shoulders. back = deg, to = her side ("L" | "R")
const lookBack = (o) => { const t0 = o.t0 ?? 0.5, e = (o.to ?? "R") === "R" ? -1 : 1, B = o.deg ?? 118, u = (d) => (t) => soft(t0 + d, t0 + d + 0.6, t) * (1 - (o.end ? soft(o.end + d, o.end + d + 0.6, t) : 0)); return standKid({ ...o, twist: (t) => e * B * 0.3 * u(0.24)(t), head: (t) => { const h = val(o.head, t, {}); return { yaw: e * (B * 0.7) * u(0.12)(t) + (h.yaw ?? 0), nod: (h.nod ?? 0) - 2 * u(0.12)(t), tilt: (h.tilt ?? 0) + e * 4 * u(0.2)(t) }; }, face: (t) => ({ expr: "lookBack", look: [val(o.sideLook, t, 0.7) * (1 - 0.85 * u(0.3)(t)) * u(0)(t), 0], ...val(o.face, t, {}) }) }); };
// 20   all five in one bed, seen from its foot and half from above. f.art(cam) = the finished picture of the people, two pillows and ONE striped blanket.
//      cam: aimCam(m, 1, { x: 560, y: 830, k: 270, yaw: 0 }, { tilt: 1.05, fixed: true })
const lieBed = M("lieBed", false, (o) => {
  const [E, K0, K1, K2, G] = [o.egle, ...o.kids], y = 1.4, put_ = [[E, 0, 0, 1, "face", { yaw: -20, tilt: -10, nod: 26 }], [G, -0.98, 0.45, 14, "faceG", { yaw: 14, tilt: 8, nod: 30 }], [K2, -0.56, -0.72, 17, "face2", { yaw: 16, tilt: 9, nod: 26 }], [K1, 0.8, -0.6, 20, "face1", { yaw: -26, tilt: -8, nod: 26 }], [K0, 1.6, -0.38, 23, "face0", { yaw: 74, tilt: 6, nod: 16 }]];
  return { dur: 6, at(t) {
    const { C, yaw } = frame(o), sh = clamp(val(o.shake, t, 0)), jolt = 0.035 * sh * Math.max(0, Math.sin(t * 13)) * (0.5 + 0.5 * Math.sin(t * 2.1));
    const L = put_.map(([A, x, z, seed, key, h], i) => { const P = A.prop, hs = A.headSize ?? 1, br = Math.sin(t * (A.kid === undefined ? 1.5 : 1.9) + seed), st = { P: A, pos: C([x, y, z]), yaw, t, hands: {}, covered: true, face: acting(o, t, { expr: ["sleepy", "wideMute", "sleep", "sleep", "shake"][i], ...(i === 1 ? { blink: 0 } : {}) }, seed, key), pose: { root: [0, 0.34 + (i === 4 ? jolt : 0), P.hip - P.shoulder - 0.2], pitch: -80, bend: 16, roll: 0, twist: i === 4 ? 46 : 0, feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.2, 0.3, (P.hip - P.ankle) * 0.98 + (P.hip - P.shoulder - 0.2)], planted: false, pitch: -70 }])), hands: {}, legPole: [0.1, 1, 0.2], breath: br, breathAmp: 0.03, head: headOf(o, t, h, "head" + ["", "G", "2", "1", "0"][i]) } }; const h0 = solved({ ...st, pos: [0, 0, 0], yaw: 0, pose: { ...st.pose, breath: 0, breathSh: 0, root: [0, 0.34, st.pose.root[2]] } }).J.head; st.pos = C([x - h0[0], y + 0.62 * hs - h0[1], z - h0[2]]); const s = solved(st); for (const S of SIDES) reach(st, S, add(s.J["shoulder" + S], mv(Ry(yaw), [-sdOf(S) * 0.12, 0.1, (P.ua + P.fa) * 0.97])), { aim: mv(Ry(yaw), [0, 0, 1]), palm: [0, -1, 0], pose: "relax", pole: [0.1, 1, 0], touching: false }); return st; });
    finish(o, t, ...L); return { people: L, solids: [], art: (cam, q = {}) => bedArt(L, cam, t, jolt, q), at: { heads: L.map((st) => solved(st).J.head) } };
  } };
});
function bedArt(L, cam, t, jolt, q) {
  const { M: Q, E: Z } = EG, f = (v) => Math.round(v * 10) / 10, k = cam.k, w = Math.max(2.4, 0.017 * k), info = (st, i) => { const s = solved(st), hs = st.P.headSize ?? 1, c = cam.px(add(s.J.head, mv(s.Rh, [0, -0.5 * hs, 0.24 * hs]))), h = cam.px(s.J.head); return { x: lerp(h[0], c[0], 0.6), y: c[1], hx: h[0], hy: h[1], w: (i === 0 ? 0.92 : 0.74) * k, a: (i === 0 ? 0.34 : 0.27) * k + (i === 4 ? jolt * 1.6 * k : 0) + 0.018 * k * Math.sin(t * (i ? 1.9 : 1.5) + [1, 14, 17, 20, 23][i]), up: i === 4 ? 0.34 * k : i === 0 ? 0.14 * k : 0.05 * k }; }, I = L.map(info), dd = (P) => P.map((p) => `${f(p[0])} ${f(p[1])}`).join("L");
  const pillow = (cx, cy, hw, hh, r) => { const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.62; const x = Math.sign(c) * Math.abs(c) ** e * hw, y = Math.sign(s) * Math.abs(s) ** e * hh * (1 - 0.12 * Math.cos(a * 2)); P.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); } return EG.smoothPath(P, true); };
  const pil = (d, d2) => `<path d="${d}" fill="${Q.linen}" stroke="${Z.ink}" stroke-width="${f(w * 2)}" paint-order="stroke"/><path d="${d2}" fill="${EG.mix(Q.linen, Q.stripeA, 0.5)}" opacity=".55"/>`;
  const sheet = (R, x0, x1, openR) => {
    const hill = (x) => Math.max(0, ...R.map((e) => { const d = (x - e.x) / e.w; return e.a * Math.sqrt(Math.max(0, 1 - d * d)) / (0.3 * k); })), top = (x) => { let y = 0, W = 0; for (const e of R) { const g = Math.exp(-(((x - e.x) / (0.42 * k)) ** 2)) + 1e-5; y += g * (e.y - e.up + 0.1 * k); W += g; } return y / W + 0.17 * k * (1 - Math.min(1, hill(x))); }, yB = Math.max(...I.map((e) => e.y)) + 4.6 * k, N = Math.round((x1 - x0) / (0.075 * k)), at = (x, v) => { const y0 = top(x), y = lerp(y0, yB, v); return [x + 0.02 * k * Math.sin(v * 9 + x / k * 2), y - 0.2 * k * (hill(x) - 0.4) * Math.min(1, v * 9)]; }, row = (v) => Array.from({ length: N + 1 }, (_, i) => at(lerp(x0, x1, i / N), v)), col = (x, a, b, n = 9) => Array.from({ length: n }, (_, i) => at(x, lerp(a, b, i / (n - 1)))), id = EG.uid("bk"), d = `M${dd(row(0))}L${dd(col(x1, 0, 1))}L${dd(row(1).reverse())}L${dd(col(x0, 1, 0))}Z`;
    let g = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="M${dd(openR ? [...col(x0, 1, 0), ...row(0)] : [...col(x0, 1, 0), ...row(0), ...col(x1, 0, 1)])}" fill="none" stroke="${Z.ink}" stroke-width="${f(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${Q.stripeA}"/><g clip-path="url(#${id})">`;
    const B = 0.105; for (let j = 0; j * B < 1; j++) { const a = 0.045 + j * B; g += `<path d="M${dd(row(a))}L${dd(row(a + 0.042).reverse())}Z" fill="${Q.stripeB}"/><path d="M${dd(row(a + 0.062))}L${dd(row(a + 0.076).reverse())}Z" fill="${Q.stripeC}"/>`; }
    // shade on the side of every hill away from the window, and folds that run down from the valleys
    const S = R.slice().sort((a, b) => a.x - b.x); let sh = "", fo = ""; for (const e of S) { const P1 = [], P2 = []; for (let i = 0; i <= 10; i++) { const v = i / 10; P1.push(at(e.x - e.w * 1.02, v)); P2.push(at(e.x - e.w * lerp(0.62, 0.8, Math.abs(Math.sin(v * 5 + e.x))), v)); } sh += `M${dd(P1)}L${dd(P2.reverse())}Z`; for (const [dx, a, b] of [[-0.98, 0.02, 0.5], [-0.86, 0.05, 0.22], [0.95, 0.03, 0.34], [0.12, 0.012, 0.06], [-0.2, 0.012, 0.05]]) fo += taperD(col(e.x + dx * e.w, a, b, 8), w * 0.7); }
    g += `<path d="${sh}" fill="${EG.mix(Q.stripeC, Z.ink, 0.45)}" opacity=".34"/><path d="${fo}" fill="${Z.ink}" opacity=".8"/></g>`; if (openR) g += `<path d="${taperD(col(x1, 0, 1, 12), w)}" fill="${Z.ink}"/>`;
    return g + `<path d="M${dd(row(0))}L${dd(row(0.03).reverse())}Z" fill="${Q.linen}" stroke="${Z.ink}" stroke-width="${f(w * 1.2)}" stroke-linejoin="round" paint-order="stroke"/>`; };
  const [e, g, k2, k1, k0] = I, ppl = (list) => draw({ people: list, solids: [] }, cam, q).svg;
  return pil(pillow((k2.hx + k0.hx) / 2 + 0.1 * k, Math.min(k1.hy, k2.hy) + 0.02 * k, 1.75 * k, 0.72 * k, 0.03), pillow((k2.hx + k0.hx) / 2 + 0.1 * k, Math.min(k1.hy, k2.hy) + 0.36 * k, 1.5 * k, 0.3 * k, 0.03)) + ppl([L[3], L[2], L[4]]) + sheet([k2, k1, k0], g.x - 0.9 * k, k0.x + 0.95 * k) + pil(pillow((e.hx + g.hx) / 2 - 0.02 * k, (e.hy + g.hy) / 2 + 0.06 * k, 1.12 * k, 0.6 * k, -0.24), pillow((e.hx + g.hx) / 2, (e.hy + g.hy) / 2 + 0.34 * k, 0.95 * k, 0.26 * k, -0.24)) + ppl([L[1], L[0]]) + sheet([g, e], g.x - 0.92 * k, e.x + 0.93 * k, true);
}
const taperD = (P, w) => { const n = P.length, a = [], b = []; P.forEach((p, i) => { const q = P[Math.min(n - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, r = w * Math.sin(Math.PI * (0.12 + 0.88 * i / (n - 1))) ** 0.7; a.push([p[0] - dy / l * r, p[1] + dx / l * r]); b.push([p[0] + dy / l * r, p[1] - dx / l * r]); }); const g = (v) => Math.round(v * 10) / 10; return `M${[...a, ...b.reverse()].map((p) => `${g(p[0])} ${g(p[1])}`).join("L")}Z`; };
// ================================================================== outside
// 22   walks with the scythe over his right shoulder; the same ph for all = in step
const walkScythe = M("walkScythe", true, (o) => { const A = o.a, P = A.prop, T = o.T ?? 1.12; return { dur: T * 2, speed: (o.stride ?? 1.18) * (P.hip - P.ankle) / T, at(t) {
  const { C, X } = frame(o), ph = (o.ph ?? 0) + t / T, q = walkPose(A, ph, { stride: o.stride ?? 1.18 }), i = o.i ?? 0, e = (z) => EG.hash(i * 7 + z) - 0.5; const st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: q.root, feet: q.feet, roll: q.roll, pitch: 4 + 2 * e(1), bend: 4 + 3 * e(2), twist: q.twist * 0.6, legPole: [0.1, -0.3, 1], breath: Math.sin(t * 2.2 + i), breathAmp: 0.02, head: headOf(o, t, { yaw: -q.twist * 0.5, nod: 3 + 1.2 * Math.cos(TAU * 2 * ph) + 6 * e(3), tilt: 3 * e(4) }) }, face: acting(o, t, { expr: "still" }, A.men?.seed ?? 3) });
  const s = solved(st), B = (v) => mv(s.Ru, v), G = add(s.J.shoulderR, B([0.02, -0.42, 0.62])), ax = unit(B([-0.06 + 0.05 * e(5), 0.78, -0.62 + 0.1 * e(6)])), r = within(st, "R", { p: G, aim: B([0.35, 0.7, 0.35]), palm: B([0.4, 0.1, -0.9]), pose: "grip", pole: [0.65, -0.95, 0.05] }); reach(st, "R", r.p, r); const c = -Math.cos(TAU * (ph - 0.05)), l = P.ua + P.fa; hang(st, "L", { fwd: l * (0.09 + 0.22 * c), bend: 0.25 + 0.5 * clamp(c), out: 0.02 });
  finish(o, t, st); return { people: [st], solids: o.scythe === false ? [] : [scytheIn({ grip: r.p, axis: ax, by: `${A.id}.R`, i, t, wet: val(o.wetBlade, t, 0), far: o.far, side: o.bladeSide ?? -1 })], ph, at: { grip: r.p, axis: ax, ph } };
} }; });
// 30   she runs, the smallest pulled along by the hand
const runDown = M("runDown", true, (o) => { const { a, b } = o, pa = a.prop, T = o.T ?? 0.66, v = 1.5 * (pa.hip - pa.ankle) / T, Tb = b ? Math.min(T * 0.7, 1.85 * (b.prop.hip - b.prop.ankle) / v) : T; return { dur: T * 4, speed: v, at(t) {
  const { yaw, C, X } = frame(o), one = (Q, ph, x, z, seed, key, hk, lean) => { const p = Q.prop, ll = p.hip - p.ankle, q = walkPose(Q, ph, { stride: Math.min(1.9, v * (Q === a ? T : Tb) / ll), w: 1 }), fl = Math.abs(Math.sin(TAU * ph)), ft = Object.fromEntries(SIDES.map((S) => { const f = q.feet[S]; return [S, { ...f, ball: [f.ball[0], f.ball[1] * 1.8, f.ball[2]], planted: false }]; })); return standing(Q, { t, yaw, pos: C([x, 0, z]), face: acting(o, t, { expr: Q === a ? "runs" : "afraid" }, seed, key), pose: { root: [q.root[0], q.root[1] - 0.05 + 0.1 * fl, 0], feet: ft, roll: q.roll, twist: q.twist * 1.7, pitch: lean, bend: 6, legPole: [0.1, -0.2, 1], breath: Math.sin(t * 5 + seed), breathAmp: 0.03, head: headOf(o, t, { yaw: -q.twist, nod: -9 + 3 * fl }, hk) } }); };
  const A = one(a, t / T, 0, 0, 1, "face", "head", 11), L = [A], solo = !b; for (const S of SIDES) { const s = -sdOf(S) * Math.cos(TAU * (t / T - 0.05)), l = pa.ua + pa.fa; hang(A, S, { fwd: l * (0.1 + 0.42 * s), bend: 0.7, out: 0.2 }); }
  if (!solo) { const B = one(b, t / Tb + 0.2, 1.62, -0.95, 14, "faceB", "headB", 9), pb = b.prop; { const s = -Math.cos(TAU * (t / Tb + 0.15)), l = pb.ua + pb.fa; hang(B, "L", { fwd: l * (0.1 + 0.4 * s), bend: 0.9, out: 0.14 }); } const sa = solved(A).J.shoulderL, sb = solved(B).J.shoulderR, m = L3(sa, sb, 0.6), h = [m[0], Math.min(m[1], sb[1] + 0.1) - 0.45, m[2]], r = within(A, "L", { p: h, aim: X([0.35, -0.45, -0.85]), palm: X([0.6, 0.2, 0.5]), pose: "grip", pole: [0.7, -0.3, -0.5] }), q = within(B, "R", { p: add(r.p, X([0, 0.05, 0])), aim: X([-0.3, 0.2, 0.9]), palm: X([-0.4, -0.6, 0]), pose: "relax", pole: [0.5, -0.7, -0.3] }); reach(A, "L", r.p, r); reach(B, "R", q.p, q); L.push(B); }
  finish(o, t, ...L); return { people: L, solids: [], at: { held: L[1] ? solved(L[1]).J.wristR : null } };
} }; });
// 11   jumps for joy, both arms up; every child its own beat
const jump = M("jump", true, (o) => { const A = o.a, P = A.prop, T = o.T ?? 0.78 + 0.05 * (A.kid ?? 0), t0 = o.t0 ?? 0; return { dur: T * 4, at(t) {
  const { C, X } = frame(o), on = soft(t0, t0 + 0.25, t), v = (((t - t0) / T) % 1 + 1) % 1, air = v > 0.36 && v < 0.86 ? Math.sin(Math.PI * (v - 0.36) / 0.5) : 0, dip = (v <= 0.36 ? Math.sin(Math.PI * v / 0.36) : v >= 0.86 ? 0.5 * Math.sin(Math.PI * (v - 0.86) / 0.14) : 0), h = 0.62 * air * on, d = 0.26 * dip * on; void X;
  const ft = Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * (1.25 + 0.6 * air * on), h * 1.05, 0.47 * P.foot - 0.22 * air * on * (S === "L" ? 1 : 0.35)], pitch: 40 * air * on, planted: air === 0, yaw: sdOf(S) * 12 }])), st = standing(A, { t, yaw: o.yaw ?? 0, pos: C([0, 0, 0]), pose: { root: [0, P.hip - 0.02 - d + h, -0.4 * d], feet: ft, legPole: [0.35, -0.1, 1], pitch: 12 * d / 0.26 - 4 * air * on, bend: 8 * d / 0.26 - 5 * air * on, side: 2 * Math.sin(t * 3 + (A.kid ?? 0)), breath: Math.sin(t * 4), breathAmp: 0.02, head: headOf(o, t, { nod: -10 * air * on, tilt: 3 * Math.sin(t * 2.6 + (A.kid ?? 0)) }) }, face: acting(o, t, { expr: "joy" }, 11 + 3 * (A.kid ?? 0)) }), s = solved(st);
  for (const S of SIDES) { const sd = sdOf(S), w = 0.5 + 0.5 * air, up = within(st, S, { p: add(s.J["shoulder" + S], X([sd * (0.4 + 0.08 * (1 - w)), lerp(0.74, 0.98, w), 0.2])), aim: X([sd * 0.25, 0.96, 0.1]), palm: X([-sd * 0.3, 0, 0.9]), pose: "palm", pole: [0.95, 0.1, 0.15] }); go(st, S, { ...hanging(st, S, { bend: 0.6 }), pole: [0.95, -0.2, 0] }, up, soft(t0, t0 + 0.42, t), { via: X([sd * 0.5, 0, 0.25]) }); } finish(o, t, st); return { people: [st], solids: [] };
} }; });
export const EMV = { call, forehead, sitHug, fingerLips, count, rider, lieDune, sit, standUp, eatSit, tieCloth, hugBrother, standKid, lookBack, lieBed, walkScythe, runDown, jump };
void elbowOn;
