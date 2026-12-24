// Movement base: THE MOVES OF WAKE THE DEAD (draug). Built from joints and contacts like moves.mjs; tuned for Ola, Liv and Grandma of people/draug.mjs. P1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { DR_MOVES, rideTurn } from "./folklore/base/moves-draug.mjs";   import { makeOla, makeLiv, makeGrandma, putAt, camAt, fromScreen, hhOf } from "./folklore/base/people/draug.mjs";
//   const m = DR_MOVES.piggyback({ a: makeOla({ cap: false, vest: false }), b: makeLiv({ feet: "sock" }) });   once, outside the frame
//   per frame:  const f = m.at(t), q = DP.at(cam, x, 0, z), r = putAt(f, { x: q.x, y: q.y, m: q.m, yaw });   svg += r.svg;   r.at.<name> = contact points on the screen
//   People stand still at their spot (x, z of the plan = the floor point between the feet); o.travel: true lets a walking move really walk (f.track = where they are).  m.dur = seconds, m.view = the yaw it was made for.
//   Any option marked ~ may be a number or a function t -> number.  Points [X, Y, Z] are hh (hhOf(metres)) in the move's own floor frame: x to THEIR left, y up, z in front of them.  A point you only know on the screen: fromScreen({ x, y, m, yaw }, [px, py], z).
//   o.face / o.faceB = { expr, look, talk, blink, .. } over the acting of the move, or a function t -> the same.  f.people = [a, b].  Things other files draw come in as art: (p) => svg with p = { x, y, k, cam, .. }; left out = a plain stand-in.
//
//   piggyback (1, 2, 13-17)  { a: ola, b: liv, mode: "run" | "walk" | "stand" | "climb" | "fall" | "grab", look~: 0 cheek on his shoulder .. 1 looks back as far as she can, side: "L" | "R" = over which shoulder HE HAS her head (L = screen right when he runs at us; running to screen right take "R", to screen left "L": then her face is on our side),
//                              fear~ 0..1, shout~ 0..1 (he shouts down at the snow), wet~ 0..1 (trousers and coat wet up to there), beat: seconds of one double step (0.62), phase, lean~ (more degrees forward) }
//        climb (16)          u~ 0..1 over the wall, wall: { h: hh (3.86 = 1.0 m), t: hh, y0: ground on his side, y1: ground behind it }. He comes along +z, the wall's middle is z = 0.  at: top (his hand on the stones), knee.  u 0-.25 hand on the wall, .25-.5 up, .5-.68 on top, .68-.88 down, 1 = he runs on
//        fall                u~ 0..1 down onto both knees, one hand in the snow, she stays on; seen from the front or the side (yaw -110 .. 110).  at: knees, hand
//        grab (15)           grab: [X, Y, Z] = her ankle in the claw, S: "R", pull~ 0..1 (he strains), free~ 0..1 (the boot came off: the leg snaps back to him).  at: ankle, foot, boot (its middle), bootDir
//        at always: headB (her head), cap (top of it), cheek, handsNeck, bootL, bootR, his heels
//   crouch    (19, 20)  { a, b, u~: 0 stands .. 1 down, away~: 0..1 lean away from the point claw, claw: [X, Y, Z], look~: -1..1 }   he squats, she sits between his knees, his arms round her; seen from the front, yaw -50 .. 50.  at: heads, claw
//   holdBowl  (6, 7, 9, 10) { a: liv, walk: false, lift~: 0..1, to: [X, Y, Z] = who it is held up to, look~ (nod up), bowl: art }   both mittens round the bowl.  at: bowl (bottom, middle), rim, steam, handL, handR
//   dragged   (11)      { a: liv, hold: [X, Y, Z] = mitten and bowl inside the big hand, slide~ 0..1, bowl: art | false }   she is pulled along +z, leans back, the heels slide.  at: grip, wrist, bowl, bootL, bootR
//   rush      (11, 12)  { a: ola, from: hh behind his spot, bowl0: [X, Y, Z] = where he snatches it, target: [X, Y, Z], t0: arrives 0.35, t1: throws 0.62, bowl: art }   at: bowl, tilt (deg), rim, hands; f.flies = seconds since the porridge left (< 0 = still in)
//   spoonFalls (8)      { a: ola, drop: 0.5, up: 0.8, seat, table: true, spoon: art }   at: spoon { x, y }, spoonTilt (deg), seat
//   behindMe  (22)      { a: ola, b: liv, push: 0.45 }   steps before her, arms wide; she looks out beside him.  at: handL, handR
//   watch     (24)      { a: ola, b: liv (cap: false, coat: false), start: [t, ..] = the hammer blows, straw: true }   he sits, her hand in both of his; seen from the front, yaw -25 .. 25; she sleeps under the blanket, the sock looks out.  at: hands, sock
//   wakeHim   (26)      { a: ola, b: liv, at: 0.45 }   he lies beside the empty straw, starts up; she stands over him; yaw -25 .. 25.  at: empty
//   pushLid   (27)      { a: ola, lid: [X, Y, Z] = the middle of the edge he pushes, way: hh it slides, u~ 0..1 }   at: edge (it moves), handL, handR
//   spoonGrave (27)     { a: liv, spot: [X, Y, Z], lay: 0.9, spoon: art }   goes down, lays the spoon, looks at it.  at: spoon, tip
//   count     (28)      { a: liv, beats: [t, ..], target: (i) => [X, Y, Z], up: t }   walks sideways past the crosses, one point per beat; at `up` she looks up and stops.  at: tip
//   standLid  (29, 30)  { a: ola, u~: 0 it leans at the wall / lies .. 1 upright beside him, side: "R", w: hh, h: 5.6, smile~: 1 proud .. 0 the smile is dead, lid: art }   at: lidFoot, lidTop, lidTilt (deg), hand
//   pointUp   (30)      { a: liv, target: [X, Y, Z], go: 0.15, jump: true }   points, laughs, hops.  at: tip
//   headTurn  (31)      { a: ola, u~: 0..1, side: "L" | "R" }   the eyes go first, then the head, then the shoulder.  at: shoulder
//   warn      (4)       { a: grandma, up: 0.35 (the finger rises), beats: [t, ..] }   sits or stands at the table.  at: tip
//   atWindow  (25)      { a: grandma, turn: 1.35 (she looks round), shake~ }   a candle in her hand.  at: flame, candle
// ===================================================================
import { add, sub, mul, unit, len, dot, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within, blob, chainHulls, ellipsoid, hull } from "./figure.mjs";
import { standing, seatOf } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach, steps } from "./moves.mjs";
import { walker, kneelTall } from "./moves-pair.mjs";
import { walkPose, run as baseRun } from "./moves-ground.mjs";
import { place, hump, mouthOf, seated, restArm, inHand, blanket as baseBlanket } from "./moves-things.mjs";
import { wake as baseWake } from "./moves-work.mjs";
import { swinging } from "./swing.mjs";
import { stool } from "./solids.mjs";
import { spoon as spoonThing, cup as cupThing, candleIn, WOOD } from "./things.mjs";
import * as DR from "../../legend-dr2-look.mjs";
import { taperLine, lineW, INK, f1 } from "./limbs.mjs";
const { M } = DR, TAU = Math.PI * 2, D2R = Math.PI / 180, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" }, SIDES = ["L", "R"], L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const val = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d), J = (st) => solved(st).J, W = (st, v) => mv(Ry(st.yaw), v), Hp = (st, v) => { const s = solved(st); return add(s.J.head, mv(s.Rh, mul(v, st.P.headSize ?? 1))); };
const drift = (t, s) => 0.6 * Math.sin(t * 0.9 + s) + 0.4 * Math.sin(t * 1.7 + 2.1 * s), poly = (P) => `M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`;
const faceOf = (o, k, t, seed, act) => { const f = o[k], g = typeof f === "function" ? f(t) : f ?? {}; return { look: [0, 0], ...act, ...g, blink: g.blink ?? (act?.awake ? 0 : 1) * Math.max(blinkAt(t, seed), act?.blink ?? 0) }; };
const go = (st, S, A, B, u, o) => { const r = B.free === false ? B : within(st, S, B); if (u <= 0) reach(st, S, A.p, A); else if (u < 1) blendReach(st, S, A, r, u, { arc: 0, ...o }); else reach(st, S, r.p, r); };
const hold = (st, S, r) => { const q = within(st, S, r); reach(st, S, q.p, q); return q; };
const rootOf = (P, y = 0, x = 0, z = 0) => [x, P.hip - 0.014 + y, z];
const feetAt = (P, w, z = 0, o = {}) => Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * w, 0, z + 0.47 * P.foot + (o.step ? sdOf(S) * o.step : 0)], yaw: sdOf(S) * (o.yaw ?? 10), planted: true, pitch: o.pitch ?? 0 }]));
const move = (id, view, at, q = {}) => ({ id, view, fast: true, dur: q.dur ?? 4, ...q, at });
// the ball of a foot whose ankle shall be at p (figure frame)
const ballFor = (P, p, pitch, yaw = 0) => { const a = pitch * D2R, c = Math.cos(a), s = Math.sin(a), f = -0.47 * P.foot * c + P.ankle * s, h = 0.47 * P.foot * s + P.ankle * c, y = yaw * D2R; return [p[0] - Math.sin(y) * f, p[1] - h, p[2] - Math.cos(y) * f]; };
const art = (fn, base, k) => (fn ? { ...base, svg: (cam) => fn({ ...k(cam), cam }) } : base);

// ================================================================= the piggyback
const RUNS = new Map();
function runner(a, t, o) {   // the run of the base, on the spot; one double step = o.beat s
  let R = RUNS.get(a); if (!R) RUNS.set(a, (R = { m: baseRun({ a, dist: 60, style: "run", out: 0.16 }) })); if (!R.T) { const L = R.m.steps.filter((q) => q.foot === "L"); R.T = (L.at(-2).t - L[1].t) / (L.length - 3); R.t0 = L[1].t; R.v = (L.at(-2).x - L[1].x) / (L.at(-2).t - L[1].t); }
  const B = o.beat ?? 0.62, ph = ((((t / B + (o.phase ?? 0)) % 1) + 1) % 1), f = R.m.at(R.t0 + (1 + ph) * R.T).people[0]; return { pose: f.pose, ph, v: R.v * R.T / B };
}
// she sits on his back: b's state from a's.  R = { side, look, fear, bounce, slide }
function rider(A, b, t, R) {
  const s = solved(A), P = b.prop, g = R.side === "R" ? -1 : 1, up = mv(s.Ru, [0, 1, 0]), back = add(s.J.pelvis, mul(L3(mv(s.Rl, [0, 1, 0]), up, 0.4), 0.62 + (R.up ?? 0))), dz = -0.6, seat = add(back, add(mv(s.Rl, [g * 0.13, 0, dz]), [0, (R.bounce ?? 0), 0]));
  const l = mv(Ry(-A.yaw), up), lean = Math.atan2(l[2], l[1]) / D2R, roll = Math.atan2(l[0], l[1]) / D2R, lk = R.look, st = { P: b.ride ? (b._ride ??= b.ride()) : b, yaw: A.yaw, t, face: R.face, hands: {}, miss: {} }, rt = [0, P.hip, 0];
  st.pos = sub(seat, rt); const tw = -g * -26 * lk;
  st.pose = { root: rt, pitch: lean * 0.62 + 4, bend: lean * 0.3 + 1, side: roll + g * (9 + 3 * lk), twist: tw, roll: 0, hands: {}, feet: {}, legPoles: {}, head: { yaw: g * lerp(R.rest ?? -12, 74, lk), nod: lerp(9, -2, lk) + (R.nod ?? 0), tilt: lerp(-g * 5, g * 5, lk) }, breath: Math.sin(t * 4.2), breathAmp: 0.02 };
  void tw; const inv = Ry(-A.yaw), sJ = (p) => sub(mv(inv, sub(p, st.pos)), [0, 0, 0]);
  for (const S of SIDES) { const sd = sdOf(S), hip = add(rt, [sd * P.hw, 0, 0]), ch = R.leg?.[S], kick = R.kick ?? 0, kd = unit([sd * 0.76, 0.04 * kick, 0.66]), kn = add(hip, mul(kd, P.thigh * 0.995)), an = ch ? sJ(ch.ankle) : add(kn, mul(unit([sd * 0.05, -1, -0.12 + 0.2 * kick * sd]), P.shin * 0.99)), pt = ch ? ch.pitch : 24, yw = ch ? 0 : sd * 18;
    st.pose.legPoles[S] = ch ? L3([sd * 0.8, -0.3, 1.2], [sd * 0.3, -1, 0.3], ch.u) : mul(kd, 3); st.pose.feet[S] = { ball: ballFor(P, an, pt, yw), pitch: pt, planted: false, yaw: yw }; }
  st._s = null; return st;
}
// her arms: over his shoulders, the mittens meet on his breastbone
function roundNeck(A, B, g, tuck = 0) {
  const s = solved(A), pts = {}; for (const S of SIDES) { const sd = sdOf(S), top = S === "L", p = add(s.J.chest, mv(s.Ru, [sd * 0.1 + g * 0.03 + (sd === g ? 0 : g * 0.14 * tuck), (top ? 0.08 : -0.03) + 0.1 * tuck, 0.45])), r = { p, aim: mv(s.Ru, [-sd * 0.82, -0.5, 0.06]), palm: mv(s.Ru, [0, 0, -1]), pose: "chest", pole: sd === g ? [0.9, 0.55, 0.1] : [lerp(1, 0.2, tuck), lerp(0.4, 1.1, tuck), 0.1] }, q = within(B, S, r, 0.98); reach(B, S, q.p, q); pts[S] = q.p; } return L3(pts.L, pts.R, 0.5);
}
// his arms: under her knees, the hands close round them from below
function holdLegs(A, B, only, pole, g = 1) {
  const j = J(B), out = {}; for (const S of only) { const sd = sdOf(S), k = j["knee" + S], h = j["hip" + S], p = add(L3(k, h, 0.3), W(A, [sd * (sd === g ? 0.13 : 0.19), -0.15, 0.03])), r = { p, aim: W(A, [-sd * 0.3, 0.3, 0.9]), palm: W(A, [-sd * 0.5, 0.85, 0]), pose: "hold", pole: pole ?? [0.45, -0.3, -1] }, q = within(A, S, r, 0.985); reach(A, S, q.p, q); out[S] = q.p; } return out;
}
export const rideTurn = (u) => soft(0, 1, u);
function piggyback(o) {
  const { a, b } = o, pa = a.prop, mode = o.mode ?? "run", side = o.side ?? "L", g = side === "R" ? -1 : 1, wall = { h: 3.86, t: 2.3, y0: 0, y1: 0, ...(o.wall ?? {}) }, OP = { run: 34, walk: 34, climb: 60, grab: 70 };
  const act = (t) => { const fear = val(o.fear, t, 0.8), sh = clamp(val(o.shout, t, 0)), look = clamp(val(o.look, t, 1)); return { fear, sh, look }; };
  const faces = (t, A2) => ({ fa: faceOf(o, "face", t, 2, { expr: A2.sh > 0 ? { from: { name: "runFear" }, to: "shout", u: A2.sh } : { from: "calm", to: "runFear", u: clamp(0.4 + A2.fear * 0.6) }, look: [0, 0.1 + 0.6 * A2.sh], talk: 0 }), fb: faceOf(o, "faceB", t, 5, { expr: { from: "curious", to: "back", u: clamp(A2.fear) }, look: [0, 0] }) });
  const body = {
    run(t, A2) { const R = runner(a, t, o), le = 5 + val(o.lean, t, 0), q = R.pose, st = standing(a, { t, yaw: 0, pos: [0, 0, 0], pose: { ...q, hands: {}, pitch: q.pitch + le * 0.6, bend: q.bend + le * 0.5 + 4, twist: q.twist * 0.45, root: add(q.root, [0, -0.09, 0]), head: { ...q.head, yaw: 0, nod: q.head.nod - le * 0.35 - 2 + 17 * A2.sh, tilt: -g * 8 + q.head.tilt } } }); const late = runner(a, t - 0.06, o).pose; return { st, R: { bounce: clamp((late.root[1] - q.root[1]) * 0.55, -0.12, 0.12), kick: Math.sin(TAU * 2 * R.ph) * 0.5 }, speed: R.v }; },
    walk(t, A2) { const T = o.beat ?? 1.05, L = pa.hip - pa.ankle, S = 1.0 * L, st = walker(a, t / T + (o.phase ?? 0), { S, t, yaw: 0, pos: [0, 0, 0], pitch: 7 + val(o.lean, t, 0), bend: 7, tw: 0.4, nod: -5 + 15 * A2.sh, tilt: -g * 8, shift: [0, -0.05, 0] }); return { st, R: { kick: 0.4 * Math.sin(TAU * t / T) }, speed: S / T }; },
    stand(t, A2) { const br = Math.sin(t * 5), st = standing(a, { t, stance: pa.hw * 1.7, pose: { root: rootOf(pa, -0.07 + 0.012 * br, 0.03 * drift(t, 2), 0), pitch: 8 + val(o.lean, t, 0), bend: 7, breath: br, breathAmp: 0.03, head: { nod: -5 + 15 * A2.sh, tilt: -g * 8, yaw: 0 } } }); return { st, R: { kick: 0.1 * drift(t, 4) } }; },
    grab(t, A2) {   // he pulls against the claw: long stride, almost lying in the air; her leg goes back straight to the point
      const pu = clamp(val(o.pull, t, 1)), fr = clamp(val(o.free, t, 0)), sr = Math.sin(t * 5.2), jerk = 0.05 * Math.max(0, sr) * pu * (1 - fr), ln = lerp(15, 27, pu) - 8 * fr, st = standing(a, { t, pose: { root: rootOf(pa, -0.36 * pu - 0.06, 0, 0.12 + jerk + 0.5 * fr), pitch: ln * 0.75, bend: ln * 0.5 + 3 * jerk * 10, side: -g * 2, feet: { L: { ball: [0.26, 0, 1.0 + 0.47 * pa.foot + 0.25 * fr], planted: fr <= 0 || fr >= 1, yaw: 6, pitch: 0 }, R: { ball: [-0.26, 0, -1.05 + 0.5 * fr], planted: fr <= 0 || fr >= 1, yaw: -8, pitch: 38 } }, legPole: [0.1, -0.2, 1], breath: sr, breathAmp: 0.03, head: { nod: -ln * 0.75 + 6, tilt: -g * 8, yaw: 0 } } });
      const S = o.S ?? "R", sd = sdOf(S), p = o.grab ?? [sd * 0.75, 1.75, -2.35]; return { st, R: { kick: 0.2 * sr, up: 0.14 }, grab: { S, p, fr, pu } }; },
    fall(t, A2) {
      const u = clamp(val(o.u, t, t / 0.7)), K = kneelTall(pa, 10, 1.7), d = soft(0, 0.85, u), hit = hump((u - 0.8) / 0.3) * (u > 0.8 ? 1 : 0), S0 = feetAt(pa, pa.hw * 1.3), feet = {}, legPoles = {}; const ln = lerp(10, 60, d) + 5 * hit;
      for (const S of SIDES) { const lag = S === "R" ? 0 : 0.1, v = soft(lag, 0.8 + lag, u), k = K.feet[S], s0 = S0[S]; feet[S] = { ball: [lerp(s0.ball[0], k.ball[0], v), 0, lerp(s0.ball[2] - 0.25 * (S === "R" ? 1 : -1) * (1 - v), k.ball[2] + 0.35, v)], pitch: lerp(S === "R" ? 24 : 4, k.pitch, v), planted: v <= 0 || v >= 1, yaw: 0 }; legPoles[S] = L3([sdOf(S) * 0.2, -0.3, 1], add(K.legPoles[S], [0, 0, 0.3]), v); }
      const st = standing(a, { t, pose: { root: [0, lerp(pa.hip - 0.08, K.root[1] - 0.3 - 0.05 * hit, d), lerp(0, K.root[2] + 0.35, d)], feet, legPoles, pitch: ln * 0.6, bend: ln * 0.75, breath: Math.sin(t * 5), breathAmp: 0.03, head: { nod: -42 * d + 12 * hit - 2 + 15 * A2.sh, tilt: -g * 8 } } }); return { st, R: { bounce: -0.07 * hit, up: 0.05 * d, nod: 6 * hit }, one: true, hs: soft(0.45, 0.85, u) }; },
    climb(t, A2) {
      const u = clamp(val(o.u, t, t / 1.4)), h = wall.h, T = wall.t / 2, F = pa.foot, KEYS = [   // u, root [y, z], lean, foot L [y, z, pitch], foot R [y, z, pitch], hand on the stones
        [0, 2.5, -T - 1.0, 14, wall.y0, -T - 0.6, 0, wall.y0, -T - 1.45, 24, 0], [0.1, 2.3, -T - 0.8, 26, wall.y0 + 0.75, -T - 0.52, 12, wall.y0, -T - 1.15, 14, 0.7], [0.28, 3.45, -T - 0.5, 46, h, -T + 0.4, 8, wall.y0 + 0.25, -T - 0.95, 40, 1], [0.42, h + 0.92, -T + 0.05, 60, h, -T + 0.42, 0, h - 1.5, -T - 0.7, 48, 1],
        [0.55, h + 1.12, -0.12, 48, h, -T + 0.45, 10, h + 0.25, -0.3, 20, 0.55], [0.66, h + 1.0, T * 0.55, 34, h + 0.2, T * 0.45, 24, h, T - 0.45, 6, 0], [0.77, wall.y1 + 3.4, T + 0.3, 18, wall.y1 + 1.1, T + 0.8, 14, h, T - 0.42, 34, 0], [0.89, wall.y1 + 2.1, T + 0.85, 20, wall.y1, T + 1.1, 0, wall.y1 + 1.2, T + 0.45, 34, 0], [1, wall.y1 + 2.5, T + 1.3, 15, wall.y1, T + 1.1, 4, wall.y1 + 0.35, T + 1.4, 20, 0]];
      let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++; const n = KEYS.length, x = clamp((u - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0])), at = (c) => { const v = (j) => KEYS[clamp(j, 0, n - 1)], T0 = (j) => (j <= 0 || j >= n - 1 ? 0 : (() => { const a1 = (v(j)[c] - v(j - 1)[c]) / (v(j)[0] - v(j - 1)[0]), b1 = (v(j + 1)[c] - v(j)[c]) / (v(j + 1)[0] - v(j)[0]); return a1 * b1 <= 0 ? 0 : 2 * a1 * b1 / (a1 + b1); })()), D = v(i + 1)[0] - v(i)[0], x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * v(i)[c] + (x3 - 2 * x2 + x) * D * T0(i) + (-2 * x3 + 3 * x2) * v(i + 1)[c] + (x3 - x2) * D * T0(i + 1); };
      const ln = at(3), feet = { L: [4, 5, 6], R: [7, 8, 9] }, fe = {}; for (const S of SIDES) { const [y, z, p] = feet[S].map(at), still = Math.abs(y - h) < 0.01 || Math.abs(y - (z < 0 ? wall.y0 : wall.y1)) < 0.01; fe[S] = { ball: [sdOf(S) * (0.26 + 0.05 * hump(u)), y, z + 0.47 * F], pitch: p, planted: false, flat: still, yaw: sdOf(S) * 6 }; }
      const st = standing(a, { t, pose: { root: [0.05 * g * hump(u), at(1), at(2)], feet: fe, pitch: ln * 0.55, bend: ln * 0.6, legPole: [0.32, 0.25, 1], breath: Math.sin(t * 6), breathAmp: 0.02, head: { nod: -ln * 0.55 + 6, tilt: -g * 8, yaw: 0 } } }); return { st, R: { kick: 0.6 * Math.sin(u * 9), up: 0.06 * hump(u) }, one: true, hs: clamp(at(10)), wallY: h, z: at(2) }; } };
  void OP;
  return move("piggyback", { run: 0, walk: 0, stand: 0, climb: 40, fall: 35, grab: 62 }[mode], (t) => {
    const { yaw, C } = place(o), A2 = act(t), Q = body[mode](t, A2), A = Q.st, { fa, fb } = faces(t, A2); A.yaw = yaw; A.pos = C(A.pos); if (o.travel && Q.speed) A.pos = C([0, 0, Q.speed * t]); A.face = fa; A.wet = clamp(val(o.wet, t, 0)); A._s = null; if (mode === "run") A.sway = 0;
    const at = {}, R = { side, look: A2.look, face: fb, ...Q.R }; let G = Q.grab;
    if (G) { const p = add(A.pos, mv(Ry(yaw), sub(G.p, [0, 0, 0]))); let B0 = rider(A, b, t, R); const j = J(B0), home = j["ankle" + G.S], hip = j["hip" + G.S], d = sub(p, hip), m = (b.prop.thigh + b.prop.shin) * 0.992, tight = len(d) > m ? add(hip, mul(d, m / len(d))) : p, e = G.fr * G.fr * (3 - 2 * G.fr); R.leg = { [G.S]: { ankle: add(L3(tight, home, e), [0, 0.35 * hump(G.fr), 0]), pitch: lerp(62, 24, e), u: 1 - e } }; at.miss = len(sub(tight, p)); }
    const B = rider(A, b, t, R); B.wet = A.wet; at.handsNeck = roundNeck(A, B, g, (mode === "fall" ? 0.6 : 0.3) * (Q.hs ?? 0)); const free = Q.one ? "R" : null, both = SIDES.filter((S) => S !== free), hk = holdLegs(A, B, both, mode === "fall" ? [1, lerp(-0.1, 0.1, Q.hs), lerp(-0.6, -0.3, Q.hs)] : undefined, g);
    if (G) { const j = J(B), S = G.S, sd = sdOf(S), h = j["hip" + S], k = j["knee" + S], p = add(L3(h, k, lerp(0.62, 0.84, G.fr)), W(A, [sd * (0.12 + 0.3 * hump(G.fr) + 0.08 * G.fr), -0.12, 0.02])); hold(A, S, { p, aim: W(A, [-sd * 0.35, 0.4, 0.75]), palm: W(A, [-sd * 0.6, 0.8, 0]), pose: "hold", pole: [0.9, -0.2, -0.9] }); }
    if (free) { const h0 = (() => { holdLegs(A, B, [free], undefined, g); const h = A.hands[free], sd = sdOf(free); return { p: h.target, aim: h.aim, palm: h.palm, pose: "hold", pole: [0.8, -0.3, -1], sd }; })(), sd = h0.sd, sh = J(A)["shoulder" + free], p = mode === "climb" ? C([sd * 0.7, wall.h + 0.05, -wall.t / 2 + 0.95]) : [sh[0] + W(A, [sd * 0.36, 0, 0.55])[0], 0.07, sh[2] + W(A, [sd * 0.36, 0, 0.55])[2]]; go(A, free, h0, { p, aim: W(A, [-sd * 0.12, -0.12, 1]), palm: [0, -1, 0], pose: "palm", pole: [1.3, -0.5, -0.5] }, Q.hs, { via: W(A, [sd * 0.3, 0.1, 0.1]) }); at.hand = A.hands[free].target; if (mode === "climb") at.top = p; }
    void hk; const ja = J(A), jb = J(B); Object.assign(at, { headB: jb.head, cap: Hp(B, [0, 0.56, 0]), cheek: Hp(B, [-g * 0.2, -0.15, 0.4]), kneeL: jb.kneeL, kneeR: jb.kneeR, bootL: L3(jb.heelL, jb.toeL, 0.5), bootR: L3(jb.heelR, jb.toeR, 0.5), heelL: ja.heelL, heelR: ja.heelR, toeL: ja.toeL, toeR: ja.toeR, headA: ja.head }); if (G) { at.ankle = jb["ankle" + G.S]; at.foot = at["boot" + G.S]; at.boot = at.foot; at.bootDir = unit(sub(jb["toe" + G.S], jb["heel" + G.S])); }
    if (mode === "fall") { at.knees = [ja.kneeL, ja.kneeR]; }
    return { people: [A, B], solids: b.ride ? [...B.P.legParts(B), B.P.elbowCap(B, side, (cam) => { const j = J(A); return (cam.z(j.chest) + cam.z(j.pelvis)) / 2; })] : [], at, track: A.pos, speed: Q.speed ?? 0 };
  }, { locked: mode === "fall" ? (v) => Math.abs(((v + 180) % 360 + 360) % 360 - 180) > 110 : undefined, dur: mode === "climb" ? 1.4 : mode === "fall" ? 1.4 : mode === "run" ? 1.24 : 2.4 });
}

// ================================================================= the other moves.  L = the move's own floor frame, C = point, X = direction; S side, sd its sign
const shMid = (st) => { const j = J(st); return L3(j.shoulderL, j.shoulderR, 0.5); }, toward = (st, S, p, l) => { const s = J(st)["shoulder" + S], d = sub(p, s); return { p: add(s, mul(unit(d), Math.min(l, len(d)))), aim: unit(d) }; };
const beatsIn = (B, t) => { let i = -1; while (i + 1 < B.length && t >= B[i + 1]) i++; return i; }, bump = (B, t, l = 0.3) => B.reduce((m, b) => (t >= b && t < b + l ? Math.max(m, (1 - (t - b) / l) ** 2 * Math.min(1, (t - b) / 0.1)) : m), 0);
// the wooden bowl: at = the middle of its bottom, axis = where its mouth looks
function bowlIn(o, id, at, axis, full = true) { const r = 0.34, h = 0.28, c = cupThing({ id, at, axis, r, h, colours: WOOD, fill: full ? M.porr ?? "#ecdcb4" : WOOD.d }), n = unit(axis); return { r, h, mouth: add(at, mul(n, h)), solid: o.bowl === false ? null : art(o.bowl, { ...c, gap: 0.08 }, (cam) => { const [x, y] = cam.px(at), a = cam.dir(n); return { x, y, k: cam.k, tilt: Math.atan2(a[0], -a[1]) / D2R, full }; }) }; }
const spoonIn = (o, q) => { const s = spoonThing({ food: M.porr ?? "#ecdcb4", ...q }); return o.spoon === false ? null : typeof o.spoon === "function" ? { ...s, svg: (cam) => { const [x, y] = cam.px(q.grip), a = cam.dir(unit(q.axis)); return o.spoon({ x, y, k: cam.k, cam, tilt: Math.atan2(a[1], a[0]) / D2R, tip: cam.px(s.tip) }); }, tip: s.tip } : s; };
const solidsOf = (...q) => q.filter(Boolean);

function crouch(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop;
  return move("crouch", 20, (t) => {
    const { yaw, X, C } = place(o), raw = clamp(val(o.u, t, (t - 0.05) / 0.75)), u = soft(0, 1, raw), aw = clamp(val(o.away, t, 0)), lk = val(o.look, t, 0.5 * drift(t, 3)), cl = o.claw ?? [1.6, 1.6, 0.9], dx = -Math.sign(cl[0]) * aw, br = Math.sin(t * 4.6), tr = 0.006 * Math.sin(t * 27), L = pa.thigh + pa.shin;
    const A = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 2, { awake: t < 0.9, expr: { from: "runFear", to: "willI", u: 0.4 }, look: [clamp(lk), -0.1] }), pose: { root: [0.22 * dx + tr, lerp(pa.hip - 0.02, pa.ankle + L * 0.4, u), lerp(0, -0.42, u)], feet: feetAt(pa, pa.hw * 2.6, -0.1, { pitch: 14 * u, yaw: 24, step: 0 }), legPole: [0.75, 0.2, 1], pitch: 14 * u, bend: 17 * u, side: 7 * dx, head: { nod: -9 * u + 6 * aw, yaw: 22 * lk, tilt: 5 * dx }, breath: br, breathAmp: 0.02, breathSh: 0.05 * u } });
    const zb = 0.52, B = standing(b, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "faceB", t, 5, { expr: "fright", look: [clamp(lk * 1.1), 0.05] }), pose: { root: [0.3 * dx + tr, lerp(pb.hip - 0.02, 0.5, u), lerp(0.62, zb, u)], feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * pb.hw * 1.5, 0, lerp(0.62, zb + 0.62, u) + 0.47 * pb.foot], yaw: sdOf(S) * 8, planted: raw <= 0 || raw >= 1, pitch: 0 }])), legPole: [0.12, 1, 0.5], pitch: 5 * u, bend: 12 * u, side: 9 * dx, head: { nod: 2 * u, yaw: 26 * lk, tilt: 8 * dx }, breath: Math.sin(t * 5.2), breathAmp: 0.02, breathSh: 0.07 * u } });
    const jb = J(B), v = soft(0.02, 1, raw); for (const S of SIDES) { const sd = sdOf(S), top = S === "R", g = add(jb.chest, W(B, [-sd * 0.1, top ? 0.13 : -0.11, b.rings.at(-3).d + 0.2])); const r = { p: g, aim: X([-sd * 0.95, top ? 0.1 : -0.05, 0.12]), palm: X([0, 0, -1]), pose: "chest", pole: [1, -0.55, 0.25] }; go(A, S, hanging(A, S, { fwd: 0.4, out: 0.2 }), r, v, { via: X([sd * 0.55, 0, 0.3]) }); }
    for (const S of SIDES) { const sd = sdOf(S), k = jb["knee" + S], r = { p: add(k, X([sd * 0.1, 0.27, 0.12])), aim: X([-sd * 0.25, -0.3, 0.9]), palm: X([0, -1, -0.15]), pose: "rest", pole: [0.35, -1, -0.3] }; go(B, S, hanging(B, S), r, v, { via: X([sd * 0.1, 0, 0.35]) }); }
    for (const S of SIDES) B.hands[S].ignore = [`${b.id}.lower`]; return { people: [A, B], solids: [], at: { headA: J(A).head, headB: jb.head, cap: Hp(B, [0, 0.56, 0]), claw: C(cl) } };
  }, { dur: 3, locked: (v) => Math.abs(((v + 180) % 360 + 360) % 360 - 180) > 50 });
}
function holdBowl(o) {
  const { a } = o, P = a.prop, T = o.T ?? 0.96, S0 = 0.95 * (P.hip - P.ankle), rest = o.at0 ?? [0, P.shoulder - 0.78, 0.86];
  return move("holdBowl", 30, (t) => {
    const { yaw, X, C } = place(o), v = S0 / T, l = soft(0, 1, clamp(val(o.lift, t, o.walk ? 0 : soft(0.5, 1.2, t)))), lk = val(o.look, t, l), br = Math.sin(t * 2.3), wk = !!o.walk, z = wk && o.travel ? v * t : 0, face = faceOf(o, "face", t, 5, { expr: { from: wk ? "curious" : "polite", to: "polite", u: l }, look: [0.1 * drift(t, 2), wk ? 0.35 : -0.35 * lk] }), nod = wk ? 7 : -15 * lk - 3 * l + 0.8 * drift(t, 4);
    const st = wk ? walker(a, t / T, { S: S0, t, yaw, pos: C([0, 0, z]), face, nod, tw: 0.35, pitch: 1, bend: 2 }) : standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.35, face, pose: { root: rootOf(P, -0.01 + 0.11 * l, 0.01 * drift(t, 1), 0.03 * l), feet: feetAt(P, P.hw * 1.35, 0, { pitch: 17 * l }), pitch: -1 - 3 * l, bend: 2 - 5 * l, head: { nod, yaw: 3 * drift(t, 7), tilt: 3 * drift(t, 5) }, breath: br, breathAmp: 0.02 } });
    const c0 = C([rest[0], rest[1] + (wk ? 0.018 * Math.cos(TAU * 2 * t / T) : 0.008 * br) + (wk ? 0 : 0), rest[2] + z]), to = C(o.to ?? [0, 7, 2.6]), m = shMid(st), dv = sub(to, m), c1 = add(m, add(mul(unit([dv[0], Math.min(dv[1], 0.42 * Math.hypot(dv[0], dv[2])), dv[2]]), 0.98), [0, -0.12, 0])), c = add(L3(c0, c1, l), X([0, 0, 0.12 * hump(l)])), B = bowlIn(o, "bowl", c, add([0, 1, 0], X([0.02 * drift(t, 9), 0, 0.03 * br])));
    const at = { bowl: c, rim: B.mouth, steam: add(B.mouth, [0, 0.05, 0]) }; for (const S of SIDES) { const sd = sdOf(S), r = { p: add(c, X([sd * 0.33, 0.12, -0.04])), aim: X([-sd * 0.42, 0.1, 0.9]), palm: X([-sd * 0.9, 0.35, 0.2]), pose: "hold", pole: [0.75, -1, -0.1] }; at["hand" + S] = hold(st, S, r).p; }
    return { people: [st], solids: solidsOf(B.solid), at, track: C([0, 0, z]), speed: wk ? v : 0 };
  }, { dur: 2.88 });
}
function dragged(o) {
  const { a } = o, P = a.prop, S = o.S ?? "R", sd = sdOf(S), Q = OTHER[S];
  return move("dragged", 60, (t) => {
    const { yaw, X, C } = place(o), sl = val(o.slide, t, t / 2), step = Math.abs(Math.sin(sl * Math.PI * 3)), jr = 0.05 * step, h = o.hold ?? [sd * 0.12, P.shoulder + 0.35, 1.12], p = C(h), wob = drift(t * 2, 3);
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 5, { expr: "fright", look: [0, -0.35] }), pose: { root: [0.02 * wob, P.hip - 0.2 + 0.03 * step, -0.22 + jr], feet: Object.fromEntries(SIDES.map((s) => [s, { ball: [sdOf(s) * P.hw * 1.5, 0.13 + 0.03 * Math.max(0, Math.sin(sl * 19 + sdOf(s) * 1.6)), 0.24 + (s === S ? 0.2 : 0) + 0.47 * P.foot], pitch: -17, planted: false, yaw: sdOf(s) * 9 }])), legPole: [0.1, 0, 1], pitch: -13 + 7 * step, bend: -5 + 6 * step, side: 3 * wob, head: { nod: -13 - 4 * step, yaw: -sd * 5 + 4 * wob, tilt: sd * 5 }, breath: Math.sin(t * 5), breathAmp: 0.02, breathSh: 0.05 } });
    const g = toward(st, S, p, P.ua + P.fa + 0.5 * a.handLen), r = hold(st, S, { p, aim: unit(add(g.aim, X([-sd * 0.12, 0, 0]))), palm: X([-sd * 0.7, 0, -0.4]), pose: "fist", pole: [0.6, -1, 0] }), w = J(st)["wrist" + S], c = add(r.p, X([-sd * 0.27, -0.12, 0.08])), B = bowlIn(o, "bowl", c, X([-sd * 0.22, 1, 0.05]));
    const f = add(J(st)["shoulder" + Q], X([-sd * (0.42 + 0.06 * wob), -0.5 + 0.12 * step, 0.55])); hold(st, Q, { p: f, aim: X([-sd * 0.55, 0.1, 0.8]), palm: X([0, -1, 0.2]), pose: "palm", pole: [0.7, -0.8, -0.2] });
    const j = J(st); return { people: [st], solids: solidsOf(B.solid), at: { grip: r.p, wrist: w, bowl: c, rim: B.mouth, steam: B.mouth, bootL: L3(j.heelL, j.toeL, 0.5), bootR: L3(j.heelR, j.toeR, 0.5), heelL: j.heelL, heelR: j.heelR } };
  }, { dur: 2 });
}
function rush(o) {
  const { a } = o, P = a.prop, t0 = o.t0 ?? 0.35, t1 = o.t1 ?? 0.62, from = o.from ?? 3.4, b0 = o.bowl0 ?? [0.05, 2.5, 1.05], tg = o.target ?? [0, 5.4, 3.4];
  return move("rush", 40, (t) => {
    const { yaw, X, C } = place(o), u = clamp((t + 0.12) / (t0 + 0.12)), f = steps(P, -from, 0, 2, lerp(0.2, 1, u)), stop = soft(t0 - 0.1, t0 + 0.12, t), wind = soft(t0 - 0.03, t1 - 0.08, t) * (1 - soft(t1 - 0.12, t1 + 0.08, t)), fl = soft(t1 - 0.12, t1 + 0.12, t), back = soft(t1 + 0.25, t1 + 0.7, t), over = hump((t - t1 - 0.03) / 0.3), hop = 0.06 * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - stop);
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 2, { awake: true, expr: { from: "runFear", to: "shout", u: soft(t1 - 0.15, t1 + 0.03, t) }, look: [0, -0.3 * fl] }), pose: { root: [0, P.hip - 0.1 + hop - 0.13 * stop * (1 - 0.4 * back), f.z + 0.1 * fl - 0.12 * wind], feet: Object.fromEntries(SIDES.map((S) => { const q = f.feet[S], z = S === "L" ? 0.62 : -0.45; return [S, { ...q, ball: [q.ball[0] * lerp(1, 1.45, stop), q.ball[1], q.ball[2] + z * stop], pitch: lerp(q.pitch, S === "L" ? 0 : 30, stop), planted: q.planted && (stop <= 0 || stop >= 1) }]; })), legPole: [0.12, 0, 1], pitch: lerp(17, 5, stop) - 8 * wind + 9 * fl + 3 * over, bend: lerp(11, 4, stop) - 8 * wind + 9 * fl + 3 * over, twist: -13 * wind + 6 * fl, head: { nod: -10 * (1 - stop) - 9 * fl + 5 * wind, yaw: 10 * wind - 5 * fl }, breath: Math.sin(t * 6), breathAmp: 0.025 } });
    const T1 = C(tg), m = shMid(st), dir = unit(sub(T1, m)), hor = unit([dir[0], 0, dir[2]]), p1 = C([-0.12, b0[1] + 0.02, 0.72]), p2 = add(m, add(mul(dir, 1.38), X([0, -0.1, 0]))), c = add(L3(L3(C(b0), p1, soft(t0, t1 - 0.06, t)), p2, fl), [0, -0.3 * back, 0]), an = (-16 * wind + 96 * fl + 12 * over - 62 * back) * D2R, ax = unit(add(mul([0, 1, 0], Math.cos(an)), mul(hor, Math.sin(an)))), B = bowlIn(o, "bowl", c, ax, t < t1), side = unit([hor[2], 0, -hor[0]]), dn = mul(unit(sub(hor, mul(ax, dot(hor, ax)))), -1);
    const at = { bowl: c, rim: B.mouth, tilt: an / D2R, target: T1, headA: J(st).head }; for (const S of SIDES) { const sd = sdOf(S), r = { p: add(add(c, mul(ax, 0.13)), add(mul(side, sd * 0.33), mul(dn, 0.04))), aim: unit(add(mul(side, -sd * 0.38), add(mul(dir, 0.9), [0, 0.05, 0]))), palm: unit(add(mul(side, -sd), mul(ax, 0.3))), pose: "hold", pole: [0.8, -1, -0.15] }, s = sdOf(S) * Math.sin(u * Math.PI * 2); go(st, S, hanging(st, S, { fwd: 0.5 + 0.35 * s, out: 0.12, bend: 1.6 }), r, soft(t0 - 0.2, t0, t), { via: X([sd * 0.12, 0, 0.1]) }); at["hand" + S] = st.hands[S].target; }
    return { people: [st], solids: solidsOf(B.solid), at, flies: t - t1 };
  }, { dur: 1.5 });
}
function spoonFalls(o) {
  const { a } = o, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], d0 = o.drop ?? 0.5, up0 = o.up ?? 0.8, G = 37.9;
  return move("spoonFalls", 26, (t) => {
    const { X, C } = place(o), sees = soft(d0 - 0.4, d0 - 0.2, t), u = soft(up0 - 0.2, up0 + 0.32, t), q = seated({ ...o, face: undefined }, t, { lean: 11 - 3 * sees + 8 * hump(u), nod: 5 - 9 * sees, turn: (o.turn ?? 24) * soft(d0 - 0.3, d0 - 0.05, t), seed: 2 }), st = q.st, ty = q.ty, r0 = st.pose.root;
    st.face = faceOf(o, "face", t, 2, { expr: { from: "listen", to: "runFear", u: soft(d0 - 0.15, d0 + 0.1, t) }, look: [soft(d0 - 0.4, d0 - 0.3, t) * 0.8 * (1 - 0.5 * u), 0.3 * (1 - sees)], chew: t < d0 - 0.4 ? 1 : 0 });
    if (u > 0) { const z1 = 0.05, F = feetAt(P, P.hw * 1.35, 0.12); for (const s of SIDES) { const f0 = st.pose.feet[s], v = soft(s === S ? 0 : 0.15, s === S ? 0.7 : 0.9, u); st.pose.feet[s] = { ...f0, ball: add(L3(f0.ball, F[s].ball, v), [0, 0.12 * hump(v), 0]), planted: v <= 0 || v >= 1 }; } st.pose.root = [0, lerp(r0[1], P.hip - 0.03, u), lerp(0, z1, u) - 0.1 * hump(u)]; st.pose.legPole = L3([0.25, 0.9, 0.6], [0.15, 0.2, 1], u); st._s = null; }
    const mo0 = (() => { const z = seated({ ...o, face: undefined }, d0, { lean: 8, nod: -4, turn: (o.turn ?? 24) * 0.9, seed: 2 }).st; return mouthOf(z, 0.06); })(), tip0 = t < d0 ? L3(mouthOf(st, 0.06), mo0, sees) : mo0, a0 = unit([-sd * 0.8, 0.02, -0.6]), l = 0.45, g0 = sub(tip0, X(mul(a0, l))), land = Math.sqrt(Math.max(0.05, 2 * (g0[1] - 0.05 - ty) / G)), w = t - d0, b = w - land, y = w <= 0 ? g0[1] : b < 0 ? g0[1] - 0.5 * G * w * w : ty + 0.05 + 0.22 * Math.max(0, Math.sin(Math.PI * clamp(b / 0.2))) + 0.05 * Math.max(0, Math.sin(Math.PI * clamp((b - 0.2) / 0.1))), spin = w <= 0 ? 0 : clamp(w / (land + 0.2)), dr = Math.max(0, Math.min(w, land + 0.35)), an = spin * 1.6 * Math.PI, ax = w <= 0 ? X(a0) : unit(add(X([-sd * 0.8 * Math.cos(an * 0.6), 0, -0.6 + 1.4 * spin]), [0, b < 0.3 ? 0.7 * Math.sin(spin * Math.PI * 2) * (b > 0 ? 1 - b / 0.3 : 1) : 0, 0])), g = add([g0[0], y, g0[2]], X([sd * 0.25 * dr, 0, 0.7 * dr]));
    const K = spoonIn(o, { id: "spoon", grip: g, axis: ax, l, full: w < 0.05, up: [0, 1, 0] }), G1 = { p: g0, aim: X([-sd * 0.8, 0.07, -0.48]), palm: X([sd * 0.2, 0.1, -1]), pose: "button", swing: 44, pole: [0.9, -0.8, -0.1] }, open = { p: add(g0, X([sd * 0.42, -0.32, 0.3])), aim: X([-sd * 0.3, 0.6, 0.45]), palm: X([-sd * 0.4, 0.2, -0.9]), pose: "palm", pole: [0.9, -0.8, -0.1] };
    const edge = (s) => ({ p: C([sdOf(s) * (P.sw + 0.14), ty + 0.07, q.zT + 0.14]), aim: X([-sdOf(s) * 0.15, -0.06, 1]), palm: [0, -1, 0], pose: "palm", pole: [0.8, 0.1, -0.7] }); if (t < d0) reach(st, S, G1.p, G1); else go(st, S, t < d0 + 0.18 ? G1 : open, t < d0 + 0.18 ? open : edge(S), t < d0 + 0.18 ? soft(d0, d0 + 0.18, t) : soft(d0 + 0.18, d0 + 0.68, t), { via: X([sd * 0.15, 0, 0.1]) });
    if (u <= 0) { restArm(st, Q, ty, false); } else { restArm(st, Q, ty, false); const h = st.hands[Q]; go(st, Q, { p: h.target, aim: h.aim, palm: h.palm, pose: "rest", swing: 40 }, edge(Q), soft(0, 1, (t - up0 + 0.2) / 0.55), {}); }
    const seat = stool({ at: [C([0, 0, -0.75 * soft(0.1, 0.8, u)])[0], C([0, 0, -0.75 * soft(0.1, 0.8, u)])[2]], y: o.seat ?? seatOf(a), r: 0.66, yaw: st.yaw });
    return { people: [st], solids: solidsOf(o.table === false ? null : q.T, o.stool === false ? null : seat, K && (w < 0 ? inHand(K, st, S) : { ...K, above: "table" })), at: { spoon: g, spoonTip: K?.tip ?? g, seat: C([0, q.Q.top, 0]), headA: J(st).head }, falls: w };
  }, { dur: 1.8 });
}
function behindMe(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, side = o.side ?? "L", g = sdOf(side), T = o.push ?? 0.45;
  return move("behindMe", 18, (t) => {
    const { yaw, X, C } = place(o), u = soft(0, T, t), ov = hump((t - T * 0.8) / 0.35), br = Math.sin(t * 4.4), pk = soft(T + 0.25, T + 0.8, t), f = steps(pa, -0.55, 0, 2, clamp(t / T)), A = standing(a, { t, yaw, pos: C([-g * 0.5 * (1 - u), 0, 0]), face: faceOf(o, "face", t, 2, { awake: t < 0.8, expr: { from: "runFear", to: "beg", u: soft(T + 0.2, T + 0.8, t) }, look: [0, -0.35] }), pose: { root: [0, pa.hip - 0.13 - 0.03 * ov, f.z], feet: Object.fromEntries(SIDES.map((S) => [S, { ...f.feet[S], ball: [f.feet[S].ball[0] * lerp(1, 1.9, u), f.feet[S].ball[1], f.feet[S].ball[2]], planted: t <= 0 || t >= T * 1.12 }])), legPole: [0.35, 0, 1], pitch: 4 + 3 * ov, bend: 5, head: { nod: -9, yaw: 2 * drift(t, 3) }, breath: br, breathAmp: 0.028, breathSh: 0.04 } });
    const bx = lerp(0.98, 0.6, soft(0.05, T * 1.1, t)) + 0.2 * pk, bz = lerp(0.05, -0.92, u), B = standing(b, { t, yaw: yaw - g * 5 * pk, pos: C([g * bx, 0, bz]), face: faceOf(o, "faceB", t, 5, { expr: { from: "awe", to: "curious", u: pk * 0.5 }, look: [0, -0.3] }), pose: { feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * pb.hw * 1.3 - (S === side ? 0 : g * 0.05 * pk), 0.1 * Math.max(0, sdOf(S) * Math.sin(clamp(t / (T * 1.2)) * TAU * 1.5)), 0.47 * pb.foot], planted: false, yaw: sdOf(S) * 10 }])), root: rootOf(pb, -0.03 + 0.05 * hump(u) - 0.24 * pk, g * 0.12 * pk, 0), legPole: [0.3, 0, 1], side: g * (9 * pk - 6 * hump(u)), pitch: 3 - 6 * hump(u), bend: 3, head: { nod: -8 * pk, tilt: g * 7 * pk, yaw: -g * 6 * pk }, breath: Math.sin(t * 5), breathAmp: 0.02 } });
    const at = {}; for (const S of SIDES) { const sd = sdOf(S), sh = J(A)["shoulder" + S], r = { p: add(sh, X([sd * 1.5, (S === side ? 0.02 : -0.5) + 0.02 * br, 0.1])), aim: X([sd * 0.9, -0.12, 0.18]), palm: X([0, 0.05, 1]), pose: "palm", pole: [0.15, -1, -0.5] }; go(A, S, hanging(A, S, { fwd: 0.3, out: 0.15 }), r, soft(0.04, T * 1.05, t), { via: X([0, 0, S === side ? 0.35 : 0.25]) }); at["hand" + S] = A.hands[S].target; }
    for (const S of SIDES) { const sd = sdOf(S), q = surf(A, S === side ? pb.shoulder - 0.32 : pb.shoulder - 0.5, S === side ? g * 128 : 180, 0.17), r = { p: q.p, aim: X([-sd * 0.25, 0.5, 0.8]), palm: mul(q.n, -1), pose: "fist", pole: [0.7, -1, -0.2] }; go(B, S, hanging(B, S), r, soft(T * 0.6, T + 0.15, t), { via: X([sd * 0.15, 0, 0.05]) }); }
    return { people: [A, B], solids: [], at: { ...at, headA: J(A).head, headB: J(B).head } };
  }, { dur: 2.4 });
}
// somebody lies on the straw (its top y) under a blanket along x, head at the side `head`
const STRAWY = 0.52, COVER = () => ({ f: M.cover ?? "#6a5a78", d: M.coverD ?? "#453a56", l: M.coverL ?? "#c9b48e" }), noBed = (S) => S.filter((q) => q.id === "blanket");
const FRONT = (v) => Math.abs(((v + 180) % 360 + 360) % 360 - 180) > 25;   // the straw is seen from its front side
function watch(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, hd = o.head ?? "R", q = hd === "R" ? -1 : 1, y = o.y ?? STRAWY, blows = o.start ?? [0.9, 1.9, 2.9], lie = baseBlanket({ a: b, head: hd, y, depth: 1.9, colours: COVER() }), hipX = q * ((pb.H + 0.75) / 2 - 0.3 - (pb.H - pb.hip) + 0.1);
  return move("watch", 8, (t) => {
    const { yaw, X, C } = place(o), F = lie.at(5.35), B = F.people[0], K = noBed(F.solids)[0], kb = bump(blows, t, 0.35), i = beatsIn(blows, t), w = i < 0 ? 0 : soft(blows[i] + 0.12, blows[i] + 0.24, t) * (1 - soft(blows[i] + 0.55, blows[i] + 0.7, t)), br = Math.sin(t * 1.3), wx = o.window ?? 1;
    B.pos = C(B.pos); B.yaw += yaw; B.t = t; B.face = faceOf(o, "faceB", t, 5, { expr: "asleep", blink: 1 }); B.pose = { ...B.pose, breath: br, head: { ...B.pose.head, yaw: q * 30, tilt: 0 } }; B._s = null; const Kb = { ...K, z: (cam) => cam.z(C([hipX, y, 0.3])), sign: (p) => (hp && len(sub(p, hp)) < 0.75 ? 1 : p[1] > y + 0.6 ? 0 : -1) }; let hp = null;
    const ax = hipX + q * 0.55, sit = [0, pa.shin * 0.2 + 0.42, 0], A = standing(a, { t, yaw, pos: C([ax, 0, -1.12]), face: faceOf(o, "face", t, 2, { expr: "sleepless", look: [wx * w, lerp(0.55, -0.2, w)] }), pose: { root: sit, feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * 0.24, 0.1, -0.75], pitch: 74, planted: false, yaw: -sdOf(S) * 14 }])), legPoles: Object.fromEntries(SIDES.map((S) => [S, [sdOf(S) * 0.45, 0.1, 1]])), pitch: 9, bend: 15 + 0.6 * kb, head: { nod: 11 - 9 * w - 3 * kb, yaw: wx * 20 * w - q * 4 * (1 - w), tilt: -q * 4 }, breath: Math.sin(t * 2.1), breathAmp: 0.022, breathSh: 0.05 * kb } });
    A.covered = true; const h = add(K.top(hipX + q * 0.35, 0), [0, 0.2, 0]), p = C([h[0], h[1] + 0.012 * br, 0.02]); hp = p; const S = q > 0 ? "R" : "L", N = OTHER[S], at = { hands: p, headA: J(A).head, headB: J(B).head };
    hold(B, S, { p: add(p, [0, 0.02, 0]), aim: X([-q * 0.75, 0.05, -0.5]), palm: [0, -1, 0], pose: "relax", pole: [0.8, 0.8, 0] }); B.hands[S].top = true; B.hands[S].ignore = ["blanket"]; B.hide = { [N]: true };   // the other hand is under the blanket
    for (const s of SIDES) { const sd = sdOf(s), up = s === "R"; const r = { p: add(p, X([sd * 0.1, up ? 0.12 : -0.05, up ? -0.02 : 0.03])), aim: X([-sd * 0.75, -0.12, 0.62]), palm: X([0, up ? -1 : 1, 0]), pose: "hold", pole: [0.9, -0.9, 0] }; hold(A, s, r); A.hands[s].ignore = ["blanket"]; }
    const fx = -q * ((pb.H + 0.75) / 2 - 0.12), s0 = C([fx + q * 0.12, y + 0.24, 0.12]), s1 = C([fx - q * 0.42, y + 0.2, 0.2]), s2 = C([fx - q * 0.52, y + 0.5, 0.24]), foot = { id: "sockFoot", z: (cam) => Kb.z(cam) - 1e-3, sign: () => 0, inside: () => 0, blocks: [], svg: (cam) => sockLie(cam, s0, s1, s2, t) }; at.sock = s1;
    return { people: [A, B], solids: [Kb, foot], at };
  }, { dur: 3.8, locked: FRONT });
}
// a stockinged foot that looks out of the blanket: shin, heel, toes that wriggle once in a while
function sockLie(cam, a, b, c, t) { const C1 = { f: M.sock, d: M.sockD, l: M.sockL }, wr = 0.04 * hump(((t + 0.4) % 2.3) / 0.35) * ((t + 0.4) % 2.3 < 0.35 ? 1 : 0), e = (p, r) => ellipsoid(p, [r, 0, 0], [0, 0, r], [0, r, 0], cam), top = add(c, [0, 0, 0]), k = cam.k, w = lineW(k), s = chainHulls([e(a, 0.13), e(b, 0.125), e(add(L3(b, top, 0.65), [wr, 0, 0]), 0.115), e(add(top, [wr * 2, 0, 0]), 0.085)]), q = [0.25, 0.5, 0.75].map((u) => { const p = cam.px(L3(a, b, u)); return taperLine([[p[0], p[1] - 0.1 * k], [p[0] + 0.015 * k, p[1]], [p[0], p[1] + 0.1 * k]], w * 0.5, { col: C1.d }); }).join(""); return blob(s, C1, cam, q, { sh: 0.03, w: w * 0.9 }); }
function wakeHim(o) {
  const { a, b } = o, pb = b.prop, hd = o.head ?? "R", q = hd === "R" ? -1 : 1, y = o.y ?? STRAWY, T = o.at ?? 0.45, W0 = baseWake({ a, head: hd, y, depth: 2, at: T, colours: COVER() }), hipX = q * ((a.prop.H + 0.75) / 2 - 0.3 - (a.prop.H - a.prop.hip) + 0.1);
  return move("wakeHim", 6, (t) => {
    const { yaw, X, C } = place(o), F = W0.at(t), A = F.people[0], K = noBed(F.solids)[0], up = soft(T, T + 0.6, t), see = soft(T + 0.55, T + 0.8, t); A.pos = C(A.pos); A.yaw += yaw; A.pose = { ...A.pose, head: { yaw: q * lerp(14, 76, see), nod: lerp(14, 2, up) - 14 * see, tilt: 0 } }; A._s = null; A.face = faceOf(o, "face", t, 2, { expr: { from: { name: "runFear" }, to: "relief", u: soft(T + 0.8, T + 1.15, t) }, look: [lerp(-q * 0.6 * up, 0, see), -0.25 * see], blink: 1 - soft(T - 0.05, T + 0.1, t) });
    const lx = hipX - q * 0.85, lz = -1.05, hop = 0.05 * Math.abs(Math.sin(t * 7)) * soft(T + 0.4, T + 0.6, t), laugh = Math.sin(t * 19) * 0.012, B = standing(b, { t, yaw, pos: C([lx + (o.bx ?? 0), 0, lz]), stance: pb.hw * 1.4, face: faceOf(o, "faceB", t, 5, { expr: "laugh", porridge: 1, look: [q * 0.45, 0.4] }), pose: { root: rootOf(pb, -0.03 + hop + laugh, 0, 0.05), pitch: 9, bend: 13 + 60 * laugh, head: { nod: 9 + 50 * laugh, tilt: 5, yaw: q * 22 }, breath: Math.sin(t * 6), breathAmp: 0.02 } });
    for (const S of SIDES) { const sd = sdOf(S), k = J(B)["knee" + S], r = { p: add(J(B)["shoulder" + S], X([sd * 0.12, -0.72 + laugh, 0.52])), aim: X([-sd * 0.5, 0.35, 0.7]), palm: X([-sd * 0.8, 0, -0.4]), pose: "relax", pole: [0.9, -0.9, -0.3] }; void k; hold(B, S, r); }
    const Kb = { ...K, z: (cam) => cam.z(C([hipX, y, 0.3])) }; for (const S of SIDES) A.hands[S].ignore = ["blanket"];
    return { people: [A, B], solids: [Kb], at: { empty: C([hipX + q * 0.3, y, 1.5]), headA: J(A).head, headB: J(B).head } };
  }, { dur: 2.2, locked: FRONT });
}
function pushLid(o) {
  const { a } = o, P = a.prop, l0 = o.lid ?? [0, 2.35, 1.3], way = o.way ?? 1.8, n = o.steps ?? 3;
  return move("pushLid", 62, (t) => {
    const { yaw, X, C } = place(o), u = clamp(val(o.u, t, (t - 0.4) / 2.2)), e = soft(0, 1, u), z = way * e, f = steps(P, 0, way, n, clamp(0.12 + 0.76 * u)), eff = soft(0, 0.12, u) * (1 - soft(0.85, 1, u)), jr = 0.4 * Math.sin(t * 5.5) * eff, st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 2, { expr: { from: "decided", to: "relief", u: soft(0.92, 1, u) * 0.6 }, look: [0, 0.3] }), pose: { root: [0, P.hip - 0.2 - 0.06 * eff, z - 0.12 * eff], feet: Object.fromEntries(SIDES.map((S) => { const q = f.feet[S], k = S === "L" ? 0.05 : -0.95; return [S, { ...q, ball: [q.ball[0] * 1.15, q.ball[1], clamp(q.ball[2], 0, way + 1) + k * 0.8], pitch: Math.max(q.pitch, S === "R" ? 26 : 0) }]; })), legPole: [0.12, 0, 1], pitch: 15 + 7 * eff, bend: 14 + 5 * eff + jr, head: { nod: -12 - 5 * eff }, breath: Math.sin(t * 4), breathAmp: 0.025 } });
    const c = C([l0[0], l0[1], l0[2] + z]), at = { edge: c, headA: J(st).head }; for (const S of SIDES) { const sd = sdOf(S), r = { p: add(c, X([sd * 0.42, 0, -0.04])), aim: X([-sd * 0.15, 0.55, 0.75]), palm: X([0, -0.1, 1]), pose: "palm", pole: [0.9, -0.6, -0.4] }; at["hand" + S] = hold(st, S, r).p; }
    return { people: [st], solids: [], at, track: C([0, 0, z]) };
  }, { dur: 3 });
}
function spoonGrave(o) {
  const { a } = o, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], T = o.lay ?? 0.9, sp = o.spot ?? [sd * 0.12, 0.62, 1.28], KN = kneelTall(P, 8, 1.5);
  return move("spoonGrave", 40, (t) => {
    const { yaw, X, C } = place(o), u = soft(0, T * 0.8, t), l = soft(T * 0.35, T, t), aft = soft(T + 0.1, T + 0.6, t), S0 = feetAt(P, P.hw * 1.3), feet = {}, legPoles = {}; for (const s of SIDES) { const v = soft(s === S ? 0 : 0.12, s === S ? 0.85 : 1, u), k = KN.feet[s]; feet[s] = { ball: [lerp(S0[s].ball[0], k.ball[0], v), 0.1 * hump(v), lerp(S0[s].ball[2], k.ball[2] + 0.3, v)], pitch: k.pitch * v, planted: v <= 0 || v >= 1, yaw: 0 }; legPoles[s] = L3([sdOf(s) * 0.2, -0.3, 1], add(KN.legPoles[s], [0, 0, 0.3]), v); }
    const ln = 24 * u + 20 * l * (1 - 0.6 * aft), st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 5, { expr: { from: "count", to: "polite", u: aft }, look: [0, 0.55] }), pose: { root: [0, lerp(P.hip - 0.02, KN.root[1] - 0.3, u), lerp(0, KN.root[2] + 0.12, u)], feet, legPoles, pitch: ln * 0.45, bend: ln * 0.55, twist: sd * -4 * l * (1 - aft), head: { nod: 7 * l + 3 * aft, tilt: -sd * 5 * aft, yaw: 0 }, breath: Math.sin(t * 2.4), breathAmp: 0.02 } });
    const spot = C(sp), carry = add(shMid(st), X([sd * 0.2, -0.45, 0.72])), g = add(L3(carry, add(spot, X([sd * 0.1, 0.09, -0.36])), l), [0, 0.12 * hump(l), 0]), ax = X(unit([-sd * 0.25, -0.12 * l, 1])), K = spoonIn(o, { id: "spoon", grip: g, axis: ax, l: 0.42, full: true, up: [0, 1, 0] }), G1 = { p: g, aim: X([-sd * 0.35, -0.1, 0.9]), palm: X([-sd * 0.6, -0.7, 0]), pose: "hold", pole: [0.8, -1, -0.2] }, lap = { p: add(J(st)["knee" + S], X([sd * 0.02, 0.7, 0.1])), aim: X([-sd * 0.5, -0.2, 0.75]), palm: [0, -1, 0], pose: "rest", pole: [0.7, -0.8, -0.4] };
    go(st, S, G1, lap, aft, { via: X([sd * 0.1, 0.1, 0]) }); const rq = { ...lap, p: add(J(st)["knee" + Q], X([-sd * 0.06, 0.8, 0.12])), aim: X([sd * 0.5, -0.2, 0.75]) }; go(st, Q, hanging(st, Q, { fwd: 0.15 }), rq, soft(0.35, 1, u), { via: X([-sd * 0.12, 0, 0.1]) });
    return { people: [st], solids: solidsOf(K && (t < T + 0.1 ? inHand(K, st, S) : K)), at: { spoon: g, tip: K?.tip ?? add(g, mul(ax, 0.42)), spot, headA: J(st).head } };
  }, { dur: 2.2 });
}
function count(o) {
  const { a } = o, P = a.prop, B = o.beats ?? [0.25, 0.75, 1.25, 1.75], dir = o.dir ?? 1, D = o.step ?? 1.15, S = dir > 0 ? "L" : "R", sd = sdOf(S), Q = OTHER[S], up = o.up ?? B.at(-1) + 0.55;
  return move("count", 150, (t) => {
    const { yaw, X, C } = place(o), i = beatsIn(B, t), n = B.length, t0 = i < 0 ? B[0] - 0.5 : B[i], t1 = i + 1 < n ? B[i + 1] : t0 + 1e6, v = clamp((t - t0) / Math.min(0.62, t1 - t0)), go1 = i + 1 < n ? 1 : 0, m = soft(0.12, 1, v) * go1, wx = (Math.max(i, -1) + 1 + m) * D * dir, T0 = o.target ?? (() => [dir * 0.35, 3.1, 3.2]), lookUp = soft(up, up + 0.35, t), hop = 0.05 * hump(m);
    const footX = (s) => { const lead = s === S, w = lead ? soft(0.1, 0.6, v) : soft(0.5, 1, v); return { x: sdOf(s) * P.hw * 1.35 + dir * D * (w * go1 - m), y: 0.13 * hump(w) * go1, still: w <= 0 || w >= 1 }; }, feet = Object.fromEntries(SIDES.map((s) => { const q = footX(s); return [s, { ball: [q.x, q.y, 0.47 * P.foot], planted: q.still, yaw: sdOf(s) * 8 + dir * 16, pitch: 10 * (q.y / 0.13) }]; }));
    const k = Math.max(0, i), pulse = bump(B, t, 0.42), sw = i + 1 < n ? soft(0.45, 1, v) : 0, tg = L3(C(T0(k)), i + 1 < n && i >= 0 ? add(C(T0(k + 1)), X([D * dir * (o.rel === false ? 0 : 0), 0, 0])) : C(T0(k)), sw), st = standing(a, { t, yaw, pos: C([o.travel ? wx : 0, 0, 0]), face: faceOf(o, "face", t, 5, { expr: { from: "count", to: "awe", u: lookUp }, look: [dir * 0.2 * (1 - lookUp), -0.15 - 0.4 * lookUp], talk: pulse > 0.2 && t < up ? 1 : 0 }), pose: { root: [0, P.hip - 0.03 + hop, 0], feet, legPole: [0.2, 0, 1], side: -dir * 4 * hump(m), pitch: 2 + 3 * pulse, bend: 2 - 4 * lookUp, twist: dir * 7, head: { yaw: dir * (8 + 8 * sw) * (1 - lookUp), nod: 4 * pulse - 4 - 13 * lookUp, tilt: -dir * 4 * pulse }, breath: Math.sin(t * 3), breathAmp: 0.02 } });
    const off = o.travel ? C([wx, 0, 0]) : C([0, 0, 0]), q = toward(st, S, add(tg, sub(off, C([0, 0, 0]))), 0.9 + 0.32 * pulse), r = { p: q.p, aim: q.aim, palm: X([0, -1, 0]), pose: "relax", pole: [0.5, -1, -0.1] }, dn = hanging(st, S, { fwd: 0.2 }); go(st, S, dn, r, soft(B[0] - 0.5, B[0], t) * (1 - soft(up + 0.05, up + 0.5, t)), { via: X([sd * 0.15, 0, 0.3]) }); const hh = hanging(st, Q, { fwd: 0.12 - 0.12 * dir * hump(m), out: 0.05 + 0.1 * hump(m), bend: 0.6 }); void hh;
    return { people: [st], solids: [], at: { tip: J(st)["wrist" + S], hand: st.hands[S].target, headA: J(st).head, target: tg }, track: C([o.travel ? wx : 0, 0, 0]), n: i + 1 };
  }, { dur: up + 0.9 });
}
function standLid(o) {
  const { a } = o, P = a.prop, S = o.side ?? "R", sd = sdOf(S), Q = OTHER[S], w = o.w ?? 1.55, h = o.h ?? 5.6, gx = P.sw + 0.34, H0 = 3.35, wide = P.hw * 1.35;
  return move("standLid", 0, (t) => {
    const { yaw, X, C } = place(o), u = clamp(val(o.u, t, t / 1.2)), e = soft(0, 1, u), ov = hump((u - 0.72) / 0.28) * (u > 0.72 ? 1 : 0), sm = clamp(val(o.smile, t, 1)), tilt = 27 * (1 - e) - 2.2 * ov, a0 = tilt * D2R, light = hump((u - 0.05) / 0.5) * (u < 0.55 ? 1 : 0), pr = soft(0.8, 1, u), br = Math.sin(t * 2.1);
    const foot = C([sd * gx, 0, 0.05]), along = X([sd * Math.sin(a0), Math.cos(a0), 0]), out = X([sd * Math.cos(a0), -Math.sin(a0), 0]), pt = (x, y) => add(add(foot, mul(out, x)), mul(along, y));
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: wide, face: faceOf(o, "face", t, 2, { expr: sm < 1 ? { from: { name: "smileDies", lx: 0 }, to: "proud", u: sm } : { from: "decided", to: "proud", u: pr }, look: [sm < 1 ? sd * 0.75 * soft(0.25, 0.85, 1 - sm) : sd * 0.7 * (1 - pr), 0.1 * (1 - pr)] }), pose: { root: [sd * 0.16 * (1 - e) - sd * 0.02 * ov, P.hip - 0.02 - 0.12 * (1 - e) + 0.02 * pr, 0], pitch: 3 * (1 - e) - 2 * pr, bend: 5 * (1 - e) - 4 * pr + 4 * light * 0, side: sd * (9 * (1 - e)), twist: -sd * 10 * (1 - e) * 0, head: { yaw: sd * 20 * (1 - e) + sd * 4 * (1 - sm), nod: 4 * (1 - e) - 5 * pr * sm + 3 * (1 - sm), tilt: sd * 4 * (1 - e) }, breath: br, breathAmp: 0.02 + 0.012 * pr } });
    const p1 = pt(0.02, H0), r = { p: add(p1, X([-sd * 0.03, 0, 0.06])), aim: unit(add(mul(out, 0.75), X([0, 0.18, -0.35]))), palm: unit(add(mul(out, 0.4), X([0, 0, -1]))), pose: "hold", pole: [0.75, -1, -0.15] }; const G1 = hold(st, S, r), h0 = hanging(st, Q, { out: 0.03 + 0.42 * light + 0.12 * (1 - e), fwd: 0.06 + 0.25 * light, bend: 1.4 * light }), low = { p: add(pt(0.02, 2.55), X([-sd * 0.05, 0, 0.1])), aim: unit(add(mul(out, 0.9), X([0, -0.15, 0.1]))), palm: unit(add(mul(out, 0.2), X([0, 0, -1]))), pose: "hold", pole: [0.5, -1, 0.35] };
    const off = soft(0.5, 0.95, u); if (o.two && off < 1) go(st, Q, low, h0, off, { via: X([-sd * 0.2, 0, 0.3]) });
    const mid = pt(w / 2, 0), top = pt(w / 2, h); return { people: [st], solids: o.lid === false ? [] : [lidStand(o, { pt, w, h, mid, top, tilt: tilt * sd, a0 })], at: { lidFoot: mid, lidTop: top, lidTilt: tilt * sd, hand: G1.p, headA: J(st).head, headTop: Hp(st, [0, 0.62, 0]) } };
  }, { dur: 1.6 });
}
function lidStand(o, L) {   // a plain board with a head end and a narrower foot, until the real lid comes as art
  const P2 = [[0.16, 0], [0, L.h * 0.72], [L.w * 0.22, L.h], [L.w * 0.78, L.h], [L.w, L.h * 0.72], [L.w - 0.16, 0]].map(([x, y]) => L.pt(x, y)); return { id: "lid", z: (cam) => cam.z(L.pt(L.w / 2, L.h / 2)) - 0.4, sign: (p, cam) => { const q = cam.px(p), A = P2.map((v) => cam.px(v)), x0 = Math.min(...A.map((v) => v[0])), x1 = Math.max(...A.map((v) => v[0])); return q[0] > x0 && q[0] < x1 ? 1 : 0; }, inside: () => 0, blocks: [], svg: (cam) => { const f = cam.px(L.mid), t = cam.px(L.top), fn = typeof o.lid === "function" ? o.lid : null; if (fn) return fn({ x: f[0], y: f[1], k: cam.k, cam, top: t, tilt: Math.atan2(t[0] - f[0], f[1] - t[1]) / D2R, h: L.h * cam.k, w: L.w * cam.k }); const D = P2.map((v) => cam.px(v)); return `<path d="${poly(D)}" fill="${M.yel ?? "#d8a840"}" stroke="${INK}" stroke-width="${f1(lineW(cam.k) * 1.6)}" stroke-linejoin="round"/>`; } };
}
function pointUp(o) {
  const { a } = o, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], g = o.go ?? 0.15;
  return move("pointUp", 130, (t) => {
    const { yaw, X, C } = place(o), u = soft(g, g + 0.32, t), ov = 0.06 * hump((t - g - 0.26) / 0.3), h = o.jump === false ? 0 : soft(g + 0.35, g + 0.5, t), v = ((t - g - 0.35) / 0.42 % 1 + 1) % 1, air = h * hump(v) ** 0.8, sq = h * Math.max(0, Math.cos(v * TAU)) * 0.5, lau = Math.sin(t * 21) * 0.01 * u, st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: faceOf(o, "face", t, 5, { expr: { from: "awe", to: "laugh", u: soft(g + 0.1, g + 0.45, t) }, look: [0, -0.5] }), pose: { root: rootOf(P, -0.02 + 0.2 * air - 0.09 * sq + lau, 0, 0), feet: Object.fromEntries(SIDES.map((s) => [s, { ball: [sdOf(s) * P.hw * 1.3, 0.2 * air, 0.47 * P.foot - 0.05 * air], pitch: 22 * air, planted: air < 0.02, yaw: sdOf(s) * 10 }])), legPole: [0.2, 0, 1], pitch: -2, bend: -3 - 3 * u, side: -sd * 3 * u, head: { nod: -14 * u, yaw: sd * 5 * u, tilt: -sd * 4 * u }, breath: Math.sin(t * 5), breathAmp: 0.02 } });
    const tg = add(C(o.target ?? [sd * 0.5, 6.4, 3]), [0, 0, 0]), q = toward(st, S, tg, 1.2 + ov), r = { p: q.p, aim: q.aim, palm: X([-sd * 0.3, -1, 0.2]), pose: "pointUp", pole: [0.8, -1, -0.1] }; go(st, S, hanging(st, S), r, u, { via: X([sd * 0.2, 0, 0.45]), aimVia: X([0, 0, 0.5]) }); const l = { p: add(J(st)["shoulder" + Q], X([-sd * (0.5 + 0.05 * air), -0.62 + 0.14 * air, 0.25])), aim: X([-sd * 0.7, -0.3 + 0.5 * air, 0.45]), palm: X([0, -1, 0]), pose: "palm", pole: [0.4, -1, -0.5] }; go(st, Q, hanging(st, Q), within(st, Q, l), soft(g + 0.1, g + 0.5, t), { via: X([-sd * 0.05, 0, 0.1]) });
    return { people: [st], solids: [], at: { tip: st.hands[S].target, headA: J(st).head, cap: Hp(st, [0, 0.56, 0]) } };
  }, { dur: 2.4 });
}
function headTurn(o) {
  const { a } = o, P = a.prop, sd = sdOf(o.side ?? "L");
  return move("headTurn", 60, (t) => {
    const { yaw, C } = place(o), u = clamp(val(o.u, t, (t - 0.3) / 1.3)), ey = soft(0, 0.22, u), hd = soft(0.12, 0.8, u), sh = soft(0.35, 1, u), br = Math.sin(t * 1.9) * (1 - 0.7 * hd), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: faceOf(o, "face", t, 2, { expr: { name: "smileDies", lx: 0 }, look: [sd * (0.8 * ey - 0.35 * soft(0.6, 1, u)), 0.25 * hd] }), pose: { root: rootOf(P, -0.015, 0, 0), twist: sd * 24 * sh, side: -sd * 1.5 * sh, bend: 1 + 2 * sh, head: { yaw: sd * 62 * hd, nod: 2 + 5 * hd, tilt: -sd * 4 * hd }, breath: br, breathAmp: 0.022, breathSh: 0.03 * sh } });
    return { people: [st], solids: [], at: { shoulder: J(st)["shoulder" + (o.side ?? "L")], headA: J(st).head } };
  }, { dur: 2.2 });
}
function warn(o) {
  const { a } = o, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], T = o.up ?? 0.35, B = o.beats ?? [0.5, 1.3, 2.1], sit = o.sit !== false;
  return move("warn", 24, (t) => {
    const { yaw, X, C } = place(o), u = soft(T - 0.3, T + 0.05, t), b = bump(B, t, 0.38), sw = drift(t, 2), q = seated({ ...o, face: undefined }, t, { lean: 10 + 5 * u + 2 * b, nod: -3 + 4 * b, turn: 3 * sw + (o.turn ?? 0), tilt: sd * 3 * u, seed: 7 }), st = sit ? q.st : standing(a, { t, yaw, pos: C([0, 0, 0]), pose: { pitch: 4 + 2 * b, bend: 4 + 2 * b, head: { nod: 2 + 4 * b, yaw: 3 * sw + (o.turn ?? 0), tilt: sd * 3 * u }, breath: Math.sin(t * 1.9), breathAmp: 0.02 } }); st.face = faceOf(o, "face", t, 7, { expr: { from: "calm", to: "warn", u }, look: [0.1 * sw, 0] });
    const sh = J(st)["shoulder" + S], r = { p: add(sh, X([sd * 0.12 + 0.03 * sw, 0.12 - 0.08 * b, 0.98 + 0.06 * b])), aim: X([-sd * 0.05, 0.96, 0.18 + 0.4 * b]), palm: X([-sd * 0.55, 0.1, 0.8]), pose: "pointUp", pole: [0.65, -1, 0] }, ty = q.ty, lay = { p: C([sd * (P.sw + 0.12), ty + 0.11, q.zT + 0.2]), aim: X([-sd * 0.5, -0.05, 0.85]), palm: [0, -1, 0], pose: "rest", swing: 34 };
    go(st, S, sit ? lay : hanging(st, S), r, u, { via: X([sd * 0.12, 0, 0.1]) }); if (sit) restArm(st, Q, ty, false); return { people: [st], solids: sit ? solidsOf(o.table === false ? null : q.T, o.stool === false ? null : q.Q) : [], at: { tip: st.hands[S].target, headA: J(st).head } };
  }, { dur: 3 });
}
function atWindow(o) {
  const { a } = o, P = a.prop, S = o.hand ?? "R", sd = sdOf(S), Q = OTHER[S], T = o.turn ?? 1.35, g = sdOf(o.side ?? Q);
  return move("atWindow", 150, (t) => {
    const { yaw, X, C } = place(o), sk = clamp(val(o.shake, t, 1)), e = soft(T, T + 0.15, t), u = soft(T + 0.08, T + 0.62, t), tr = [Math.sin(t * 31) * 0.012, Math.sin(t * 37 + 1) * 0.012, 0].map((v) => v * sk), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.25, face: faceOf(o, "face", t, 7, { expr: { from: "worried", to: "knows", u: soft(T + 0.2, T + 0.7, t) }, look: [g * 0.9 * e * (1 - 0.5 * u), -0.1 * (1 - u)] }), pose: { root: rootOf(P, -0.02, 0, 0), pitch: 3, bend: 4, twist: g * 30 * u, head: { yaw: g * 70 * u, nod: -3 + 4 * u, tilt: -g * 3 * u }, breath: Math.sin(t * 2.4), breathAmp: 0.022, breathSh: 0.03 } });
    const grip = add(C([sd * 0.74, P.shoulder - 0.62, 0.98]), X(tr)), K = candleIn({ grip, axis: X([tr[0] * 2, 1, 0.02]), t, lit: 1, wind: 0.1 * Math.sin(t * 7) * sk }), r = hold(st, S, { p: grip, aim: X([-sd * 0.45, 0.05, 1]), palm: X([-sd, 0, 0.35]), pose: "fist", pole: [0.7, -1, -0.1] }), k2 = add(r.p, sub([0, 0, 0], [0, 0, 0])), w = add(J(st).chest, W(st, [g * -0.02, 0.1, P.shoulder * 0]));
    const cl = surf(st, P.shoulder - 0.42, 0, 0.12), rq = { p: cl.p, aim: X([sd * 0.85, 0.42, 0.1]), palm: mul(cl.n, -1), pose: "chest", pole: [0.9, -1, 0] }; hold(st, Q, rq); void k2; void w;
    return { people: [st], solids: [inHand(K, st, S)], at: { flame: K.flame, candle: grip, headA: J(st).head } };
  }, { dur: 2.2 });
}
const RAW = { piggyback, crouch, holdBowl, dragged, rush, spoonFalls, behindMe, watch, wakeHim, pushLid, spoonGrave, count, standLid, pointUp, headTurn, warn, atWindow };
export const DR_MOVES = Object.fromEntries(Object.entries(RAW).map(([id, f]) => [id, (o) => swinging(f(o), o)]));
