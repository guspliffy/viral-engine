// Folklore stock: hold a prop and reach to a moving point (base-v2 T4). Props drifted off hands across moves and cuts; here the
// hand goes to the point (reachTo), and the prop is drawn from the hand's own grip every frame (holdProp, carry). Opt-in: nothing
// that exists calls this file.
//
//   import { reachTo, holdProp, carry } from "./hold.mjs";
//
//   reachTo(A, state, side, target, o) -> state { pose, Y, x }          (a clip frame, like actor clips return: use play()'s inputs)
//     A      the actor (actor(person, { dir })); state = A.rest(t) or a clip's at(t) (so { pose, Y, x }); side "L" | "R" (the hand)
//     target (t) -> [x, y, z] | [x, y]   the point the hand's GRIP lands on, world, head heights (hh): x from the rest spot (screen
//            right +, the same unit as state.x), y above the floor, z depth (default: the shoulder's depth = the picture plane)
//     o = { t: 0       time (s) the target and the ramps are read at (the same t you give target)
//           t0: 0      the reach starts (s);     t1: Infinity   the hand is back at rest by here (give a number for a reach
//                                                              that needs a step: the step is sized over t0..t1)
//           ramp: 0.4  s to go in and to come out (hand weight, ease; with a step: the lean and the step ramps);  handRamp: ramp  s the hand takes
//                  to go in / out when there is a step (a long reach needs a slower hand: elbow speed);  pose: "hold"  hand shape at the point ("hold" | "open" | "point")
//           touch: undefined  { id: <person owner> } when the hand is meant to touch the own head (handcheck HAND_IN_FACE)
//           reach: 0.97 arm cap (share of ua + fa, as capReach in actions.mjs); comfort: 0.93 (a reach farther than this share of
//                  the arm + 0.3 hand leans first);  lean: 8 max forward lean (deg);  step: true  (false: lean only, never step) }
//     The wrist is placed so the hand's grip (stock hand log) lands on target(t) (computed by solving the kit figure with the hand
//     log, 4 corrections: error under 0.5 px at k 100). Out of reach: the body leans up to o.lean, then ONE bridge step (the whole
//     body moves toward the point, sized so it needs lean 5 at most; steps over 2 x ramp, back over the same at the end; with a step the
//     HAND waits: it travels only from t0 + 2 x ramp (the step has landed) and is back at rest by t1 - 2 x ramp, so a hand is never
//     ahead of the body: fix FX-A H1, checked by `node proof/hold-board.mjs --check` HAND_DETACH); beyond that
//     the arm is capped at 0.97 (never a locked arm) and the hand falls short. Unit: the state returned has x moved by the step.
//
//   holdProp(person, pose, at, side, prop) -> { x, y, rot, svg }
//     person = makeStock(); pose = the pose you draw (play()'s pose); at = { x, y, k, yaw, on } the drawStock arguments; side "L" | "R".
//     prop = { id: "lantern", grip: [gx, gy] (prop px from its origin, k 1), len (px, for the author: kept in the log state),
//              draw(x, y, rot) -> svg (origin at x, y, turned rot deg), turn: false (true: it turns with the hand, rot = hand angle + rot0),
//              rot0: 0 (deg), k: 1 (prop scale: grip is multiplied) }
//     Runs drawStock once off-screen with the logs swapped for local ones (the real draw is yours: draw the person, then draw
//     result.svg on top for a prop in front of the hand), reads the hand's grip + angle from the hand log, and calls heldProp
//     (contacts.mjs) which logs logProp (heldBy "<owner>.<side>") so contactcheck measures grip against hand: gap 0 by construction.
//
//   carry(A, clips, side, prop, o) -> { dur, play(t), hold(person, s, at, p2), side, prop }
//     (the brief names carry(clips, side, prop); the actor is needed for the arm lengths: it goes first.)
//     clips = the A.walk() / A.turn() / A.sit() ... in order, as for play(). play(t) = play(t, ...clips) with the `side` arm held in a
//     carry pose (upper arm down, forearm forward, 'hold' hand, in the TORSO frame so it follows walk, turn, sit and lean) from t 0
//     on: the prop never leaves the hand across clips. hold(person, s, at) = holdProp for the played state s ({ pose, yaw, x }).
//     o = { fwd: 0.2 forearm forward share, drop: 0.97 forearm down share (a near straight arm: the arm's side flip in a turn costs a few px), out: 0.05 elbow out (hh), ramp: 0, t0: 0 (ramp the
//     carry in over o.ramp s from o.t0: 0 = held from the first frame) }
//   All deterministic: no random, no clock. Local gap: solve geometry is run here (a `probe`), not exported by stock.mjs.
import { torso, solve as kitSolve, Ry, mv, add, sub, mul, unit, len, lerp, clamp, smooth } from "../../kit/skeleton.mjs";
import { heldProp } from "../../contacts.mjs";
import { drawStock } from "./stock.mjs";
import { play, bridge } from "./actions.mjs";

const ease = smooth, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const sd = (S) => (S === "L" ? 1 : -1), K = 100;
const clone = (o) => JSON.parse(JSON.stringify(o));
const rampW = (t, t0, t1, a) => ease((t - t0) / Math.max(1e-6, a)) * (1 - ease((t - (t1 - a)) / Math.max(1e-6, a)));
// a state with pose.yaw folded into Y (as actions.mjs norm does)
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const toW = (s, p) => { const q = mv(Ry(s.Y), p); return [q[0] + s.x, q[1], q[2]]; };

// swap the global logs for fresh ones while fn runs (the checkers' arrays stay untouched)
function quiet(fn) {
  const keep = LOGS.map((n) => globalThis[n]);
  LOGS.forEach((n) => { globalThis[n] = []; });
  try { return fn(globalThis); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// the figure solved at k 100 with its origin at screen (0, 0): the hand's wrist / tip / grip and the arm joints, in hh (y up)
function probe(person, pose, Y, S) {
  return quiet((g) => {
    const at = { x: 0, y: 0, k: K, yaw: Y }, p = person.def.pose ? person.def.pose({ ...pose, yaw: 0 }, at) : { ...pose, yaw: 0 };
    person.fig.solve(p, at);
    const own = `${person.fig.owner ?? person.owner}.${S}`, h = g.__HANDLOG.filter((e) => e.owner === own).at(-1), a = g.__ARMLOG.filter((e) => e.owner === own).at(-1);
    const c = (q) => [q[0] / K, -q[1] / K];
    return { grip: c(h.grip), wrist: c(h.wrist), tip: c(h.tip), elbow: a ? c(a.elbow) : null, shoulder: a ? c(a.shoulder) : null };
  });
}

// shoulder (figure space) for a pose leaned by `lean` deg (forward)
const shoulderOf = (pose, P, S, lean) => torso({ ...pose, pitch: (pose.pitch ?? 0) + lean }, P)[S === "L" ? "sL" : "sR"];

export function reachTo(A, state, side, target, o = {}) {
  const P = A.P, person = A.person, t = o.t ?? 0, t0 = o.t0 ?? 0, t1 = o.t1 ?? Infinity, rp = o.ramp ?? 0.4;
  const wl = rampW(t, t0, t1, rp);                                // the body's weight (lean); the hand's w is set below (it waits for a step)
  if (wl <= 0) return state;
  const cap = o.reach ?? 0.97, comfort = o.comfort ?? 0.93, maxLean = o.lean ?? 8, La = P.ua + P.fa, hp = o.pose ?? "hold";
  const grip0 = (hp === "open" ? 0.44 : 0.37) * P.hand;            // grip point past the wrist (hh), along the forearm
  const Rc = comfort * La + 0.3 * P.hand;                          // comfortable shoulder -> grip distance
  const s0 = norm(state);
  const tg = (tt) => { const v = target(tt); return v.length === 2 ? [v[0], v[1], null] : v; };
  const sh0w = toW(s0, shoulderOf(s0.pose, P, side, 0));
  const tgw = (tt, shz = sh0w[2]) => { const v = tg(tt); return [v[0], v[1], v[2] ?? shz]; };

  // ---- the step: sized once over the window (t0..t1, or t0..t0 + 2 s) from the farthest the target gets, at lean 5
  let stepDx = 0;
  if (o.step !== false) {
    const tEnd = Number.isFinite(t1) ? t1 : t0 + 2, Rs = Rc - 0.15;
    for (let tt = t0; tt <= tEnd + 1e-6; tt += 0.1) {
      const T = tgw(tt), sh = toW(s0, shoulderOf(s0.pose, P, side, 5)), dy = T[1] - sh[1], hr2 = Rs * Rs - dy * dy;
      if (hr2 <= 0) continue;
      const need = Math.abs(T[0] - sh[0]) - Math.sqrt(hr2);
      if (need > Math.abs(stepDx)) stepDx = Math.sign(T[0] - sh[0]) * need;
    }
  }
  // ---- the body: one bridge step toward the point, eased with the ramp (2 x ramp), then the lean
  let s = s0;
  const wb = rampW(t, t0, t1, 2 * rp), stepped = Math.abs(stepDx) > 0.02;
  // H1 (FX-A): the hand never goes ahead of the body. With a step the hand travels only after the step has landed (t0 + 2 x ramp) and
  // is back at rest before the step back begins (t1 - 2 x ramp); lean and step start at t0. Without a step: as before.
  const hr = o.handRamp ?? rp, w = stepped ? rampW(t, t0 + 2 * rp, t1 - 2 * rp, hr) : wl;
  if (stepped && wb > 0) s = norm(bridge(s0, { ...s0, x: s0.x + stepDx }, wb));
  const T = tgw(t, toW(s, shoulderOf(s.pose, P, side, 0))[2]);
  const dist = (lean) => len(sub(T, toW(s, shoulderOf(s.pose, P, side, lean))));
  let lean = 0;
  if (dist(0) > Rc) {
    if (dist(maxLean) <= Rc) { let a = 0, b = maxLean; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (dist(m) > Rc) a = m; else b = m; } lean = b; }
    else lean = maxLean;
    if (dist(lean) >= dist(0)) lean = 0;   // a point behind the body: leaning forward does not help
  }
  lean *= wl;
  const pose = clone(s.pose); pose.pitch = (pose.pitch ?? 0) + lean;
  const Ts = toW(s, shoulderOf(pose, P, side, 0)), hang = pose.hands?.[side]?.at ? pose.hands[side] : null;

  // ---- the hand: the wrist that puts the grip on the target (weight w from the hang), the elbow in the picture plane below the line
  const shL = shoulderOf(pose, P, side, 0), Yb = s.Y, hangGrip = probe(person, pose, Yb, side).grip, hangWL = hang?.at ?? add(shL, [sd(side) * 0.05, -La * 0.985, 0]);
  const toBody = (p) => mv(Ry(Yb), p), toLoc = (b) => mv(Ry(-Yb), b);
  const Tb = sub(T, [s.x, 0, 0]);                                                   // target in the body-world frame (origin = pelvis)
  const aim = [hangGrip[0] + (Tb[0] - hangGrip[0]) * w, hangGrip[1] + (Tb[1] - hangGrip[1]) * w];   // wanted grip (screen plane, hh)
  const shB = toBody(shL);
  let wrL = add(hangWL, toLoc([aim[0] - hangGrip[0], aim[1] - hangGrip[1], 0]));
  const handPose = w >= 0.55 ? hp : "open";
  const mkHands = (wrLoc) => {
    const wB = toBody(wrLoc);
    // elbow: the mid point pushed 0.5 hh perpendicular to the shoulder-wrist line in the picture plane, to the side nearer
    // "down and forward" (continuous: it only flips when the line points 70 deg down-forward, where the arm hangs nearly straight)
    const dx = wB[0] - shB[0], dy = wB[1] - shB[1], l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l, ny = dx / l; if (nx * (0.34 * A.dir) + ny * -0.94 < 0) { nx = -nx; ny = -ny; }
    const mid = [(wB[0] + shB[0]) / 2 + nx * 0.5, (wB[1] + shB[1]) / 2 + ny * 0.5, shB[2] + (wB[2] - shB[2]) / 2];
    return { ...pose.hands, [side]: { ...(hang ?? {}), at: wrLoc, elbow: hang?.elbow ? add(hang.elbow, mul(sub(toLoc(mid), hang.elbow), w)) : toLoc(mid), pose: handPose, ...(o.touch ? { touch: o.touch } : {}) } };
  };
  const errAt = () => {
    pose.hands = mkHands(wrL);
    const g = probe(person, pose, Yb, side).grip;
    return [aim[0] - g[0], aim[1] - g[1]];
  };
  for (let i = 0; i < 4; i++) {
    const e = errAt();
    if (Math.hypot(e[0], e[1]) < 0.002) break;
    wrL = add(wrL, toLoc([e[0], e[1], 0]));
    // the cap: the wrist never farther than `cap` of the arm from the shoulder (never a locked arm)
    const dv = sub(wrL, shL), l = len(dv); if (l > cap * La) wrL = add(shL, mul(dv, cap * La / l));
  }
  pose.hands = mkHands(wrL);
  return { pose, Y: s.Y, x: s.x };
}

// grip point and angle of `side`'s hand after drawStock, then heldProp
export function holdProp(person, pose, at, side, prop) {
  const own = `${person.fig.owner ?? person.owner}.${side}`;
  const h = quiet((g) => { drawStock(person, pose, at); return g.__HANDLOG.filter((e) => e.owner === own).at(-1); });
  if (!h) throw new Error(`holdProp: no hand log for ${own}`);
  const ang = (Math.atan2(h.tip[0] - h.wrist[0], -(h.tip[1] - h.wrist[1])) * 180) / Math.PI;
  const r = heldProp({ id: prop.id ?? "prop", hand: { grip: [h.grip[0], h.grip[1]], ang }, by: own, grip: prop.grip ?? [0, 0], k: prop.k ?? 1, turn: prop.turn ?? false, rot0: prop.rot0 ?? 0, state: prop.state });
  return { ...r, svg: prop.draw ? prop.draw(r.x, r.y, r.rot) : "" };
}

// ---- carry: a prop in one hand through any clips
export function carry(A, clips, side, prop, o = {}) {
  const P = A.P, S = side, d = sd(S), dur = clips.reduce((a, c) => a + c.dur, 0);
  const fwd = o.fwd ?? 0.2, drop = o.drop ?? 0.97, out = o.out ?? 0.05, ramp = o.ramp ?? 0, t0 = o.t0 ?? 0;
  const api = {
    dur, side: S, prop,
    play(t) {
      const r = play(t, ...clips), pose = clone(r.pose), T = torso(pose, P), sh = T[S === "L" ? "sL" : "sR"], w = ramp > 0 ? ease((t - t0) / ramp) : 1;
      // in the torso frame: the upper arm down, the forearm forward and a little down: the carry
      const R = (v) => mv(T.Ru, v), elb = add(sh, R([d * out, -P.ua * 0.97, -0.1])), wr = add(elb, R([0, -P.fa * drop, P.fa * fwd]));
      const hang = pose.hands?.[S];
      pose.hands = { ...pose.hands, [S]: { ...(hang ?? {}), at: hang?.at ? add(hang.at, mul(sub(wr, hang.at), w)) : wr, elbow: hang?.elbow ? add(hang.elbow, mul(sub(elb, hang.elbow), w)) : elb, pose: w > 0.5 ? "hold" : (hang?.pose ?? "open") } };
      return { pose, yaw: r.yaw, x: r.x };
    },
    hold(person, s, at, p2 = prop) { return holdProp(person, s.pose, at, S, p2); },
  };
  return api;
}

// ---- holdBoth (K3, 11 Dec 2026, Jersey Devil): a prop in BOTH hands (the bundle, the horseshoe by its two branches, the bucket)
//   holdBoth(A, state, at, prop, o) -> { state, pose, x, y, rot, svg, far: [px, py] }
//     A, state = as reachTo (A.rest(t) or a clip's at(t) / play() inputs); at = { x, y, k, yaw, on } the drawStock arguments for THIS frame (at.x already
//     includes state.x * k); prop = holdProp's spec + grip2: [gx, gy] (prop px at prop.k 1, from its origin: where the FAR hand holds it; grip = the near hand's).
//     o = { target: (t) -> [x, y] hh, the NEAR hand's grip (reachTo's frame: x from the rest spot, y above the floor) -- required;
//           near: the near side "L" | "R" (default: "R" when sin(yaw) >= 0, else "L" = the hand the viewer sees);  t: 1e3, t0: 0, ramp: 0.4 (reachTo's: weights
//           the hands in and out; a prop drawn before both hands are on it is the caller's call);  log: false (no prop log: the hands are leaving it), reach: { lean, step (default FALSE here: a body step would move the feet under the caller's drawn x), comfort, handRamp, t1 } pass-through }
//   Both grips must lie within 0.97 of the arm from their shoulders (about 1.7 hh for the child): a hand that cannot reach falls short, the prop is still drawn from the near grip.
//   The near hand goes to target(t) by reachTo; the prop is drawn from the near grip (holdProp); the FAR hand is then placed (reachTo again) so ITS grip lands on
//   the prop's grip2 (the prop's turn stays o.turn false: it hangs at rot0). Both log themselves: logProp heldBy "<owner>.<near>" and "<id>~" heldBy the far hand.
//   Draw the person with result.pose, then result.svg (a prop in front of the hands) or before it (hands over the prop: the caller's order). Returns the prop's draw point.
import { logProp } from "../../contacts.mjs";
export function holdBoth(A, state, at, prop, o = {}) {
  const person = A.person, Y = at.yaw ?? state.Y ?? 0, near = o.near ?? (Math.sin(Y * Math.PI / 180) >= 0 ? "R" : "L"), far = near === "R" ? "L" : "R";
  const R = { t: o.t ?? 1e3, t0: o.t0 ?? 0, ramp: o.ramp ?? 0.4, step: false, ...(o.reach ?? {}) }, pk = prop.k ?? 1, k = at.k;
  const tN = o.target;
  if (!tN) throw new Error("holdBoth: o.target (t) -> [x, y] is required");
  const keepLog = globalThis.__PROPLOG; if (o.log === false) globalThis.__PROPLOG = [];   // o.log false: the hands are leaving the prop (a release ramp): nothing is logged as held
  try {
  const s1 = reachTo(A, state, near, tN, R), a1 = { ...at, yaw: Y };
  const hp = holdProp(person, s1.pose, a1, near, { ...prop, turn: false });
  const rot0 = prop.rot0 ?? 0, rr = (p, d) => { const a = d * Math.PI / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
  const g2 = prop.grip2 ?? prop.grip, off = rr([g2[0] * pk, g2[1] * pk], rot0), farPx = [hp.x + off[0], hp.y + off[1]];
  const x0 = at.x - (s1.x ?? 0) * k, tF = () => [(farPx[0] - x0) / k, (at.y - farPx[1]) / k];
  const s2 = reachTo(A, s1, far, tF, R);
  // the far grip: where the far hand actually lands (the hand log of a quiet draw), logged as the same prop's second contact
  const ownF = `${person.fig.owner ?? person.owner}.${far}`;
  logProp({ id: `${prop.id ?? "prop"}~`, at: [hp.x, hp.y], grip: farPx, heldBy: ownF, state: prop.state });
  return { state: s2, pose: s2.pose, x: hp.x, y: hp.y, rot: hp.rot, svg: hp.svg, far: farPx };
  } finally { globalThis.__PROPLOG = keepLog; }
}
