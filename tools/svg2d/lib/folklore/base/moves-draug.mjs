// Movement base: THE MOVES OF WAKE THE DEAD (draug). Built from joints and contacts like moves.mjs; tuned for Ola, Liv and Grandma of people/draug.mjs. P1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { DR_MOVES, rideTurn } from "./folklore/base/moves-draug.mjs";   import { makeOla, makeLiv, makeGrandma, putAt, camAt, fromScreen, hhOf } from "./folklore/base/people/draug.mjs";
//   const m = DR_MOVES.piggyback({ a: makeOla({ cap: false, vest: false }), b: makeLiv({ feet: "sock" }) });   once, outside the frame
//   per frame:  const f = m.at(t), q = DP.at(cam, x, 0, z), r = putAt(f, { x: q.x, y: q.y, m: q.m, yaw });   svg += r.svg;   r.at.<name> = contact points on the screen
//   People stand still at their spot (x, z of the plan = the floor point between the feet); o.travel: true lets a walking move really walk (f.track = where they are).  m.dur = seconds, m.view = the yaw it was made for.
//   Any option marked ~ may be a number or a function t -> number.  Points [X, Y, Z] are hh (hhOf(metres)) in the move's own floor frame: x to THEIR left, y up, z in front of them.  A point you only know on the screen: fromScreen({ x, y, m, yaw }, [px, py], z).
//   o.face / o.faceB = { expr, look, talk, blink, .. } over the acting of the move, or a function t -> the same.  f.people = [a, b].  Things other files draw come in as art: (p) => svg with p = { x, y, k, cam, .. }; left out = a plain stand-in.
//
//   piggyback (1, 2, 13-17)  { a: ola, b: liv, mode: "run" | "walk" | "stand" | "climb" | "fall" | "grab", look~: 0 cheek on his shoulder .. 1 looks back as far as she can, side: "L" | "R" = over which shoulder HE HAS her head (L = screen right when he runs at us),
//                              fear~ 0..1, shout~ 0..1 (he shouts down at the snow), wet~ 0..1 (trousers and coat wet up to there), beat: seconds of one double step (0.62), phase, lean~ (more degrees forward) }
//        climb (16)          u~ 0..1 over the wall, wall: { h: hh (3.86 = 1.0 m), t: hh, y0: ground on his side, y1: ground behind it }. He comes along +z, the wall's middle is z = 0.  at: top (his hand on the stones), knee.  u 0-.25 hand on the wall, .25-.5 up, .5-.68 on top, .68-.88 down, 1 = he runs on
//        fall                u~ 0..1 down onto both knees, one hand in the snow, she stays on.  at: knees, hand
//        grab (15)           grab: [X, Y, Z] = her ankle in the claw, S: "R", pull~ 0..1 (he strains), free~ 0..1 (the boot came off: the leg snaps back to him).  at: ankle, foot, boot (its middle), bootDir
//        at always: headB (her head), cap (top of it), cheek, handsNeck, bootL, bootR, his heels
//   crouch    (19, 20)  { a, b, u~: 0 stands .. 1 down, away~: 0..1 lean away from the point claw, claw: [X, Y, Z], look~: -1..1 }   he squats, she sits between his knees, his arms round her.  at: heads, claw
//   holdBowl  (6, 7, 9, 10) { a: liv, walk: false, lift~: 0..1, to: [X, Y, Z] = who it is held up to, look~ (nod up), bowl: art }   both mittens round the bowl.  at: bowl (bottom, middle), rim, steam, handL, handR
//   dragged   (11)      { a: liv, hold: [X, Y, Z] = mitten and bowl inside the big hand, slide~ 0..1, bowl: art | false }   she is pulled along +z, leans back, the heels slide.  at: grip, wrist, bowl, bootL, bootR
//   rush      (11, 12)  { a: ola, from: hh behind his spot, bowl0: [X, Y, Z] = where he snatches it, target: [X, Y, Z], t0: arrives 0.35, t1: throws 0.62, bowl: art }   at: bowl, tilt (deg), rim, hands; f.flies = seconds since the porridge left (< 0 = still in)
//   spoonFalls (8)      { a: ola, drop: 0.5, up: 0.8, seat, table: true, spoon: art }   at: spoon { x, y }, spoonTilt (deg), seat
//   behindMe  (22)      { a: ola, b: liv, push: 0.45 }   steps before her, arms wide; she looks out beside him.  at: handL, handR
//   watch     (24)      { a: ola, b: liv (cap: false, coat: false), start: [t, ..] = the hammer blows, straw: true }   he sits, her hand in both of his; she sleeps under the blanket, the sock looks out.  at: hands, sock
//   wakeHim   (26)      { a: ola, b: liv, at: 0.45 }   he lies beside the empty straw, starts up; she stands over him.  at: empty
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
import { standing } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach } from "./moves.mjs";
import { walker, kneelTall } from "./moves-pair.mjs";
import { walkPose, run as baseRun } from "./moves-ground.mjs";
import { place, hump, mouthOf } from "./moves-things.mjs";
import { swinging } from "./swing.mjs";
import { bowl as bowlSolid, table as tableSolid, stool } from "./solids.mjs";
import { spoon as spoonThing, candleIn, WOOD } from "./things.mjs";
import * as DR from "../../legend-dr2-look.mjs";
import { taperLine, lineW, INK, f1 } from "./limbs.mjs";
const { M } = DR, TAU = Math.PI * 2, D2R = Math.PI / 180, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" }, SIDES = ["L", "R"], L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const val = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d), J = (st) => solved(st).J, W = (st, v) => mv(Ry(st.yaw), v), Hp = (st, v) => { const s = solved(st); return add(s.J.head, mv(s.Rh, mul(v, st.P.headSize ?? 1))); };
const drift = (t, s) => 0.6 * Math.sin(t * 0.9 + s) + 0.4 * Math.sin(t * 1.7 + 2.1 * s), poly = (P) => `M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`;
const faceOf = (o, k, t, seed, act) => { const f = o[k], g = typeof f === "function" ? f(t) : f ?? {}; return { look: [0, 0], ...act, ...g, blink: g.blink ?? Math.max(blinkAt(t, seed), act?.blink ?? 0) }; };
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
  for (const S of SIDES) { const sd = sdOf(S), hip = add(rt, [sd * P.hw, 0, 0]), ch = R.leg?.[S], kick = R.kick ?? 0, kd = unit([sd * 0.6, -0.1 + 0.04 * kick, 0.66]), kn = add(hip, mul(kd, P.thigh * 0.995)), an = ch ? sJ(ch.ankle) : add(kn, mul(unit([sd * 0.05, -1, -0.12 + 0.2 * kick * sd]), P.shin * 0.99)), pt = ch ? ch.pitch : 24, yw = ch ? 0 : sd * 18;
    st.pose.legPoles[S] = ch ? L3([sd * 0.8, -0.3, 1.2], [sd * 0.3, -1, 0.3], ch.u) : mul(kd, 3); st.pose.feet[S] = { ball: ballFor(P, an, pt, yw), pitch: pt, planted: false, yaw: yw }; }
  st._s = null; return st;
}
// her arms: over his shoulders, the mittens meet on his breastbone
function roundNeck(A, B, g, tuck = 0) {
  const s = solved(A), pts = {}; for (const S of SIDES) { const sd = sdOf(S), top = S === "L", p = add(s.J.chest, mv(s.Ru, [sd * 0.1 + g * 0.03 + (sd === g ? 0 : g * 0.14 * tuck), (top ? 0.08 : -0.03) + 0.1 * tuck, 0.45])), r = { p, aim: mv(s.Ru, [-sd * 0.82, -0.5, 0.06]), palm: mv(s.Ru, [0, 0, -1]), pose: "chest", pole: sd === g ? [0.5, 1.1, 0.1] : [lerp(0.9, 0.2, tuck), lerp(0.75, 1.1, tuck), 0.1] }, q = within(B, S, r, 0.98); reach(B, S, q.p, q); pts[S] = q.p; } return L3(pts.L, pts.R, 0.5);
}
// his arms: under her knees, the hands close round them from below
function holdLegs(A, B, only, tight = 1, g = 1) {
  const j = J(B), out = {}; for (const S of only) { const sd = sdOf(S), k = j["knee" + S], h = j["hip" + S], p = add(L3(k, h, 0.3), W(A, [sd * (sd === g ? 0.13 : 0.19), -0.15, 0.03])), r = { p, aim: W(A, [-sd * 0.3, 0.3, 0.9]), palm: W(A, [-sd * 0.5, 0.85, 0]), pose: "hold", pole: [0.45, -0.3, -1 * tight] }, q = within(A, S, r, 0.985); reach(A, S, q.p, q); out[S] = q.p; } return out;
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
      const pu = clamp(val(o.pull, t, 1)), fr = clamp(val(o.free, t, 0)), sr = Math.sin(t * 5.2), jerk = 0.05 * Math.max(0, sr) * pu * (1 - fr), ln = lerp(15, 27, pu) - 8 * fr, st = standing(a, { t, pose: { root: rootOf(pa, -0.36 * pu - 0.06, 0, 0.12 + jerk + 0.5 * fr), pitch: ln * 0.75, bend: ln * 0.5 + 3 * jerk * 10, side: -g * 2, feet: { L: { ball: [0.26, 0, 1.0 + 0.47 * pa.foot + 0.25 * fr], planted: true, yaw: 6, pitch: 0 }, R: { ball: [-0.26, 0, -1.05 + 0.5 * fr], planted: true, yaw: -8, pitch: 38 } }, legPole: [0.1, -0.2, 1], breath: sr, breathAmp: 0.03, head: { nod: -ln * 0.75 + 6, tilt: -g * 8, yaw: 0 } } });
      const S = o.S ?? "R", sd = sdOf(S), p = o.grab ?? [sd * 0.75, 1.75, -2.35]; return { st, R: { kick: 0.2 * sr, up: 0.04 }, grab: { S, p, fr, pu } }; },
    fall(t, A2) {
      const u = clamp(val(o.u, t, t / 0.7)), K = kneelTall(pa, 10, 1.7), d = soft(0, 0.85, u), hit = hump((u - 0.8) / 0.3) * (u > 0.8 ? 1 : 0), S0 = feetAt(pa, pa.hw * 1.3), feet = {}, legPoles = {}; const ln = lerp(10, 60, d) + 5 * hit;
      for (const S of SIDES) { const lag = S === "R" ? 0 : 0.1, v = soft(lag, 0.8 + lag, u), k = K.feet[S], s0 = S0[S]; feet[S] = { ball: [lerp(s0.ball[0], k.ball[0], v), 0, lerp(s0.ball[2] - 0.25 * (S === "R" ? 1 : -1) * (1 - v), k.ball[2] + 0.35, v)], pitch: lerp(S === "R" ? 24 : 4, k.pitch, v), planted: true, yaw: 0 }; legPoles[S] = L3([sdOf(S) * 0.2, -0.3, 1], add(K.legPoles[S], [0, 0, 0.3]), v); }
      const st = standing(a, { t, pose: { root: [0, lerp(pa.hip - 0.08, K.root[1] - 0.3 - 0.05 * hit, d), lerp(0, K.root[2] + 0.35, d)], feet, legPoles, pitch: ln * 0.6, bend: ln * 0.75, breath: Math.sin(t * 5), breathAmp: 0.03, head: { nod: -42 * d + 12 * hit - 2 + 15 * A2.sh, tilt: -g * 8 } } }); return { st, R: { bounce: -0.07 * hit, up: 0.05 * d, nod: 6 * hit }, one: true, hs: soft(0.45, 0.85, u) }; },
    climb(t, A2) {
      const u = clamp(val(o.u, t, t / 1.4)), h = wall.h, T = wall.t / 2, F = pa.foot, KEYS = [   // u, root [y, z], lean, foot L [y, z, pitch], foot R [y, z, pitch], hand on the stones
        [0, 2.5, -T - 1.0, 14, wall.y0, -T - 0.55, 0, wall.y0, -T - 1.45, 24, 0], [0.14, 2.28, -T - 0.72, 26, wall.y0, -T - 0.5, 0, wall.y0, -T - 1.05, 20, 1], [0.3, 3.7, -T - 0.42, 46, h, -T + 0.42, 8, wall.y0 + 0.9, -T - 0.75, 42, 1], [0.44, h + 1.02, -T + 0.12, 64, h, -T + 0.42, 0, h - 0.9, -T - 0.55, 48, 1],
        [0.58, h + 1.12, 0.1, 52, h, -T + 0.45, 10, h, T - 0.05, 0, 0.6], [0.7, h + 1.05, T * 0.75, 24, h + 0.35, T * 0.55, 30, h, T - 0.02, 26, 0], [0.83, wall.y1 + 2.7, T + 0.75, 10, wall.y1 + 0.35, T + 1.05, 14, wall.y1 + 1.2, T + 0.2, 30, 0], [0.9, wall.y1 + 1.72, T + 0.98, 26, wall.y1, T + 1.2, 0, wall.y1, T + 0.6, 26, 0], [1, wall.y1 + 2.5, T + 1.45, 15, wall.y1, T + 1.9, 0, wall.y1, T + 0.62, 34, 0]];
      let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++; const n = KEYS.length, x = clamp((u - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0])), at = (c) => { const v = (j) => KEYS[clamp(j, 0, n - 1)], T0 = (j) => (j <= 0 || j >= n - 1 ? 0 : (() => { const a1 = (v(j)[c] - v(j - 1)[c]) / (v(j)[0] - v(j - 1)[0]), b1 = (v(j + 1)[c] - v(j)[c]) / (v(j + 1)[0] - v(j)[0]); return a1 * b1 <= 0 ? 0 : 2 * a1 * b1 / (a1 + b1); })()), D = v(i + 1)[0] - v(i)[0], x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * v(i)[c] + (x3 - 2 * x2 + x) * D * T0(i) + (-2 * x3 + 3 * x2) * v(i + 1)[c] + (x3 - x2) * D * T0(i + 1); };
      const ln = at(3), feet = { L: [4, 5, 6], R: [7, 8, 9] }, fe = {}; for (const S of SIDES) { const [y, z, p] = feet[S].map(at), still = Math.abs(y - h) < 0.01 || Math.abs(y - (z < 0 ? wall.y0 : wall.y1)) < 0.01; fe[S] = { ball: [sdOf(S) * (0.26 + 0.05 * hump(u)), y, z + 0.47 * F], pitch: p, planted: false, flat: still, yaw: sdOf(S) * 6 }; }
      const st = standing(a, { t, pose: { root: [0.05 * g * hump(u), at(1), at(2)], feet: fe, pitch: ln * 0.55, bend: ln * 0.6, legPole: [0.32, 0.25, 1], breath: Math.sin(t * 6), breathAmp: 0.02, head: { nod: -ln * 0.55 + 6, tilt: -g * 8, yaw: 0 } } }); return { st, R: { kick: 0.6 * Math.sin(u * 9), up: 0.06 * hump(u) }, one: true, hs: clamp(at(10)), wallY: h, z: at(2) }; } };
  void OP;
  return move("piggyback", { run: 0, walk: 0, stand: 0, climb: 40, fall: 35, grab: 62 }[mode], (t) => {
    const { yaw, C } = place(o), A2 = act(t), Q = body[mode](t, A2), A = Q.st, { fa, fb } = faces(t, A2); A.yaw = yaw; A.pos = C(A.pos); if (o.travel && Q.speed) A.pos = C([0, 0, Q.speed * t]); A.face = fa; A.wet = clamp(val(o.wet, t, 0)); A._s = null; if (mode === "run") A.sway = 0;
    const at = {}, R = { side, look: A2.look, face: fb, ...Q.R }; let G = Q.grab;
    if (G) { const p = add(A.pos, mv(Ry(yaw), sub(G.p, [0, 0, 0]))); let B0 = rider(A, b, t, R); const j = J(B0), home = j["ankle" + G.S], hip = j["hip" + G.S], d = sub(p, hip), m = (b.prop.thigh + b.prop.shin) * 0.992, tight = len(d) > m ? add(hip, mul(d, m / len(d))) : p, e = G.fr * G.fr * (3 - 2 * G.fr); R.leg = { [G.S]: { ankle: add(L3(tight, home, e), [0, 0.35 * hump(G.fr), 0]), pitch: lerp(62, 24, e), u: 1 - e } }; at.miss = len(sub(tight, p)); }
    const B = rider(A, b, t, R); B.wet = A.wet; at.handsNeck = roundNeck(A, B, g, (mode === "fall" ? 0.52 : 0.3) * (Q.hs ?? 0)); const free = Q.one ? "R" : null, both = SIDES.filter((S) => S !== free), hk = holdLegs(A, B, both, 1, g);
    if (G) { const j = J(B), S = G.S, sd = sdOf(S), h = j["hip" + S], k = j["knee" + S], p = add(L3(h, k, lerp(0.62, 0.84, G.fr)), W(A, [sd * (0.12 + 0.3 * hump(G.fr) + 0.08 * G.fr), -0.12, 0.02])); hold(A, S, { p, aim: W(A, [-sd * 0.35, 0.4, 0.75]), palm: W(A, [-sd * 0.6, 0.8, 0]), pose: "hold", pole: [0.9, -0.2, -0.9] }); }
    if (free) { const h0 = (() => { holdLegs(A, B, [free], 1, g); const h = A.hands[free], sd = sdOf(free); return { p: h.target, aim: h.aim, palm: h.palm, pose: "hold", pole: [0.8, -0.3, -1], sd }; })(), sd = h0.sd, sh = J(A)["shoulder" + free], p = mode === "climb" ? C([sd * 0.7, wall.h + 0.05, clamp(Q.z + 0.85, -wall.t / 2 + 0.12, wall.t / 2 - 0.1)]) : [sh[0] + W(A, [sd * 0.36, 0, 0.55])[0], 0.07, sh[2] + W(A, [sd * 0.36, 0, 0.55])[2]]; go(A, free, h0, { p, aim: W(A, [-sd * 0.12, -0.12, 1]), palm: [0, -1, 0], pose: "palm", pole: [1.3, -0.5, -0.5] }, Q.hs, { via: W(A, [sd * 0.3, 0.1, 0.1]) }); at.hand = A.hands[free].target; if (mode === "climb") at.top = p; }
    void hk; const ja = J(A), jb = J(B); Object.assign(at, { headB: jb.head, cap: Hp(B, [0, 0.56, 0]), cheek: Hp(B, [-g * 0.2, -0.15, 0.4]), kneeL: jb.kneeL, kneeR: jb.kneeR, bootL: L3(jb.heelL, jb.toeL, 0.5), bootR: L3(jb.heelR, jb.toeR, 0.5), heelL: ja.heelL, heelR: ja.heelR, toeL: ja.toeL, toeR: ja.toeR, headA: ja.head }); if (G) { at.ankle = jb["ankle" + G.S]; at.foot = at["boot" + G.S]; at.boot = at.foot; at.bootDir = unit(sub(jb["toe" + G.S], jb["heel" + G.S])); }
    if (mode === "fall") { at.knees = [ja.kneeL, ja.kneeR]; }
    return { people: [A, B], solids: b.ride ? B.P.legParts(B) : [], at, track: A.pos, speed: Q.speed ?? 0 };
  }, { dur: mode === "climb" ? 1.4 : mode === "fall" ? 1.4 : mode === "run" ? 1.24 : 2.4 });
}
const RAW = { piggyback };
export const DR_MOVES = Object.fromEntries(Object.entries(RAW).map(([id, f]) => [id, (o) => swinging(f(o), o)]));
