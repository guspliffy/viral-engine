// Crime base: STAGING of the traced actors (talker / teller / lean / compact) on a set, in SCREEN SPACE (base proof, 9 Dec 2026).
// A traced actor is a flat drawing (a card): its key anchors (cast/traced/*.mjs keyInfo, H from the figure origin, y up) must land on the set's anchors. The core below knows
// NOTHING about a set: every helper takes screen px (an anchor point, a surface segment, a scale) so the coded sets (sets-c.mjs, through the camera adapter at the bottom) and the
// painted plate sets (lib/crime/sets/<name>.mjs: floor.scaleAt(y), tread / rail / desk / chair / counter anchors in frame px) plug in the same way. Staging, timing and acting live in the board.
//   SIGNATURES (all points [x, y] in frame px, y down; a surface is { id, a: [x, y], b: [x, y] } left to right):
//   person(who, o) -> fig      who "talker"|"teller"|"lean"|"compact"; o = { view, id, pose, look, flip = 1, hm, omit: [parts] | only: [parts] (draw just those parts), ground,
//                              at: [x, y]  the screen point the pin lands on,  H (head px)  or  scale (px per metre at that spot: H = hm * scale),
//                              pin: "floor" (default: the key's floor / treadN anchor, else the origin) | "<anchor name>" | [hx, hy] (key point, H from the origin), pinX: hx (keep the pin's y) }
//        fig = { x, y, H, flip, pose, floorY, svg(), pt([hx, hy], part), anchor(name, part), joint(joint, bone), info, R }   (pt / anchor / joint give MEASURED screen px with the pose)
//   floorLine(fig, id) -> surface      the card's floor: a horizontal line at fig.floorY
//   walker(who, { id, from: [x, y], H | scale, speed (px/s along x), t, face = +-1, steps, look, hm, extra }) -> fig     a walk-key figure; the step count comes from the screen distance, logs both soles
//   reachTo(make, { anchor, part, target, bones: [armBone, foreBone] }) -> { armBone: deg, foreBone: deg }     solves a limb so a key anchor lands on a screen point (make(extraPose) -> fig)
//   contacts (each measures from the drawn pose and logs for contactcheck / needcheck; kinds in the unmeasured = open state):
//   handOnRail(fig, { rail: [[x, y], ...] the rail TOP polyline, anchor = "grip", part = "handF", side = "F", id = "rail" })
//   footOn(fig, { owner, at: [hx, hy], part, on: surface, planted })       footOnFloor(fig, { owner, at, part, planted, floor })
//   seatOnChair(fig, { seat: surface, anchor = "seatTop", part = "legN" })
//   handOnDesk(fig, { top: surface, anchor = "handRest", line = "deskTop", part, side })
//   handOnShelfItem(fig, { board: surface, anchor = "grip", base: [hx, hy] | name, part, side, propId })
//   envelopeShared(giver, taker, { id, giverHolds, takerHolds })           logKeyHand(fig, { side, anchor, part, dir, holds, pose })
//   camera adapter for the coded sets (K = an oldcel3d camera): cardAt(K, worldPoint) -> { at, scale };  floorPoint(K, sx, depth) -> world point;  toScreen(K, ...worldPoints)
// USAGE (a board, per frame):
//   const f = person("teller", { view: "desk", id: "teller", ...cardAt(K, [-2.108, 0, 8]), pin: "floor", pinX: 0, pose: { blink, mouth } });   // set actor: { at, draw: () => f.svg() }
//   seatOnChair(f, { seat: { id: "chair.seat", a: ..., b: ... } }); handOnDesk(f, { top });          // every declared contact is measured and logged
// The card is the plane through the pin point, perpendicular to the optical axis: every point of it scales alike, and a floor line on it is a horizontal screen line.
import { toCam, proj } from "../oldcel3d.mjs";
import { solve } from "../folklore/cast/rig.mjs";
import { makeActor } from "../folklore/cast/actor.mjs";
import { loadTraced } from "../folklore/cast/traced.mjs";
import { logHand, logArm } from "../limbs.mjs";
import { surface, logProp, logFoot } from "../contacts.mjs";
import { keyInfo, drawLean, walkPose as walkLean } from "./cast/traced/lean.mjs";
import { drawCompact, walkPose as walkCompact } from "./cast/traced/compact.mjs";
import { drawTalker, walkPose as walkTalker, carryWalkPose } from "./cast/traced/talker.mjs";
import { drawTeller, walkPose as walkTeller, umbrellaWalkPose } from "./cast/traced/teller.mjs";
export { keyInfo };

export const HM = { talker: 0.27, teller: 0.27, lean: 0.2443, compact: 0.23 };
// HEADS PER METRE: HM (head height in metres). The keys fix the proportions (heights over each key's own floor line): Talker folder 1.989 H = the 0.54 m shelf board, carry box 1.12 H = 0.30 m, Teller
// desk 2.888 H = 0.78 m and seat 1.659 H = 0.448 m, stair tread 1.175 H = 2 x 0.159 (sets-c.mjs aligned to these), so both are 1.80 m tall (6.65 H); lean 7.45 H at 1.82 m, compact 7.39 H at 1.70 m.
// which sole point is planted in each walk drawing (makeWalk's plant maps in talker.mjs / teller.mjs / lean.mjs / compact.mjs)
const PLANT = { talker: { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" }, teller: { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" },
  lean: { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" }, compact: { walk1: "heelN", walk2: "heelN", walk3: "heelN", walk4: "toeN" } };
// the Codex cycles (talker carry1..4, teller umbrella1..4): the same 4-drawing limited animation as walkPose, with their own stride; plant = the planted sole point of each drawing
export const CYCLES = { carry: { who: "talker", walk: carryWalkPose, first: "carry1", plant: { carry1: "heelF", carry2: "heelF", carry3: "heelN", carry4: "toeN" }, arms: false },
  umbrella: { who: "teller", walk: umbrellaWalkPose, first: "umbrella1", plant: { umbrella1: "heelF", umbrella2: "heelF", umbrella3: "heelN", umbrella4: "toeN" }, arms: true } };
export const ACTORS = { talker: { draw: drawTalker, walk: walkTalker }, teller: { draw: drawTeller, walk: walkTeller }, lean: { draw: drawLean, walk: walkLean }, compact: { draw: drawCompact, walk: walkCompact } };
const f1 = (v) => Math.round(v * 10) / 10;

// ------------------------------------------------------------------------------------------------ measuring a pose (the rig, as the actor draws it)
function rigOf(actor, view) { const R = actor.RIG[view]; if (!R) throw new Error(`stage-c: no rig view ${view}`); return { ...R, joints: R.joints ?? keyInfo(actor, view).joints }; }
const srcOf = (T, R, n) => { const cl = R.clones?.[n], al = R.alias?.[n], k = cl ? cl[0] : al ?? n; return T.parts[k] ? { P: T.parts[k], dx: cl ? cl[1] : 0 } : null; };
// the actor's pose.ground shift (lowest shoe point on y), so a pose can be drawn with `at` set and measured the same way
export function groundAt(actor, view, pose) {
  const R = rigOf(actor, view), T = loadTraced(actor.dir, view), S0 = solve(R, pose); let lo = 1e9;
  for (const b of ["bootN", "bootF"]) { const sc = srcOf(T, R, b); if (!sc) continue; const mv = S0.parts[b];
    for (const p of sc.P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i] + sc.dx, c[i + 1]])[1]); }
  return [pose.at?.[0] ?? 0, (pose.at?.[1] ?? 0) - lo];
}

// ------------------------------------------------------------------------------------------------ the figure
// an actor with some parts left out of one key (o.omit: ["envelope"]): a copy of the rig entry with a shorter draw order, same traces (no actor file is touched)
const OMIT = new Map();
function withoutParts(actor, view, parts, only = false) {
  const key = `${actor.dir}|${view}|${only ? "only|" : ""}${parts.join()}`;
  if (!OMIT.has(key)) OMIT.set(key, makeActor({ dir: actor.dir, RIG: { ...actor.RIG, [view]: { ...actor.RIG[view], order: actor.RIG[view].order.filter((n) => parts.includes(n) === only) } }, EXPR: actor.EXPR }));
  return OMIT.get(key);
}
const mid2 = (a) => (Array.isArray(a[0]) ? [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2] : a);
export function person(who, o = {}) {
  const A = ACTORS[who], hm = o.hm ?? HM[who], flip = o.flip ?? 1, view = o.pose?.view ?? o.view ?? "tq", id = o.id ?? who, look = o.look ?? {};
  const bw = look.body?.w ?? 1, bh = look.body?.h ?? 1, H = o.H ?? hm * o.scale;
  const info = keyInfo(A.draw, o.view ?? "tq"), R = rigOf(A.draw, view), floorA = info.anchors.floor ?? info.anchors.treadN ?? null;
  let pose = { ...(o.pose ?? {}) }; delete pose.view;
  if (o.ground) pose = { ...pose, at: groundAt(A.draw, view, pose) };
  let hp = o.pin === undefined || o.pin === "floor" ? (floorA ? mid2(floorA) : [0, 0]) : typeof o.pin === "string" ? mid2(info.anchors[o.pin]) : o.pin;
  if (o.pinX != null) hp = [o.pinX, hp[1]];
  const S = o.at, x = S[0] - flip * hp[0] * bw * H, y = S[1] + hp[1] * bh * H, sv = solve(R, pose);
  const anchorPt = (h) => (typeof h === "string" ? mid2(info.anchors[h]) : h);
  const pt = (h, part) => { const mv = part && sv.parts[part] ? sv.parts[part] : (p) => [p[0] + (pose.at?.[0] ?? 0), p[1] + (pose.at?.[1] ?? 0)]; const q = mv(anchorPt(h)); return [x + flip * q[0] * bw * H, y - q[1] * bh * H]; };
  const joint = (j, bone) => { const q = sv.joint(j, bone); return [x + flip * q[0] * bw * H, y - q[1] * bh * H]; };
  return { who, id, view, H, x, y, flip, pose, hm, info, R, look, pt, joint, bw, bh,
    floorY: y - (floorA ? mid2(floorA)[1] : 0) * bh * H,   // screen y of the key's floor line: the card's floor
    anchor: (name, part) => pt(anchorPt(name), part),
    svg: () => (o.only?.length ? withoutParts(A.draw, view, o.only, true) : o.omit?.length ? withoutParts(A.draw, view, o.omit) : A.draw)({ view: o.view ?? "tq", x: f1(x), y: f1(y), H: Math.round(H * 100) / 100, pose: { ...pose, ...(o.pose?.view ? { view: o.pose.view } : {}) }, flip, id, look }) };
}

// ------------------------------------------------------------------------------------------------ contact logging
const surf = (sf) => { const [a, b] = sf.a[0] <= sf.b[0] ? [sf.a, sf.b] : [sf.b, sf.a]; surface(sf.id, [a[0], a[1]], [b[0], b[1]]); return sf; };
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// the card's floor as a surface: a horizontal line across the frame at the figure's floor
export function floorLine(f, id = `${f.id}.floor`) { surface(id, [-200, f.floorY], [1280, f.floorY]); return { id, a: [-200, f.floorY], b: [1280, f.floorY] }; }

// a hand on a key anchor: logs the hand (limbs.mjs logHand). part = the rig part the hand rides on ("handF", "handN"); dir = the fingers' screen direction (unit, y down), used when the key has no wrist joint
export function logKeyHand(f, { side, anchor = "grip", part, dir = [1, 0], holds, reach, pose = "hold", gripH }) {
  const G = gripH ? f.pt(gripH, part) : f.anchor(anchor, part);
  let wrist, tip;
  if (f.R.joints["wrist" + side] && f.R.bones["fore" + side]) {   // a rig arm: the wrist is the joint, the fingers follow the forearm
    wrist = f.joint("wrist" + side, "fore" + side); const el = f.joint("elbow" + side, "arm" + side), v = unit([wrist[0] - el[0], wrist[1] - el[1]]);
    tip = [wrist[0] + v[0] * 0.5 * f.H, wrist[1] + v[1] * 0.5 * f.H];
    // actor.mjs logs arms only for keys with armN or a thigh: the Talker's give key (armF alone) is logged here, the same fields
    if (!f.R.bones.armN && !f.R.bones.thighN) logArm({ owner: `${f.id}.arm${side}`, shoulder: f.joint("shoulder" + side, "arm" + side), elbow: el, wrist, k: 1, headH: f.H, headW: 0.8 * f.H, handLen: 0.45 * f.H, sleeveW: 0.25 * f.H,
      cuff: wrist, glove: wrist, midX: f.joint("neck", "torso")[0], side: true, creature: true });
  } else { const v = unit(dir); wrist = [G[0] - v[0] * 0.3 * f.H, G[1] - v[1] * 0.3 * f.H]; tip = [G[0] + v[0] * 0.2 * f.H, G[1] + v[1] * 0.2 * f.H]; }
  logHand({ owner: `${f.id}.hand${side}`, wrist, tip, grip: G, pose, headH: f.H, ...(f.R.bones["fore" + side] ? {} : { arm: true }), ...(holds ? { holds } : {}), ...(reach ? { reach } : {}) });
  return G;
}

// ---- hand on the stair rail: the key's far-hand grip on the rail's TOP line (screen polyline), the grip point is a prop resting on the segment it is over
export function handOnRail(f, { rail, anchor = "grip", part = "handF", side = "F", dir = [1, -0.5], id = "rail" }) {
  for (let i = 1; i < rail.length; i++) surf({ id: `${id}.${i}`, a: rail[i - 1], b: rail[i] });
  const G = logKeyHand(f, { side, anchor, part, dir, holds: `${f.id}.grip` });
  const seg = rail.findIndex((p, i) => i > 0 && Math.min(rail[i - 1][0], p[0]) <= G[0] && G[0] <= Math.max(rail[i - 1][0], p[0])), sid = `${id}.${Math.max(1, seg)}`;
  logProp({ id: `${f.id}.grip`, at: G, base: G, grip: G, heldBy: `${f.id}.hand${side}`, on: sid, state: "grip on the rail" });
  return { G, surface: sid };
}

// ---- a foot on a floor or a tread: the key's sole point ([hx, hy] in H, carried by the shoe part) on a set surface
export function footOn(f, { owner, at, part, on, planted = true }) { surf(on); const P = f.pt(at, part); logFoot({ owner, at: P, planted, on: on.id }); return P; }
export function footOnFloor(f, { owner, at, part, planted = true, floor = floorLine(f) }) { const P = f.pt(at, part); logFoot({ owner, at: P, planted, on: floor.id }); return P; }

// ---- seat on the chair: the key's seatTop line (the thigh's underside) is a prop resting on the set's chair seat
export function seatOnChair(f, { seat, anchor = "seatTop", part = "legN" }) {
  surf(seat); const P = f.pt(mid2(f.info.anchors[anchor]), part);
  logProp({ id: `${f.id}.seat`, at: P, base: P, on: seat.id, state: "seated" }); return P;
}

// ---- hand flat on the desk top: the key's hand rests ON its deskTop line (the hand's underside is the key's line under handRest); the set's desk top is the surface
export function handOnDesk(f, { top, anchor = "handRest", line = "deskTop", part = "handF", side = "F", dir = [1, 0.1] }) {
  surf(top);
  const hr = f.info.anchors[anchor], ln = f.info.anchors[line], t = (hr[0] - ln[0][0]) / (ln[1][0] - ln[0][0]), under = [hr[0], ln[0][1] + (ln[1][1] - ln[0][1]) * t];
  const G = logKeyHand(f, { side, anchor, part, dir }), P = f.pt(under, part);
  logProp({ id: `${f.id}.handrest`, at: P, base: P, on: top.id, state: "hand flat" }); return { G, P };
}

// ---- hand on a shelf item: the key's folder (held by the hand) lies on the shelf board; `base` (a point on the folder's bottom edge) is the prop's base
export function handOnShelfItem(f, { board, anchor = "grip", base = "folderEnd", part = "handF", side = "F", propId = "folder", dir = [1, 0] }) {
  surf(board);
  const G = logKeyHand(f, { side, anchor, part, dir, pose: "pinch", holds: `${f.id}.${propId}` }), P = f.anchor(base, part), g = f.anchor(anchor, part);
  logProp({ id: `${f.id}.${propId}`, at: [(g[0] + P[0]) / 2, (g[1] + P[1]) / 2], base: P, grip: g, heldBy: `${f.id}.hand${side}`, on: board.id, state: "on the shelf board" }); return { G, P };
}

// ---- ONE envelope held by two actors: the Talker's give and the Teller's take drawings are the same object (the Teller's stays). The board fits ONE segment e0 -> e1 (screen px; e0 = the end the
//   giver holds, e1 = the end the taker holds) and solves both arms onto it (reachTo); both hands are logged and the two props "<id>.give" / "<id>.take" ARE the two ends of that segment, so each
//   hand is measured against the one envelope. After the pass (giverHolds false) the taker holds it alone. Returns the two drawings' own ends (their mismatch is the keys', report it).
export function envelopeShared(g, t, { id = "envelope", e0, e1, giverHolds = true, takerHolds = true, giverHand = "F", takerHand = "N" } = {}) {
  if (giverHolds) { logKeyHand(g, { side: giverHand, anchor: "grip", part: "handF", pose: "pinch", holds: `${id}.give` });
    logProp({ id: `${id}.give`, at: e0, base: e0, grip: e0, heldBy: `${g.id}.hand${giverHand}`, free: "passed between two hands" }); }
  if (takerHolds) { logKeyHand(t, { side: takerHand, anchor: "grip", part: "handN", pose: "pinch", holds: `${id}.take` });
    logProp({ id: `${id}.take`, at: e1, base: e1, grip: e1, heldBy: `${t.id}.hand${takerHand}`, free: "passed between two hands" }); }
  return { giverGrip: g.anchor("grip", "handF"), giverFree: g.anchor("freeEnd", "handF"), takerGrip: t.anchor("grip", "handN"), takerFree: t.anchor("freeEnd", "handN") };
}
// the bone angles (deg, y up, + = counter-clockwise) that put key anchor `anchor` (carried by rig part `part`) on a screen target. make(extraPose) -> a fig with that pose added (the board's own
// call, so the solve sees the same scale and spot). bones = [arm, fore] (2 unknowns, the anchor only) or [arm, fore, hand] with `also: { anchor, part, target }` (a second anchor on the same prop,
// e.g. the envelope's free end: aims the prop too; half weight). Damped Gauss-Newton on the screen error, deterministic. A contact is computed from the thing touched, never placed by eye.
export function reachTo(make, { anchor, part, target, bones, also = null, iters = 20, limit = 40 }) {
  let a = bones.map(() => 0);
  const res = (v) => { const f = make(Object.fromEntries(bones.map((b, i) => [b, v[i]]))), p = f.anchor(anchor, part), r = [p[0] - target[0], p[1] - target[1]];
    if (also) { const q = f.anchor(also.anchor, also.part ?? part); r.push(0.5 * (q[0] - also.target[0]), 0.5 * (q[1] - also.target[1])); } return r; };
  for (let i = 0; i < iters; i++) {
    const r = res(a); if (Math.hypot(r[0], r[1]) < 0.25 && !also) break;
    const d = 0.5, Jc = a.map((_, k) => { const v = a.slice(); v[k] += d; return res(v).map((x, j) => (x - r[j]) / d); }), n = a.length;
    const A = Array.from({ length: n }, (_, i2) => Array.from({ length: n }, (_, j) => Jc[i2].reduce((s2, x, m) => s2 + x * Jc[j][m], 0) + (i2 === j ? 1e-3 : 0))), g = Jc.map((c) => c.reduce((s2, x, m) => s2 + x * r[m], 0));
    for (let c = 0; c < n; c++) { let m = c; for (let q = c + 1; q < n; q++) if (Math.abs(A[q][c]) > Math.abs(A[m][c])) m = q; [A[c], A[m]] = [A[m], A[c]]; [g[c], g[m]] = [g[m], g[c]];
      for (let q = c + 1; q < n; q++) { const f2 = A[q][c] / (A[c][c] || 1e-9); for (let w = c; w < n; w++) A[q][w] -= f2 * A[c][w]; g[q] -= f2 * g[c]; } }
    const x = Array(n).fill(0); for (let c = n - 1; c >= 0; c--) { x[c] = (g[c] - A[c].slice(c + 1).reduce((s2, v2, q) => s2 + v2 * x[c + 1 + q], 0)) / (A[c][c] || 1e-9); }
    a = a.map((v, k) => Math.max(-limit, Math.min(limit, v - 0.8 * x[k])));
  }
  return Object.fromEntries(bones.map((b, i) => [b, a[i]]));
}

// ------------------------------------------------------------------------------------------------ walkers (extras on the walk keys)
const SWING = [0, 0, 0, 0.2, 0.6, 1, 0.8, 0.4];
// the arms' counter-swing for a walk drawing (as talker.mjs armSwing; t = steps walked)
export function armSwing(walk, t, amp = 1) { const u = SWING[Math.floor((((t / 2) % 1) + 1) % 1 * 8 + 1e-6) % 8] * amp * (walk(t).view === "walk3" ? 0.3 : 0.65); return { armN: 26 * u, foreN: 4 * u, armF: -22 * u, foreF: -4 * u }; }
// a walker on ONE card: from a screen point (the floor under the origin), x moving at `speed` px/s, scale from H or scale. The step count comes from the SCREEN distance so a planted shoe stands
// still in the frame (walkPose shifts the drawing back by `at`); the planted shoe is logged (the same physical foot through one step), the rolling toe-off drawing as not planted.
export function walker(who, { id, from, H: Ho, scale, speed, t, face = 1, look, extra = {}, steps = 0, hm: hmo }) {
  const A = ACTORS[who], hm = hmo ?? HM[who], H = Ho ?? hm * scale, step = A.walk.step, sx = from[0] + face * speed * t;
  const n = steps + Math.abs(sx - from[0]) / (step * H), w = A.walk(n, { step }), pose = { ...w, ...armSwing(A.walk, n), ...extra };
  const f = person(who, { view: "walk1", pose: { ...pose, view: w.view }, id, look, flip: face, at: [sx, from[1]], H, ground: true, hm: hmo });
  const fl = floorLine(f, `${id}.floor`), pl = PLANT[who][w.view], par = Math.floor(n) % 2, J = keyInfo(A.draw, w.view).joints, rolling = pl.startsWith("toe");
  logFoot({ owner: `${id}.foot${par}`, at: f.pt(J[pl], "boot" + pl.slice(-1)), planted: !rolling, on: fl.id });
  const sw = pl.endsWith("N") ? "F" : "N"; logFoot({ owner: `${id}.foot${1 - par}`, at: f.pt(J[`heel${sw}`], "boot" + sw), planted: false, on: fl.id });
  f.walk = { n, view: w.view, phase: w.phase }; return f;
}

// ------------------------------------------------------------------------------------------------ painted plate sets (lib/crime/sets/*.mjs): scale + a cycle walker + the wet mirror
// the set's A.floor.scaleAt(y) / A.aisle.at(u).head / A.walk.at(u).head are ADULT head px (0.2365 m a head); an actor's H is its own head height (HM m): H = head * HM / 0.2365
export const ADULT_HEAD = 0.2365;
export const plateH = (who, adultHead) => adultHead * HM[who] / ADULT_HEAD;
// EVEN HOLDS (review 2, notes 1 / 2 / 35 / 62 / 69): the 4 drawings of one step are shown in order, each for an equal share of the step (default 25 % = 4 frames of a 16-frame step), every drawing once per
// step. `at` is walkPose's own (the planted heel stays put while a drawing is held, the body moves by the drawings' own stride), only the cut points are the board's: n = steps walked (continuous),
// holds = the share of the step for each drawing (sum 1). walk = a walkPose / carryWalkPose / umbrellaWalkPose (it carries .planted and .step).
export function evenPose(walk, n, { plant = true, holds = [0.25, 0.25, 0.25, 0.25] } = {}) {
  const V = Object.keys(walk.planted), r = walk.planted, k0 = Math.floor(n + 1e-9), f = Math.max(0, n - k0); let acc = 0, i = 0;
  for (; i < 3; i++) { acc += holds[i]; if (f < acc - 1e-6) break; }
  const view = V[i];
  return { view, at: [plant ? Math.round((r[V[0]] - r[view] - walk.step * f) * 1000) / 1000 : 0, 0], phase: f };
}
// a walker on ONE card at a screen point [x, y] (the floor under the origin) with a number of steps already walked (n, 1 = the 4 drawings once): a walk key list (cyc = "carry" | "umbrella", else the actor's walk drawings).
// The scene moves the point by step * H per step along x (the drawings' own stride), so the planted shoe stands still while a drawing is held. Logs both soles.
export function walkerAt(who, { id, at, H, n, face = 1, look, extra = {}, cyc = null, planted = true, holds }) {
  const C = cyc ? CYCLES[cyc] : null, A = ACTORS[who], walk = C ? C.walk : A.walk, plantMap = C ? C.plant : PLANT[who];
  const w = evenPose(walk, n, { plant: planted, holds }), arms = !C || C.arms ? armSwing(walk, n) : {}, k3 = w.view.endsWith("3") ? 0.3 / 0.65 : 1, sc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * k3]));
  const tq = walk(Object.keys(walk.planted).indexOf(w.view) * 0.25 + 0.125)?.torso, pose = { ...w, ...(tq ? { torso: tq } : {}), ...(C ? (C.arms ? { armN: 0.5 * arms.armN * k3, foreN: 0.5 * arms.foreN * k3 } : {}) : sc(arms)), ...extra };
  const f = person(who, { view: C ? C.first : "walk1", pose: { ...pose, view: w.view }, id, look, flip: face, at, H, ground: true });
  const fl = floorLine(f, `${id}.floor`), pl = plantMap[w.view], par = Math.floor(n + 1e-9) % 2, J = keyInfo(A.draw, w.view).joints, rolling = pl.startsWith("toe");
  logFoot({ owner: `${id}.foot${par}`, at: f.pt(J[pl], "boot" + pl.slice(-1)), planted: planted && !rolling, on: fl.id });
  const sw = pl.endsWith("N") ? "F" : "N"; logFoot({ owner: `${id}.foot${1 - par}`, at: f.pt(J[`heel${sw}`], "boot" + sw), planted: false, on: fl.id });
  f.walk = { n, view: w.view, phase: w.phase }; return f;
}
// a lateral walker: x moves by the drawings' own stride, n = steps from a time in frames (STEP_FRAMES per step), so every drawing is held the same number of frames. from = [x, y] at n = 0, face = +-1.
export const STEP_FRAMES = 16;
export function lateralWalk(who, { id, from, H, frame, face = 1, look, extra = {}, cyc = null, stepFrames = STEP_FRAMES, n0 = 0, holds }) {
  const C = cyc ? CYCLES[cyc] : null, step = (C ? C.walk : ACTORS[who].walk).step, n = n0 + frame / stepFrames;
  return walkerAt(who, { id, at: [from[0] + face * step * H * n, from[1]], H, n, face, look, extra, cyc, holds });
}

// ------------------------------------------------------------------------------------------------ people in the light (review 2, notes 39 / 55): a multiply tint, a soft rim on the light side, soft contact shadows
// litFilter: one SVG filter (id) multiplying the figure by `tint` (k 0..1 = how much of the tint) and laying a soft `rim` edge of rimPx on the side the light comes from (side +1 = the right, -1 = the left).
let LI = 0;
const hex3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export function lit(svg, { tint = "#F4E3CF", k = 1, rim = "#ffe9c8", rimOp = 0.4, rimPx = 3, side = 1, css = "" } = {}) {
  const id = `lit${LI++ % 1000}`, c = hex3(tint).map((v) => 1 - k * (1 - v));
  const flt = `<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="${c[0].toFixed(3)} 0 0 0 0  0 ${c[1].toFixed(3)} 0 0 0  0 0 ${c[2].toFixed(3)} 0 0  0 0 0 1 0" result="t"/>` +
    `<feOffset in="SourceAlpha" dx="${-side * rimPx}" dy="0" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${(rimPx * 0.45).toFixed(2)}" result="eb"/>` +
    `<feFlood flood-color="${rim}" flood-opacity="${rimOp}" result="fc"/><feComposite in="fc" in2="eb" operator="in" result="r1"/><feComposite in="r1" in2="SourceAlpha" operator="in" result="r2"/><feMerge><feMergeNode in="t"/><feMergeNode in="r2"/></feMerge></filter>`;
  return `<defs>${flt}</defs><g${css ? ` style="filter:${css}"` : ""}><g filter="url(#${id})">${svg}</g></g>`;
}
// one soft contact shadow per shoe of the drawing on screen (the sole line from the key's heel / toe joints, carried by the shoe part): about 1.3 shoe lengths wide, 25 % opacity, fading as the shoe lifts
export function shoeShadows(S, f, { op = 0.25, joints = null, floorY = f.floorY } = {}) {
  const view = f.pose?.view ?? f.view, J = joints ?? keyInfo(ACTORS[f.who].draw, view).joints; let s = "";
  for (const side of ["N", "F"]) { if (!J[`heel${side}`] || !J[`toe${side}`]) continue;
    const a = f.pt(J[`heel${side}`], "boot" + side), b = f.pt(J[`toe${side}`], "boot" + side), len = Math.hypot(b[0] - a[0], b[1] - a[1]), lift = Math.max(0, floorY - Math.max(a[1], b[1])), k = Math.max(0, 1 - lift / (0.45 * f.H));
    if (k > 0.02) s += S.shadow((a[0] + b[0]) / 2, floorY + 0.02 * f.H, 0.65 * len * 1.3, 0.085 * f.H, op * k); }
  return s;
}
// a wet-floor reflection (review 2, note 38): the figure mirrored about its sole line, squashed to `sy` of its height, blurred, faded out down the first `depth` px and broken by a few thin ripple lines
export function mirrorFig(svg, x, y, { depth, op = 0.28, sy = 0.6, blur = 5, t = 0, width = depth * 1.4, seed = 1 }) {
  const id = `mf${WM++ % 1000}`, r1 = (v) => Math.round(v * 10) / 10; let rip = "";
  for (let i = 0; i < 7; i++) { const yy = y + depth * (0.1 + 0.8 * ((i * 0.61803 + seed * 0.37) % 1)), w = (0.25 + 0.5 * ((i * 0.37 + seed) % 1)) * 2 * width, x0 = x - width + ((i * 0.71 + 0.3 * Math.sin(t * 0.9 + i)) % 1) * width * 0.6;
    rip += `<rect x="${r1(x0)}" y="${r1(yy)}" width="${r1(w)}" height="${r1(1.6 + 2.2 * (yy - y) / depth)}" fill="#000"/>`; }
  return `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y)}" x2="0" y2="${r1(y + depth)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<mask id="${id}m" maskUnits="userSpaceOnUse" x="${r1(x - width)}" y="${r1(y)}" width="${r1(2 * width)}" height="${r1(depth)}"><rect x="${r1(x - width)}" y="${r1(y)}" width="${r1(2 * width)}" height="${r1(depth)}" fill="url(#${id}g)"/>${rip}</mask>` +
    `<filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>` +
    `<g mask="url(#${id}m)" opacity="${op}"><g transform="translate(${r1(1.6 * Math.sin(t * 2.1))} ${r1(y)}) scale(1 ${-sy}) translate(0 ${-r1(y)})" filter="url(#${id}b)">${svg}</g></g>`;
}
// a wet-floor mirror of a figure: the drawing mirrored about its feet row, only the first `depth` px under the feet (a mask fades it out), blurred and rippled: a dark wet sheen, never a big grey shape.
// svg = the figure's svg (the same string), (x, y) the feet, op the opacity at the feet.
let WM = 0;
export function wetMirror(svg, x, y, { depth, op = 0.22, t = 0, width = depth * 1.6 }) {
  const id = `wm${WM++ % 1000}`, r1 = (v) => Math.round(v * 10) / 10;
  return `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y)}" x2="0" y2="${r1(y + depth)}"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<mask id="${id}m" maskUnits="userSpaceOnUse" x="${r1(x - width)}" y="${r1(y)}" width="${r1(2 * width)}" height="${r1(depth)}"><rect x="${r1(x - width)}" y="${r1(y)}" width="${r1(2 * width)}" height="${r1(depth)}" fill="url(#${id}g)"/></mask></defs>` +
    `<g mask="url(#${id}m)" opacity="${op}"><g transform="translate(${r1(x + 1.6 * Math.sin(t * 2.1))} ${r1(2 * y + 2)}) scale(1 -1) translate(${-r1(x)} 0)" filter="url(#cs-blur3)">${svg}</g></g>`;
}

// ------------------------------------------------------------------------------------------------ camera adapter for the CODED sets (sets-c.mjs): world -> the screen anchor + scale the core takes
export const depthOf = (K, P) => toCam(K, P)[2];
export const toScreen = (K, ...P) => P.map((p) => proj(K, p));
// the card through world point P: where it lands on screen and px per metre on it (a plate set gives the same two numbers: the anchor and floor.scaleAt(y))
export const cardAt = (K, P) => ({ at: proj(K, P), scale: K.f3 / depthOf(K, P) });
// the world floor point (y = 0) on the card plane of camera depth d, under screen x sx; K.r is horizontal, so it is a horizontal screen line
export function floorPoint(K, sx, d) {
  const lat = (sx - 540) * d / K.f3, hy = -(K.C[1] + K.f[1] * d) / K.u[1];
  return [0, 1, 2].map((i) => K.C[i] + K.f[i] * d + K.u[i] * hy + K.r[i] * lat);
}
