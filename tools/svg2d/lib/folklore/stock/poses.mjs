// Folklore stock: the pose library (21 Dec 2026, Jonny: "more poses for the characters so we can reuse a big base"). Every pose works for child, woman, man,
// elder and tall, from every side (the arms are drawn in depth: hands[S].deep), and is one line in a board:
//
//   import { pose, toPose, held, POSES } from "./poses.mjs";
//   const c = pose(A, "handsOnHips", { hold: 2 });                    // a clip like A.reach(): rest -> pose -> rest; chain it with play()
//   const c = toPose(A, state, "hugKnees", { hold: 3 });              // from any state INTO a pose and stay there (the next toPose starts at c.at(c.dur))
//   const s = held(A, "crouch", { yaw: -40, x: 3 })(t);               // only the pose, breathing, from the first frame (a cut into the shot)
//   const back = toPose(A, c.at(c.dur), "rest");                      // up again
// o = { yaw (deg, any; default 35 x the actor's dir), x (lane hh), side "R" | "L" (the acting hand; default the one nearer to the camera), hold s, dur s (the way
//       in), expr (any stock expression), look, headYaw, headNod (added), seat (hh, sit poses), wall (hh from the pelvis to the wall / door), at (your own touch point) }
// The list with what each one is for: POSES below (also the sheet proof/poses-sheet.mjs). Two people (holding hands, hugs, carrying): pairs.mjs. Running: run.mjs.
// Coming down or up goes through a crouch, feet step, hands swing out round the body. Wrap in live() for the small life; hands of a pose stay where they are.
import { stand, layer } from "../../kit/moves.mjs";
import { Ry, mv, torso, solve, ik2, add, sub, mul, unit, len, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { bridge } from "./actions.mjs";

const ease = smooth, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" }, TAU = 2 * Math.PI;
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// one arm of any pose: the palm of hand s lies on X (figure space), the elbow points from the shoulder along `pole`
export function palmTo(P, p, s, X, pole, q = {}) {
  const T = torso(p, P), sh = s === "L" ? T.sL : T.sR, off = (q.off ?? 0.45) * P.hand, pl = add(sh, pole); let W = X;
  for (let i = 0; i < 6; i++) { const r2 = ik2(sh, W, P.ua, P.fa, pl), d = q.aim ? unit(q.aim) : unit(sub(r2.end, r2.joint)); W = sub(X, mul(d, off)); }
  const d = sub(W, sh), l = len(d), m = 0.985 * (P.ua + P.fa); if (l > m) W = add(sh, mul(d, m / l));
  p.hands[s] = { at: W, elbow: pl, pose: q.pose ?? "open", deep: true, ...(q.aim ? { aim: q.aim } : {}), ...(q.layer ? { layer: q.layer } : {}), ...(q.over ? { over: q.over } : {}), ...(q.edge != null ? { edge: q.edge } : {}), ...(len(sub(X, T.head)) < 0.8 ? { touch: "self" } : {}) };   // a palm put on the own head: handcheck knows it is meant
}
// ---- the builder: a rest stand to change, then the hands by the point the PALM touches
function kit(A, t, o) {
  const { person, P } = A, r = A.rest(t), p = JSON.parse(JSON.stringify(r.pose)), S = o.side ?? (Math.sin((o.yaw ?? r.Y) * D2R) >= 0 ? "R" : "L"), leg = P.thigh + P.shin;
  p.legPoles = undefined; p.cloth = { run: 0, kneel: 0, sit: 0, tent: 0 };
  const K = {
    A, P, p, t, o, S, O: OTHER[S], sd: sdOf(S), leg, kind: person.kind, breath: 0.5 - 0.5 * Math.cos(TAU * t / 3.4),
    body(v) { Object.assign(p, v); return K; },
    head(v) { p.head = { ...p.head, nod: 0, ...v }; return K; },
    feet(f) { for (const s of ["L", "R"]) p.feet[s] = { pitch: 0, planted: true, yaw: 0, ...(f[s] ?? { ...f.both, ball: [sdOf(s) * f.both.ball[0], f.both.ball[1], f.both.ball[2]], yaw: sdOf(s) * (f.both.yaw ?? 0) }) }; return K; },
    knees(L, R) { p.legPoles = { L, R: R ?? [-L[0], L[1], L[2]] }; return K; },
    get T() { return torso(p, P); },
    get J() { return solve(p, P).J; },
    chest(v) { const T = K.T; return add(T.chest, mv(T.Ru, v)); },
    pelvis(v) { const T = K.T; return add(T.root, mv(T.Rl, v)); },
    face(v) { const T = K.T; return add(T.head, mv(T.Rh, v)); },
    // hand s: the palm lies on X; pole = where the elbow points, from the shoulder; q = { off (palm to wrist, part of the hand), aim, pose, layer, over }
    hand(s, X, pole, q = {}) { palmTo(P, p, s, X, pole, q); return K; },
    both(f) { for (const s of ["L", "R"]) f(s, sdOf(s)); return K; },
    hang(s, out = 0.1, fwd = 0, bend = 12) { const T = K.T, sh = s === "L" ? T.sL : T.sR, sd = sdOf(s), a = fwd * D2R, b = (fwd + bend) * D2R, E = add(sh, mul(unit([sd * out, -Math.cos(a), Math.sin(a)]), P.ua)); p.hands[s] = { at: add(E, mul(unit([sd * out * 0.4, -Math.cos(b), Math.sin(b)]), P.fa)), elbow: E, pose: "open", deep: true }; return K; },
    // the pelvis h over the ankles (part of the leg), z behind (-) or before the feet; the feet stay
    drop(h, z = 0) { p.root = [p.root[0], P.ankle + h * leg, z]; return K; },
  };
  return K;
}
// feet for a squat: heels up as far as the ankle needs
const squatFeet = (K, x, z, pitch, yaw = 8) => K.feet({ both: { ball: [x, 0, z], pitch, yaw } });
const kneeling = (K, up) => {   // both knees on the floor; up 0 = sitting on the heels, 1 = the thighs upright
  const { P, leg } = K, kz = 0.16 * leg, r = 0.5 * P.legW * 0.72;
  const thU = up ? 4 * D2R : 68 * D2R, y = r + P.thigh * Math.cos(thU), z = kz - P.thigh * Math.sin(thU);
  K.body({ root: [0, y, z] });
  const x = P.hw * 1.05, back = kz - P.shin * 0.985;
  K.feet({ both: { ball: [x, 0.62 * P.ankle, back - 0.4 * P.foot], pitch: 150, yaw: 0, planted: false } });
  return K.knees([0.12, -0.1, 1]).body({ cloth: { run: 0, kneel: 1, sit: 0 } });
};
const seated = (K, seat, z = 0) => { const { P } = K; K.body({ root: [0, seat + 0.12, z], cloth: { run: 0, kneel: 0, sit: 1, tent: 0, lap: K.lapW ?? 0.5 } }); const fz = Math.min(P.thigh * 0.98 + 0.42 * P.foot, z + P.thigh + 0.4 * P.foot); return K.feet({ both: { ball: [P.hw * 1.15, 0, fz], yaw: 6 } }).knees([0.25, 0.2, 1]); };
const floorSit = (K) => K.body({ root: [0, 0.34, 0], cloth: { run: 0, kneel: 0, sit: 0, tent: 1 } });
const lap = (K, s, u = 0.6, up = 0.17) => { const J = K.J; return add(lerp3(J["hip" + s], J["knee" + s], u), [0, up, 0]); };

// ---- the poses. low: gets there through a crouch. group = the sheet it is shown on
export const POSES = {
  // standing, one person
  handsOnHips: { group: "stand", use: "sure of themselves, waiting, telling off", f: (K) => K.body({ bend: -2 }).head({ nod: 0 }).both((s, sd) => K.hand(s, K.pelvis([sd * (K.P.hw + 0.2), 0.36, 0.1]), [sd * 2.4, -0.7, -0.9], { off: 0.3, aim: [-sd * 0.35, -0.75, 0.55] })) },
  handOnHip: { group: "stand", use: "relaxed, cheeky, doubting", f: (K) => K.body({ side: -K.sd * 3 }).head({ tilt: K.sd * 4 }).hand(K.S, K.pelvis([K.sd * (K.P.hw + 0.2), 0.36, 0.1]), [K.sd * 2.4, -0.7, -0.9], { off: 0.3, aim: [-K.sd * 0.35, -0.75, 0.55] }).hang(K.O, 0.12, 2) },
  crossedArms: { group: "stand", use: "closed, stubborn, cold", f: (K) => K.body({ bend: -2 }).head({ nod: 2 }).hand(K.O, K.chest([K.sd * 0.34 * K.P.sw / 0.56, -0.86, 0.36]), [-K.sd * 1.0, -1.5, 0.3], { pose: "grip", off: 0.2, over: 0 }).hand(K.S, K.chest([-K.sd * 0.34 * K.P.sw / 0.56, -0.7, 0.42]), [K.sd * 1.0, -1.5, 0.3], { off: 0.3, over: 1 }) },
  handsBehind: { group: "stand", use: "polite, hiding something, strolling", f: (K) => K.body({ bend: -3 }).both((s, sd) => K.hand(s, K.pelvis([-sd * 0.04, 0.28, -0.42]), [sd * 1.3, -1, -1.3], { off: 0.35, pose: "grip", edge: 0.1 })) },
  wave: { group: "stand", use: "greeting, calling (moves)", f: (K) => { const w = Math.sin(TAU * K.t * 1.5); return K.head({ tilt: K.sd * 3 }).hand(K.S, add(K.T[K.S === "L" ? "sL" : "sR"], [K.sd * (0.62 + 0.2 * w), 0.72 * K.P.fa, 0.25]), [K.sd * 1.6, -1, 0.1], { off: 0.1, aim: [K.sd * (0.1 + 0.45 * w), 1, 0.1] }); } },
  beckon: { group: "stand", use: "come here (moves)", f: (K) => { const w = 0.5 - 0.5 * Math.cos(TAU * K.t * 1.1); return K.head({ nod: 3 }).hand(K.S, add(K.T[K.S === "L" ? "sL" : "sR"], [K.sd * 0.3, -0.5 + 0.25 * w, 1.35 - 0.35 * w]), [K.sd * 0.8, -1.4, 0.2], { off: 0.1, aim: [-K.sd * 0.15, 0.25 + 1.3 * w, 1 - 1.0 * w] }); } },
  shrug: { group: "stand", use: "don't know, helpless", f: (K) => K.body({ breath: 1, breathAmp: 0.02, breathSh: 0.13 }).head({ tilt: 6, nod: -2 }).both((s, sd) => K.hand(s, add(K.T[s === "L" ? "sL" : "sR"], [sd * 0.82, -0.92, 0.5]), [sd * 0.5, -1.6, -0.5], { off: 0.1, aim: [sd * 1, 0.35, 0.4] })) },
  think: { group: "stand", use: "thinking, not believing it", f: (K) => K.head({ nod: 4, tilt: K.sd * 5 }).hand(K.O, K.chest([K.sd * 0.3, -0.92, 0.36]), [-K.sd * 1, -1.5, 0.2], { pose: "grip", off: 0.2 }).hand(K.S, K.face([K.sd * 0.1, -0.5, 0.4]), [K.sd * 0.35, -1.6, 0.9], { off: 0.45, aim: [-K.sd * 0.25, 1, 0.1], pose: "grip", over: 1 }) },
  hush: { group: "stand", use: "be quiet, a secret", expr: "calm", f: (K) => K.body({ bend: 4 }).head({ nod: 4 }).hand(K.S, K.face([0.02, -0.3, 0.52]), [K.sd * 1.1, -1.5, 0.5], { off: 0.95, aim: [-K.sd * 0.12, 1, 0], pose: "point", over: 1 }) },
  coverMouth: { group: "stand", use: "shock, holding in a scream", expr: "fear", f: (K) => K.body({ bend: 3, breath: 1, breathAmp: 0.02, breathSh: 0.06 }).head({ nod: 3 }).both((s, sd) => K.hand(s, K.face([sd * 0.05, -0.3, 0.46 + (s === K.S ? 0.06 : 0)]), [sd * 1.3, -1.2, 0.4], { off: 0.5, aim: [-sd * 0.8, 0.7, 0], over: s === K.S ? 1 : 0 })) },
  handOverMouth: { group: "stand", use: "one hand on the mouth: horror, or not breathing", expr: "fear", f: (K) => K.head({ nod: 2 }).hand(K.S, K.face([0, -0.3, 0.48]), [K.sd * 0.7, -1.4, 0.5], { off: 0.5, aim: [-K.sd * 0.7, 0.8, 0], over: 1 }) },
  handsOnCheeks: { group: "stand", use: "oh no", expr: "fear", f: (K) => K.body({ bend: 2 }).both((s, sd) => K.hand(s, K.face([sd * 0.4, -0.2, 0.26]), [sd * 1.2, -1.4, 0.5], { off: 0.5, aim: [sd * 0.05, 1, 0.05], over: 1 })) },
  coverEars: { group: "stand", use: "can't bear the sound", expr: { state: "fear", blink: 1 }, f: (K) => K.body({ bend: 10 }).head({ nod: 12 }).both((s, sd) => K.hand(s, K.face([sd * 0.47, 0, 0.02]), [sd * 2, -0.7, 0.4], { off: 0.5, aim: [-sd * 0.12, 1, 0], over: 1 })) },
  pray: { group: "stand", use: "praying, begging", f: (K) => K.body({ bend: 4 }).head({ nod: 14 }).both((s, sd) => K.hand(s, K.chest([sd * 0.05, -0.42, 0.56]), [sd * 1.3, -1.3, 0.1], { off: 0.45, aim: [0, 1, 0.22], over: 1 })) },
  bow: { group: "stand", use: "greeting, sorry, serving", f: (K) => K.body({ pitch: 26, bend: 14 }).head({ nod: 8 }).both((s) => K.hand(s, lap(K, s, 0.55, 0.05), [sdOf(s) * 0.8, -0.8, -0.8], { off: 0.3 })) },
  clutchChest: { group: "stand", use: "fright, pain, love", f: (K) => K.body({ bend: 5 }).head({ nod: 4 }).hand(K.S, K.chest([K.sd * -0.1, -0.42, 0.42]), [K.sd * 1.3, -1.4, 0.2], { off: 0.45, aim: [-K.sd * 1, 0.25, 0], over: 1 }) },
  hugSelf: { group: "stand", use: "cold, scared, alone", expr: "fear", f: (K) => K.body({ bend: 8, breath: 1, breathAmp: 0.02, breathSh: 0.07 }).head({ nod: 5 }).both((s, sd) => K.hand(s, K.chest([-sd * (K.P.sw + 0.02), -0.5 - (s === K.S ? 0 : 0.14), 0.24]), [sd * 0.8, -1.5, 0.5], { off: 0.45, aim: [-sd * 1, 0.2, -0.3], over: s === K.S ? 1 : 0 })) },
  shield: { group: "stand", use: "arms up against a blow or a light", expr: "fear", f: (K) => K.body({ pitch: -5, bend: -5, side: -K.sd * 3 }).head({ nod: 12, yaw: -K.sd * 18 }).both((s, sd) => K.hand(s, K.face([sd * 0.14, 0.05 + (s === K.S ? 0.18 : -0.12), 0.85]), [sd * 1.5, -0.9, 0.6], { off: 0.3, aim: [-sd * 0.5, 1, 0.2], over: 1 })) },
  armsOut: { group: "stand", use: "sleepwalker, the dead, blind in the dark", f: (K) => K.both((s, sd) => K.hand(s, add(K.T[s === "L" ? "sL" : "sR"], [sd * -0.05, -0.08, 0.97 * (K.P.ua + K.P.fa) + 0.2]), [sd * 0.6, -1, 0.6], { off: 0.3, aim: [0, -0.35, 1] })) },
  protect: { group: "stand", use: "arms spread: stand between the danger and someone", expr: "stern", f: (K) => K.body({ bend: 4 }).feet({ both: { ball: [K.P.hw + 0.22, 0, 0.42 * K.P.foot], yaw: 12 } }).drop(0.955).both((s, sd) => K.hand(s, add(K.T[s === "L" ? "sL" : "sR"], [sd * 0.94 * (K.P.ua + K.P.fa) * 0.86, -0.5 * (K.P.ua + K.P.fa), -0.05]), [sd * 0.5, -1, -0.8], { off: 0.2, aim: [sd * 1, 0.1, 0.1] })) },
  holdUp: { group: "stand", use: "a lantern, a key, a candle: draw the prop at the hand", f: (K) => K.hand(K.S, add(K.T[K.S === "L" ? "sL" : "sR"], [K.sd * 0.42, -0.08, 1.3 * K.P.ua]), [K.sd * 0.7, -1.4, 0.2], { pose: "hold", off: 0.3, over: 1 }) },
  handsHeld: { group: "stand", use: "shy, waiting: hands folded in front", f: (K) => K.head({ nod: 5 }).both((s, sd) => K.hand(s, K.pelvis([-sd * 0.02, 0.18, 0.4 + (s === K.S ? 0.05 : 0)]), [sd * 1.2, -1.3, -0.3], { off: 0.35, aim: [-sd * 0.7, -0.8, 0.1], over: s === K.S ? 1 : 0 })) },
  lookBack: { group: "stand", use: "over the shoulder; best from behind (yaw 145-180)", yaw: 160, f: (K) => K.body({ twist: 16 * K.sd }).head({ yaw: 78 * K.sd, nod: 3 }) },
  tired: { group: "stand", use: "beaten, exhausted, sad", f: (K) => K.body({ bend: 17, pitch: 3 }).head({ nod: 24 }).drop(0.965, 0).both((s) => K.hang(s, 0.04, 12, 8)) },
  handsOnKnees: { group: "stand", use: "out of breath, looking down at a child", f: (K) => K.feet({ both: { ball: [K.P.hw + 0.08, 0, 0.42 * K.P.foot], yaw: 8 } }).drop(0.93, -0.12).body({ pitch: 34, bend: 14, breathAmp: 0.05, breath: 0.5 - 0.5 * Math.cos(TAU * K.t / 1.2) }).head({ nod: -22 }).both((s, sd) => { const J = K.J; K.hand(s, add(J["knee" + s], [sd * 0.04, 0.16, 0.12]), [sd * 0.8, -0.6, -0.9], { off: 0.3 }); }) },
  leanWall: { group: "wall", use: "back against a wall (wall behind them)", f: (K) => { const w = -(K.o.wall ?? 0.34); return K.feet({ both: { ball: [K.P.hw + 0.02, 0, 0.42 * K.P.foot + 0.42], yaw: 6 } }).drop(0.97, 0.02).body({ pitch: -5 }).head({ nod: 6 }).both((s, sd) => K.hand(s, [sd * (K.P.sw + 0.26), K.p.root[1] + 0.1, w], [sd * 1.4, -1, -0.6], { off: 0.4, aim: [sd * 0.25, -1, -0.1], edge: 0.4 })); } },
  pressWall: { group: "wall", use: "hiding flat against a wall or a door: something passes", expr: "fear", f: (K) => { const w = -(K.o.wall ?? 0.34); return K.body({ breath: 1, breathAmp: 0.03, breathSh: 0.08 }).head({ yaw: 38 * K.sd, nod: -4 }).both((s, sd) => K.hand(s, [sd * (K.P.sw + 0.6), K.T.chest[1] - 1.42, w], [sd * 0.75, -1.2, -0.3], { off: 0.4, aim: [sd * 0.8, -0.45, 0], edge: 0.4 })); } },
  listenDoor: { group: "wall", use: "an ear and both hands on a door (side view)", yaw: 90, f: (K) => { const w = K.o.wall ?? 0.95; return K.body({ pitch: 7, bend: 3 }).head({ yaw: K.sd * 62, tilt: 0, nod: 0 }).both((s, sd) => K.hand(s, [sd * 0.42, K.T.chest[1] - (s === K.S ? 0.25 : 0.02), w], [sd * 0.9, -1.5, -0.2], { off: 0.5, aim: [sd * 0.05, 1, 0.12], over: 1 })); } },
  pushDoor: { group: "wall", use: "holding a door shut, pushing (side view)", yaw: 90, expr: "stern", f: (K) => { const w = K.o.wall ?? 1.7, j = 0.02 * Math.sin(TAU * K.t * 7); return K.feet({ L: { ball: [0.24, 0, 0.25 * K.leg], yaw: 4 }, R: { ball: [-0.24, 0, -0.42 * K.leg], pitch: 24 } }).drop(0.9, 0.02 + j).body({ pitch: 22, bend: 6 }).head({ nod: 6 }).both((s, sd) => K.hand(s, [sd * 0.4, K.T.chest[1] + 0.05, w], [sd * 0.7, -1.4, -0.2], { off: 0.45, aim: [0, 1, 0.1], over: 1 })); } },
  knock: { group: "wall", use: "knocking at a door (moves; side or 3/4 view)", yaw: 80, f: (K) => { const w = K.o.wall ?? 1.25, u = K.t % 1.6, h = u < 0.9 ? Math.max(0, Math.sin(TAU * u / 0.3)) : 0; return K.head({ nod: 2 }).hand(K.S, [K.sd * 0.2, K.T.head[1] - 0.45, w - 0.3 * h], [K.sd * 0.8, -1.5, 0.1], { off: 0.6, aim: [0, 0.9, 0.5 + 0.3 * h], pose: "grip", over: 1 }); } },
  peek: { group: "wall", use: "round a corner: the edge is on the side of `side`", expr: "calm", f: (K) => K.feet({ both: { ball: [K.P.hw + 0.02, 0, 0.42 * K.P.foot], yaw: 4 } }).body({ side: K.sd * 13, bend: 5, root: [K.p.root[0] + K.sd * 0.1, K.p.root[1] - 0.05, K.p.root[2]] }).head({ tilt: K.sd * 9, nod: 2 }).hand(K.S, K.chest([K.sd * (K.P.sw + 0.3), -0.35, 0.42]), [K.sd * 1.4, -1.3, 0.1], { off: 0.4, aim: [-K.sd * 0.2, 1, 0.1], over: 1 }).hang(K.O, 0.1, 4) },
  // low
  crouch: { group: "low", low: true, use: "ducked, ready, looking at something on the floor", f: (K) => squatFeet(K, K.P.hw + 0.12, 0.3 * K.leg, 26).drop(0.4, -0.08).body({ pitch: 24, bend: 12, cloth: { run: 0, kneel: 0, sit: 0, tent: 1 } }).head({ nod: -16 }).knees([0.35, 0.3, 1]).both((s) => K.hand(s, lap(K, s, 0.92, 0.14), [sdOf(s) * 1.1, -0.7, -0.5], { off: 0.25 })) },
  hide: { group: "low", low: true, use: "in a closet, under a table: knees up, a hand on the mouth, not breathing", expr: "fear", f: (K) => floorSit(K).feet({ both: { ball: [K.P.hw * 0.9, 0, 0.46 * K.leg], yaw: 2 } }).knees([0.02, 1, 0.5]).body({ bend: 13, pitch: 5, breath: 1, breathAmp: 0.02, breathSh: 0.05 + 0.015 * Math.sin(TAU * K.t / 1.1) }).head({ nod: 3 }).hand(K.O, add(K.J["knee" + K.S], [K.sd * 0.02, -0.42, 0.26]), [-K.sd * 1.2, -1, 0.3], { off: 0.3, aim: [K.sd * 1, -0.15, 0.1], over: 1 }).hand(K.S, K.face([0, -0.3, 0.48]), [K.sd * 0.75, -1.3, 0.5], { off: 0.5, aim: [-K.sd * 0.75, 0.8, 0], over: 2 }) },
  hugKnees: { group: "low", low: true, use: "sitting on the floor, sad or scared", f: (K) => floorSit(K).feet({ both: { ball: [K.P.hw * 0.9, 0, 0.48 * K.leg], yaw: 2 } }).knees([0.02, 1, 0.5]).body({ bend: 15, pitch: 6 }).head({ nod: 6 }).both((s, sd) => { const J = K.J; K.hand(s, add(lerp3(J["knee" + OTHER[s]], J["ankle" + OTHER[s]], s === K.S ? 0.36 : 0.5), [sd * -0.05, 0, 0.24]), [sd * 1.3, -0.9, 0.4], { off: 0.35, aim: [-sd * 1, -0.1, 0.05], over: s === K.S ? 2 : 1 }); }) },
  cower: { group: "low", low: true, use: "arms over the head, making themselves small", expr: { state: "fear", blink: 1 }, f: (K) => squatFeet(K, K.P.hw + 0.02, 0.26 * K.leg, 30).drop(0.33, -0.1).body({ pitch: 26, bend: 22, cloth: { run: 0, kneel: 0, sit: 0, tent: 1 } }).head({ nod: 26 }).knees([0.2, 0.4, 1]).both((s, sd) => K.hand(s, K.face([sd * 0.2, 0.5, 0.02]), [sd * 1.5, 0.2, 0.9], { off: 0.45, aim: [-sd * 0.8, 0.25, -0.7], over: 1 })) },
  crossLegged: { group: "low", low: true, use: "sitting on the floor, a story, a fire", f: (K) => floorSit(K).feet({ L: { ball: [-0.32, 0.04, 0.42 * K.leg], yaw: -62, planted: true }, R: { ball: [0.32, 0.02, 0.3 * K.leg], yaw: 62, planted: true } }).knees([1.4, 0.4, 0.75]).body({ bend: 7 }).head({ nod: 2 }).both((s, sd) => K.hand(s, add(K.J["knee" + s], [-sd * 0.12, 0.16, 0.02]), [sd * 0.9, -0.9, -0.6], { off: 0.3, over: 1 })) },
  sitFloor: { group: "low", low: true, use: "legs out, leaning back on the hands; fallen down", f: (K) => floorSit(K).feet({ L: { ball: [0.26, 0.62 * K.P.foot, 0.94 * K.leg], pitch: -66, planted: false }, R: { ball: [-0.26, 0, 0.62 * K.leg], pitch: 0 } }).knees([0.05, 1, 0.3]).body({ pitch: -20, bend: 6 }).head({ nod: 8 }).both((s, sd) => K.hand(s, [sd * (K.P.sw + 0.28), 0.1, -0.62 * K.leg * 0.75], [sd * 0.7, 0, -1.4], { off: 0.25, aim: [sd * 0.6, -0.25, -0.75], edge: 0.2 })) },
  kneel: { group: "low", low: true, via: ["kneelOne", "kneelUp"], use: "on both knees, sitting on the heels; hands on the thighs", f: (K) => kneeling(K, 0).body({ bend: 3 }).head({ nod: 4 }).both((s, sd) => K.hand(s, lap(K, s, 0.62, 0.2), [sd * 1, -0.9, -0.5], { off: 0.3, aim: [-sd * 0.25, -0.3, 1], over: 1 })) },
  kneelUp: { group: "low", low: true, via: ["kneelOne"], use: "upright on both knees: begging, at a bed, eye to eye with a child", f: (K) => kneeling(K, 1).body({ bend: 3 }).head({ nod: 3 }).both((s) => K.hang(s, 0.12, 8, 16)) },
  beg: { group: "low", low: true, via: ["kneelOne"], use: "on both knees, hands together, looking up", expr: "tearful", f: (K) => kneeling(K, 1).body({ bend: 4, pitch: 4 }).head({ nod: -14 }).both((s, sd) => K.hand(s, K.chest([sd * 0.05, -0.28, 0.68]), [sd * 1.2, -1.3, 0.2], { off: 0.45, aim: [0, 1, 0.3], over: 1 })) },
  kneelOne: { group: "low", low: true, via: [], use: "one knee down: down to a child, looking at a track, a promise", f: (K) => { const { P, leg } = K, r = 0.36 * P.legW; K.body({ root: [0, r + P.thigh * 0.985, 0.02], cloth: { run: 0, kneel: 0.75, sit: 0.2 } }); const b = K.O, f = K.S; return K.feet({ [f]: { ball: [sdOf(f) * (P.hw + 0.06), 0, 0.5 * leg + 0.1], pitch: 0, yaw: sdOf(f) * 6 }, [b]: { ball: [sdOf(b) * P.hw, 0, -P.shin * 0.93], pitch: 62, planted: true } }).knees([0.1, 0.2, 1]).body({ bend: 5 }).head({ nod: 5 }).hand(f, lap(K, f, 0.88, 0.2), [sdOf(f) * 1, -0.8, -0.4], { off: 0.3, over: 1 }).hang(b, 0.12, 6, 14); } },
  pickUp: { group: "low", low: true, use: "taking something off the floor; the hand is at `at` or on the floor in front", f: (K) => squatFeet(K, K.P.hw + 0.1, 0.24 * K.leg, 24).drop(0.46, -0.1).body({ pitch: 38, bend: 18, cloth: { run: 0, kneel: 0, sit: 0, tent: 1 } }).head({ nod: 6 }).knees([0.35, 0.3, 1]).hand(K.S, K.o.at ?? [K.sd * 0.1, 0.12, 0.62 * K.leg], [K.sd * 0.8, -1, -0.2], { off: 0.45, aim: [0, -1, 0.4], over: 1 }).hand(K.O, lap(K, K.O, 0.9, 0.14), [-K.sd * 1, -0.6, -0.4], { off: 0.25 }) },
  allFours: { group: "low", low: true, via: ["kneelOne", "kneelUp"], use: "hands and knees: fell down, looking under a bed", yaw: 80, f: (K) => { kneeling(K, 1); const { P, p } = K; K.body({ root: [0, 0.16 + P.thigh * 0.97, p.root[2]], pitch: 74, bend: 8, noTails: true }).head({ nod: -34 }); const T = K.T; return K.both((s, sd) => K.hand(s, [sd * (P.sw - 0.04), 0.08, (s === "L" ? T.sL : T.sR)[2] + 0.1], [sd * 0.3, -0.6, -1], { off: 0.2, aim: [sd * 0.1, -0.15, 1] })); } },
  // on a seat (seat = its height, default the knee height)
  sit: { group: "sit", low: true, via: [], use: "on a chair, bed or step, hands in the lap; also from the front", f: (K) => seated(K, K.o.seat ?? K.P.knee).body({ bend: 3 }).head({ nod: 3 }).both((s, sd) => K.hand(s, add(lap(K, s, 0.45, 0.22), [-sd * 0.16, 0, s === K.S ? 0.05 : 0]), [sd * 1.1, -1, -0.4], { off: 0.35, aim: [-sd * 0.75, -0.15, 0.6], over: s === K.S ? 1 : 0 })) },
  sitForward: { group: "sit", low: true, via: [], use: "leaning in, elbows on the knees: listening, worried", f: (K) => seated(Object.assign(K, { lapW: 1 }), K.o.seat ?? K.P.knee).body({ pitch: 24, bend: 14 }).head({ nod: -20 }).both((s, sd) => { const J = K.J; K.hand(s, add(lerp3(J.kneeL, J.kneeR, 0.5), [sd * 0.05, 0.42, 0.24]), sub(add(J["knee" + s], [sd * 0.05, 0.2, -0.3]), K.T[s === "L" ? "sL" : "sR"]), { off: 0.35, aim: [-sd * 0.5, 0.1, 0.6], pose: "grip", over: s === K.S ? 1 : 0 }); }) },
  sitDespair: { group: "sit", low: true, via: [], use: "the face in both hands", expr: { state: "tearful", blink: 1 }, f: (K) => seated(Object.assign(K, { lapW: 1 }), K.o.seat ?? K.P.knee).body({ pitch: 28, bend: 20 }).head({ nod: 22 }).both((s, sd) => K.hand(s, K.face([sd * 0.17, -0.02, 0.44]), sub(add(K.J["knee" + s], [sd * 0.05, 0.2, -0.3]), K.T[s === "L" ? "sL" : "sR"]), { off: 0.5, aim: [-sd * 0.1, 1, 0], over: 1 })) },
  sitTable: { group: "sit", low: true, via: [], use: "both forearms on a table (`table` = its height)", f: (K) => { const seat = K.o.seat ?? K.P.knee; return seated(K, seat).body({ pitch: 5, bend: 5 }).head({ nod: 2 }).both((s, sd) => K.hand(s, [sd * 0.18, (K.o.table ?? Math.max(seat + 0.62, K.T.chest[1] - 1.12)) + 0.1, 1.15], [sd * 1.1, -0.9, 0.1], { off: 0.3, aim: [-sd * 0.5, 0, 0.8], over: 1 })); } },
  // in the air
  leap: { group: "act", use: "the top of a jump (jump() makes the whole move)", yaw: 80, f: (K) => K.body({ root: [0, K.P.hip + 0.55, 0], pitch: 8, bend: 4, cloth: { run: 0.8, kneel: 0, sit: 0 } }).head({ nod: -8 }).feet({ L: { ball: [0.22, 0.95 * 0.62 * K.leg, 0.42 * K.leg], pitch: 20, planted: false }, R: { ball: [-0.22, 0.42 * K.leg, -0.42 * K.leg], pitch: 74, planted: false } }).both((s, sd) => K.hand(s, add(K.T[s === "L" ? "sL" : "sR"], [sd * 0.8, -0.3, 0.95]), [sd * 1.3, -0.9, -0.7], { off: 0.2, aim: [sd * 0.5, 0.4, 0.8] })) },
};

// a state of a pose at time t (its breathing and its own movement)
export function held(A, name, o = {}) {
  if (name === "rest") return (t) => ({ ...A.rest(t), Y: o.yaw ?? A.rest(t).Y, x: o.x ?? 0 });
  const D = POSES[name]; if (!D) throw new Error(`poses: unknown pose ${name}; known: ${Object.keys(POSES).join(", ")}`);
  const Y = o.yaw ?? (D.yaw != null ? D.yaw * A.dir : A.rest(0).Y);
  return (t) => {
    const K = kit(A, t, { ...o, yaw: Y }); K.p.expr = D.expr ?? "calm"; D.f(K); const p = K.p;
    if (o.expr) p.expr = o.expr;
    if (o.look != null) p.expr = { ...(typeof p.expr === "string" ? { state: p.expr } : p.expr), look: o.look };
    if (o.headYaw) p.head = { ...p.head, yaw: (p.head.yaw ?? 0) + o.headYaw }; if (o.headNod) p.head = { ...p.head, nod: (p.head.nod ?? 0) + o.headNod };
    return { pose: p, Y, x: o.x ?? 0 };
  };
}

const flat = (s) => { const py = s.pose.yaw ?? 0; return { pose: { ...s.pose, yaw: 0 }, Y: (s.Y ?? s.yaw ?? 0) + py, x: s.x ?? 0, ...(s.z != null ? { z: s.z } : {}) }; };
const num = (v) => (v === true ? 1 : +(v ?? 0));
// blend(A, B, u): bridge() plus what the deep arms need: the depth of the arm eases, the hand goes round the body and never through it, the elbow keeps its side
export function blend(a, b, u, o = {}) {
  a = flat(a); b = flat(b); const r = bridge(a, b, u, o), e = ease(u), arc = Math.sin(Math.PI * e);
  for (const S of ["L", "R"]) {
    const ha = a.pose.hands?.[S], hb = b.pose.hands?.[S], h = r.pose.hands?.[S]; if (!h?.at || !ha?.at || !hb?.at) continue;
    const m = len(sub(sub(ha.at, a.pose.root), sub(hb.at, b.pose.root))), w = arc * Math.min(0.42, 0.24 * m), da = num(ha.deep), db = num(hb.deep), dep = lerp(da, db, db > da ? ease(clamp(u / 0.34)) : 1 - ease(clamp((1 - u) / 0.34))), back = Math.min(ha.at[2] - a.pose.root[2], hb.at[2] - b.pose.root[2]) < -0.12;
    h.at = add(h.at, [sdOf(S) * w * (back ? 1.3 : 0.8), 0, back ? 0 : w]);
    for (const k of ["deep", "aim", "layer", "over", "edge", "touch"]) delete h[k];
    if (dep > 0.002) h.deep = dep > 0.998 ? true : dep;
    const src = u < 0.5 ? ha : hb; if (src.touch) h.touch = src.touch; if (src.over) h.over = src.over; if (src.edge != null) h.edge = src.edge; if (src.layer && (u < 0.12 || u > 0.88)) h.layer = src.layer;
    h.pose = u < 0.25 ? ha.pose : u > 0.7 ? hb.pose : "open";
    if (hb.aim && e > 0.55) { const d = unit(sub(h.at, add(h.elbow ?? h.at, [0, 0, 0]))); h.aim = lerp3(d, unit(hb.aim), ease((e - 0.55) / 0.45)); }
    else if (ha.aim && e < 0.45) { const d = unit(sub(h.at, h.elbow ?? h.at)); h.aim = lerp3(unit(ha.aim), d, ease(e / 0.45)); }
  }
  // the elbows: each keeps the side it bends to, eased from a's to b's (a pole lerped as a point crosses the arm and flips the elbow)
  const bend = (st, S) => { const J = solve(st.pose, o.P).J, sh = J["shoulder" + S], w = unit(sub(J["wrist" + S], sh)), q = sub(J["elbow" + S], sh), k = q[0] * w[0] + q[1] * w[1] + q[2] * w[2], v = sub(q, mul(w, k)); return len(v) > 0.02 ? unit(v) : [sdOf(S) * 0.5, -0.3, -0.8]; };
  if (o.P) { const Tr = torso(r.pose, o.P); for (const S of ["L", "R"]) { const h = r.pose.hands?.[S]; if (!h?.at || !(num(h.deep) > 0)) continue; const v = add(lerp3(bend(a, S), bend(b, S), e), [sdOf(S) * 0.5 * arc, -0.15 * arc, -0.2 * arc]); h.elbow = add(S === "L" ? Tr.sL : Tr.sR, mul(v, 2)); } }
  const pa = a.pose.legPoles, pb = b.pose.legPoles, d0 = { L: [0.2, -0.4, 1], R: [-0.2, -0.4, 1] };   // the knees turn with the move
  if (pa || pb) r.pose.legPoles = { L: lerp3((pa ?? d0).L, (pb ?? d0).L, e), R: lerp3((pa ?? d0).R, (pb ?? d0).R, e) };
  const ca = a.pose.cloth ?? {}, cb = b.pose.cloth ?? {}; r.pose.cloth = Object.fromEntries([...new Set([...Object.keys(ca), ...Object.keys(cb)])].map((q) => [q, lerp(ca[q] ?? 0, cb[q] ?? 0, e)]));
  // the feet: pitch and height ease with the step (bridge() keeps a stand's flat foot and would snap a raised heel)
  for (const S of ["L", "R"]) { const f = r.pose.feet[S], fa = a.pose.feet[S], fb = b.pose.feet[S], w = o.win?.[S] ?? (S === (o.first ?? "L") ? [0.02, 0.38] : [0.62, 0.98]), q = f.planted === false || u > 0 ? clamp((u - w[0]) / (w[1] - w[0])) : 0, es = ease(q), up = Math.sin(Math.PI * q), still = Math.hypot(...sub(fa.ball, fb.ball)) < 0.02; f.pitch = lerp(fa.pitch ?? 0, fb.pitch ?? 0, still ? e : es) + (still ? 0 : 14 * up); if (Math.max(fa.pitch ?? 0, fb.pitch ?? 0) > 20) f.flat = true; }
  r.pose.expr = u < 0.45 ? a.pose.expr : b.pose.expr; r.pose.blink = Math.abs(u - 0.45) < 0.09 ? 1 : (u < 0.45 ? a.pose.blink : b.pose.blink);
  if (typeof r.pose.expr === "object") r.pose.expr = { ...r.pose.expr };
  return r;
}
const lowness = (A, s) => clamp(1 - (s.pose.root[1] - A.P.ankle) / (A.P.thigh + A.P.shin));
const clip = (name, dur, at, extra = {}) => ({ name, dur, at: (t) => at(clamp(t, 0, dur)), ...extra });
// from any state into a pose; stays there `hold` s
export function toPose(A, from, name, o = {}) {   // name: a pose, or your own state function t -> { pose, Y, x }
  const a = flat(from), x = o.x ?? a.x, yaw = o.yaw ?? (name === "rest" ? undefined : undefined), H = typeof name === "function" ? name : held(A, name, { ...o, x, ...(yaw != null ? { yaw } : {}) }), b0 = H(0), la = lowness(A, a), lb = lowness(A, b0), dl = Math.abs(la - lb), dY = Math.abs(((b0.Y - a.Y + 540) % 360) - 180);
  let dur = o.dur ?? (o.slow ?? 1) * Math.max(0.55 + (A.person.kind === "elder" ? 0.25 : 0), 0.5 + 1.0 * dl + dY / 260 + (A.person.kind === "elder" ? 0.5 * dl : 0)); const hold = o.hold ?? 1.6;
  // down to the floor and up again go over way points (a crouch, one knee, both knees), so no leg folds through the body; the way up is the way down
  const wayOf = (nm) => (typeof nm === "string" && nm !== "rest" ? (POSES[nm].via === undefined ? (POSES[nm].low ? ["crouch"] : []) : POSES[nm].via) : []);
  let path = o.via ?? (typeof name !== "string" ? (dl > 0.3 ? ["crouch"] : []) : lb > la ? wayOf(name) : (from.way ?? (dl > 0.3 ? ["crouch"] : [])).slice().reverse());
  if (dl <= 0.3 && lb > 0.3) path = []; path = path.filter((q) => q !== name && q !== from.name);
  if (o.dur == null && path.length > 1) dur += 0.4 * (path.length - 1);
  const far = lb > la ? b0 : a, all = { L: [0.02, 0.98], R: [0.02, 0.98] }, two = { L: [0.02, 0.62], R: [0.38, 0.98] }, onKnees = { L: [0.02, 0.84], R: [0.16, 0.98] };
  const pts = [a, ...path.map((q, i) => { const s = held(A, q, { side: o.side, x, yaw: lerp(a.Y, b0.Y, (i + 1) / (path.length + 1)) })(0); s.pose.expr = far.pose.expr; return s; }), b0], N = pts.length - 1;
  const winOf = (p, q) => { const mv2 = ["L", "R"].filter((S) => Math.hypot(...sub(p.pose.feet[S].ball, q.pose.feet[S].ball)) > 0.25); return o.win ?? (mv2.length < 2 ? all : N > 1 && Math.min(lowness(A, p), lowness(A, q)) > 0.45 ? onKnees : N > 1 || dl > 0.3 ? two : undefined); }, wins = pts.slice(1).map((q, i) => winOf(pts[i], q));
  const ys = pts.map((q) => q.pose.root[1]), sl = ys.map((y, i) => (i === 0 || i === N ? 0 : (ys[i + 1] - y) * (y - ys[i - 1]) <= 0 ? 0 : (ys[i + 1] - ys[i - 1]) / 2));
  const tagged = (s) => Object.assign(s, { name: typeof name === "string" ? name : undefined, way: wayOf(name) });
  const at = (t) => {
    if (t >= dur) return tagged(H(t - dur));
    const u = t / dur, f = N > 1 ? clamp(0.5 * u + 0.5 * ease(u)) * N : u * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, r = blend(pts[i], pts[i + 1], v, { ...o, win: wins[i], P: A.P });
    if (N > 1) {   // one continuous move: the pelvis follows one curve through the way points instead of stopping at each
      const h1 = v * v * (3 - 2 * v), y = ys[i] * (1 - h1) + ys[i + 1] * h1 + sl[i] * v * (1 - v) ** 2 - sl[i + 1] * v * v * (1 - v), dy = (y - r.pose.root[1]) * 0.8;
      r.pose.root[1] += dy; for (const S of ["L", "R"]) { const h = r.pose.hands[S]; h.at = add(h.at, [0, dy, 0]); if (h.elbow) h.elbow = add(h.elbow, [0, dy, 0]); }
    }
    const J = solve(r.pose, A.P).J, kn = Math.min(J.kneeL[1], J.kneeR[1]), fl = 0.3 * A.P.legW; if (kn < fl) r.pose.root[1] += (fl - kn) * 1.1;   // a knee never goes into the floor
    return tagged(r);
  };
  if (o.dur != null) return clip("to-" + (name.name || name), dur + hold, at, { in: dur });
  // never faster than people move (hh a second: elbows and hands 5, knees 6, the neck 4.2): time stretches just where a joint would be faster
  const M = 48, js = ["elbowL", "elbowR", "wristL", "wristR"], g = Array(M).fill(1); let last = null;
  for (let i = 0; i <= M; i++) {
    const s = at(Math.min(i / M, 0.9999) * dur), q = solve(s.pose, A.P).J, nk = torso(s.pose, A.P).neck, now = [...js.map((j) => [sub(q[j], nk), 5]), [nk, 4.2], [q.kneeL, 6], [q.kneeR, 6]];
    if (last) now.forEach(([w, lim], j) => { g[i - 1] = Math.max(g[i - 1], len(sub(w, last[j][0])) * M / dur / lim); }); last = now;
  }
  const near = (f, r) => f.map((_, i) => { let m = 0, n = 0, b = 0; for (let k = -r; k <= r; k++) { const v = f[clamp(i + k, 0, M - 1)], c = 1 + Math.cos(Math.PI * k / (r + 1)); m += v * c; n += c; b = Math.max(b, v); } return [m / n, b]; }), sm = near(near(g.map((v) => Math.min(v, 2.6)), 2).map((q) => q[1]), 4).map((q) => q[0]);
  const cum = [0]; for (const v of sm) cum.push(cum.at(-1) + v / M); const D = dur * cum[M];
  return clip("to-" + (name.name || name), D + hold, (t) => { if (t >= D) return at(dur + t - D); const w = t / dur; let i = 0; while (i < M - 1 && cum[i + 1] < w) i++; return at(Math.min(0.99999, (i + (w - cum[i]) / (cum[i + 1] - cum[i])) / M) * dur); }, { in: D });
}
// rest -> pose -> rest
export function pose(A, name, o = {}) {
  const x = o.x ?? 0, r0 = { ...A.rest(0), x }, c = toPose(A, r0, name, o), end = c.at(c.dur), d = toPose(A, end, "rest", { x, hold: 0.01, dur: o.out });
  return clip(name, c.dur + d.dur, (t) => (t < c.dur ? c.at(t) : d.at(t - c.dur)), { in: c.in, out: c.dur });
}
// jump(A, from, dx): crouch, leap, land, stand at from.x + dx (over a ditch, off a step: dy = landing height hh, default 0)
export function jump(A, from, dx = 3, o = {}) {
  const a = flat(from), sd = Math.sign(dx) || A.dir, Y = 90 * sd, x1 = a.x + dx, P = A.P, low = held(A, "crouch", { x: a.x, yaw: Y }), top = held(A, "leap", { yaw: Y }), land = held(A, "crouch", { x: x1, yaw: Y });
  const T = [0.45, 0.16, 0.42 + 0.03 * Math.abs(dx), 0.2, 0.55], tt = T.map((_, i) => T.slice(0, i + 1).reduce((p, q) => p + q, 0)), swing = (s, k) => { for (const S of ["L", "R"]) { const sh = torso(s.pose, P)[S === "L" ? "sL" : "sR"]; s.pose.hands[S] = { at: add(sh, [sdOf(S) * 0.3, -0.75 * (P.ua + P.fa), k * (P.ua + P.fa) * 0.6]), elbow: add(sh, [sdOf(S) * 0.6, -1, -0.6]), pose: "open", deep: true }; } return s; };
  const C0 = swing(low(0), -1), C1 = swing(land(0), 0.7), st = { ...A.rest(0), x: x1 };
  const h = (o.up ?? 0.9 + 0.12 * Math.abs(dx));
  return clip("jump", tt[4], (t) => {
    const air2 = { P, win: { L: [0.05, 1], R: [0.05, 1] } };
    if (t < tt[0]) return blend(a, C0, t / T[0], { P });
    if (t < tt[3]) {
      const u = (t - tt[0]) / (tt[3] - tt[0]), f = clamp((t - tt[1]) / T[2]), g = top(0); g.x = lerp(a.x, x1, f);
      const s = u < 0.5 ? blend({ ...C0, x: 0 }, { ...g, x: 0 }, clamp(u * 2.2), air2) : blend({ ...g, x: 0 }, { ...C1, x: 0 }, clamp((u - 0.5) / 0.5), air2), air = t > tt[1] - 0.05 && f < 1 ? 4 * f * (1 - f) * h : 0;
      s.x = g.x; if (air > 0) { const base = Math.max(0, air); s.pose.root[1] += base * 0.55; for (const S of ["L", "R"]) { s.pose.feet[S].ball[1] += base * 0.55; s.pose.feet[S].planted = false; const q = s.pose.hands[S]; q.at = add(q.at, [0, base * 0.55, 0]); if (q.elbow) q.elbow = add(q.elbow, [0, base * 0.55, 0]); } }
      return s;
    }
    return blend(C1, { ...A.rest(t), x: x1 }, (t - tt[3]) / T[4], { P });
  }, { land: tt[2] });
}
