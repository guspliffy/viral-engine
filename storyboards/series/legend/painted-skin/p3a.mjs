// Painted Skin, board slice p3a = shots 32-35 (SHOT-SPEC-P3.md lines 12-87, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// 32 / 33: PB.bedroom after the people (faceBoxes needs their heads): S.back -> pools -> people -> S.mid -> S.front -> S.light. 34 / 35: PL.laneParts: P.back -> madman (on the heap) -> P.mid -> crowd + Chen -> P.front -> P.light.
// DEPARTURES: the madman is dir -1 (faces screen left, R = far hand strikes and holds the stick in 34 + 35, as p3b) and Chen kneels at his LEFT (the spec put her right); 32 has its own camera (south of the bed: Wang's face + Chen in frame); 34 / 35 have their own near camera (heapView) so the madman is the subject (F-fix 11 Dec).
// Shared clips: Chen's kneel Ac.kneel(60) (33: its up phase; 34-35: walkTo + a 0.8 s bridge + the kneel, one chain, tc = t - 72.30); the madman's seated strike M (34-35: tc = max(1.9, t - 74.80)).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PL from "../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { makeStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const chen = preset("wife-pine", { owner: "chen" });
const tao = preset("taoist-grey", { owner: "taoist" });                      // backSword + beltGourd layers: sword sheathed, gourd on the belt
const mad = preset("beggar-rags", { owner: "madman" });
const crowd1 = makeStock("man", { owner: "crowd1", palette: "soot" }), crowd3 = makeStock("woman", { owner: "crowd3", palette: "teal" });
const Ac = actor(chen, { dir: 1 }), Ac2 = actor(chen, { dir: -1 }), At = actor(tao, { dir: -1 }), Am = actor(mad, { dir: -1 });
const A1 = actor(crowd1, { dir: 1 }), A3 = actor(crowd3, { dir: -1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
const lampPx = (cam) => { const q = cam.project(PW.ANCHORS.s3Lamp); return [q.x, q.y]; };
const room = (x, t, v, th, o = {}) => PB.bedroom(v, t, { lamp: PW.lampLevel(light(x).level("lamp", t), t), door: 1, th, faces: faceBoxes(), ...o });
const talkExpr = (x, id, t, rest = "calm") => { const m = x.talk(id, t); return m > 0.03 ? { state: "talk", talk: m } : rest; };

// ------------------------------------------------------------------------------------------------ shot 32
const CHEN32 = [-420, -105, 0], WANG_FACE = PW.ANCHORS.s3WangFace;
// F-fix D32 + S30: a new camera from the south side of the bed (the Taoist's side; the p2c view s3-bed-med is the model): Wang's still face on the pillow near the lens, Chen kneeling behind the bed's north edge, whole head + shoulders in frame
const aim = (C, P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]); return { yaw: Math.round(Math.atan2(d[1], d[0]) * 1800 / Math.PI) / 10, pitch: Math.round(Math.atan2(-d[2], h) * 1800 / Math.PI) / 10 }; };
const C32 = [-60, 110, 118], A32 = aim(C32, [-430, -30, 85]);
const view32 = (u, dur) => ({ ...PW.view("s3-bed-close"), C: C32, ...A32, cx: 520, cy: 1020, F: lerp(1900, 1940, ease(u / dur)) });
const wang = preset("scholar-blue", { owner: "wang" });
const wangBed = { ...wang, def: { ...wang.def, face: (F, c, fb, ctx) => wang.def.face(F, c, fb, { ...ctx, sp: wang.def.faceSpec(ctx.id) }) } };   // lib gap (as p2c / p3b): headInBed's face ctx has no sp
function draw32(t, x) {
  const th = mood(32), u = t - x.t0, dur = x.t1 - x.t0, lv = PW.lampLevel(light(x).level("lamp", t), t);
  const v = view32(u, dur), cam = PW.camera(v), lp = lampPx(cam);
  const q = cam.project(CHEN32), k = HH * q.s;
  const s = play(2.1 + u, Ac2.kneel(60));
  const hy = lerp(0, 50, ease((t - 67.55) / 0.40));
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), yaw: hy }, expr: talkExpr(x, "L15", t, { state: "fear" }) };
  const base = { pose, Y: Ac2.rest(0).Y, x: 0 }, at0 = { x: q.x, y: q.y, k };
  // both hands rest on the quilt's north edge (y -76, top h 50): screen x from the camera, the height in real cm
  const edge = (wx) => [(cam.project([wx, -80, 50]).x - at0.x) / k, (q.y - cam.project([wx, -80, 50]).y) / k];
  let st1 = reachTo(Ac2, base, "L", () => edge(-445), { t: u, t0: -0.25, ramp: 0.25, pose: "open", step: false });
  st1 = reachTo(Ac2, st1, "R", () => edge(-400), { t: u, t0: -0.25, ramp: 0.25, pose: "open", step: false });
  const at = { x: q.x + st1.x * k, y: q.y, k, yaw: st1.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  x.face(q.x - 0.08 * k, q.y - 4.14 * k, 0.5 * k);
  const wq = cam.project(WANG_FACE), wk = HH * wq.s;
  x.face(wq.x, wq.y, 0.5 * wk);
  const pool = floorPool({ x: q.x, y: Math.min(q.y, 1860), rx: 1.4 * k, col: PK.E.lampPool, k: lv });
  const person = drawLayered(chen, st1.pose, at) + bodyLight(chen, st1.pose, at, { from: lp, col: PK.E.lamp, a: 0.35 });
  const wangSvg = headInBed(u, { person: wangBed, rise: 99, x: wq.x, y: wq.y, k: wk, dir: -1, door: -1, turn: 0, expr: { state: "calm", blink: 0 }, cover: true });
  const S = room(x, t, v, th, { quiltFront: true });
  return finish(S.back + pool + person + wangSvg + S.mid + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 33
const KNEEL33 = [-300, -20, 0], TAO33 = [-290, 80, 0], DOOR = [-10, 0, 0];
const T_RISE = 69.05, T_TURN = 70.65, T_RUN = 71.20, T_DOOR = 73.50;   // turnTo dur 0.45 + its 0.1 s head lead = a 0.55 s clip: the run starts when it has ended (71.20, spec 71.10: yawSnap hits at the 71.10 switch)
const HAND33 = [0.9, 1.7, 2.0];   // x of the L / R hand from the rest spot (hh, screen right +) and their height above the floor
const KN_UP = 57.95, KN_UP_END = 59.55;            // Ac.kneel(60): the up phase (1.6 s) is tc 57.95-59.55 (0.45 + 1.6 + 55.9 hold)
const T_BR = 0.70;
const RUN = Ac.run(14), RUN_TC0 = 0.75;            // out leg only (pose in place, yaw 180: Departure 1); the travel is the clip's own root z (hh), the cadence c makes her reach the door at 73.50
const runZ = (tc) => play(tc, RUN).pose.root[2];
let CAD = null;
function cadence() {
  if (CAD != null) return CAD;
  const D = (Math.hypot(DOOR[0] - KNEEL33[0], DOOR[1] - KNEEL33[1]) / HH), T = T_DOOR - T_RUN;
  let a = 0.6, b = 2.0;
  for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (runZ(RUN_TC0 + c * T) - runZ(RUN_TC0) < D) a = c; else b = c; }
  return (CAD = (a + b) / 2);
}
function draw33(t, x) {
  const th = mood(33), u = t - x.t0, dur = x.t1 - x.t0, lv = PW.lampLevel(light(x).level("lamp", t), t);
  const v = PW.view("s3-door-out", { F: lerp(940, 1000, ease(u / dur)) }), cam = PW.camera(v), lp = lampPx(cam);
  // ---- the Taoist: still stand toward the door (yaw -90), sword sheathed on his back, gourd on his belt; the mouth from L16
  const qT = cam.project(TAO33), kT = HH * qT.s * 1.06, rs = At.rest(u);
  const tPose = { ...rs.pose, expr: talkExpr(x, "L16", t, "calm") };
  logSurface({ id: "floorT", a: [0, qT.y], b: [1080, qT.y] });
  const tAt = { x: qT.x, y: qT.y, k: kT, yaw: -90, on: "floorT" };
  x.face(qT.x, qT.y - 5.2 * kT, 0.5 * kT);
  const taoSvg = drawLayered(tao, tPose, tAt) + bodyLight(tao, tPose, tAt, { from: lp, col: PK.E.lamp, a: 0.3 });
  // ---- Chen: kneel up (69.05-70.65), turnTo 180 (70.65-71.10), depth run (71.10-)
  let cSvg = "", cAt;
  const kSt = play(KN_UP_END, Ac.kneel(60)), turn = turnTo(Ac, { pose: kSt.pose, Y: kSt.yaw, x: kSt.x }, 180, { dur: 0.45 }), turnEnd = play(99, turn);
  const qC = cam.project(KNEEL33), kC = HH * qC.s;
  let pose, yaw, px = qC.x, py = qC.y, kk = kC;
  if (t < T_TURN) {
    // F-fix S33 (CUT_REACH): the hands still rest low in front of her as in shot 32 (on the quilt edge) and come off it as she rises (back at rest by T_RISE + 0.55)
    const k0 = play(KN_UP + (t - T_RISE), Ac.kneel(60)), tu = t - T_RISE;
    let s = { pose: k0.pose, Y: k0.yaw, x: k0.x };
    s = reachTo(Ac, s, "L", () => [HAND33[0], HAND33[2]], { t: tu, t0: -0.25, t1: 0.55, ramp: 0.25, pose: "open", step: false });
    s = reachTo(Ac, s, "R", () => [HAND33[1], HAND33[2]], { t: tu, t0: -0.25, t1: 0.55, ramp: 0.25, pose: "open", step: false });
    pose = s.pose; yaw = s.Y; px += s.x * kC;
  }
  else if (t < T_RUN) { const s = play(t - T_TURN, turn); pose = s.pose; yaw = s.yaw; px += s.x * kC; }
  else {
    const c = cadence(), tc = RUN_TC0 + c * (t - T_RUN), d = Math.min(HH * (runZ(tc) - runZ(RUN_TC0)), 1e4), L = Math.hypot(DOOR[0] - KNEEL33[0], DOOR[1] - KNEEL33[1]);
    const wp = [KNEEL33[0] + (DOOR[0] - KNEEL33[0]) * d / L, KNEEL33[1] + (DOOR[1] - KNEEL33[1]) * d / L, 0], q = cam.project(wp);
    const sr = play(tc, RUN);
    // F-fix S33: (FOOT_SLIDE / LEG_POP 71.3) the feet step from the end of the turn into the run (bridge, 0.30 s) instead of switching clips; (CROSS) the arms hang at her sides and swing against the legs (the clip's hands reach forward, which crosses the midline from behind)
    let sP = sr.pose, bx = 0, bY = 180;
    if (t < T_RUN + T_BR) { const b = bridge({ pose: turnEnd.pose, Y: turnEnd.yaw, x: turnEnd.x }, { pose: sr.pose, Y: 180, x: 0 }, (t - T_RUN) / T_BR); sP = b.pose; bx = b.x; bY = b.Y; }
    const wA = ease((t - T_RUN) / T_BR), sw = clamp(-(sr.pose.feet.L.ball[2] - sr.pose.feet.R.ball[2]) * 0.3, -0.45, 0.45), rz = sr.pose.root[2];
    const hang = (sd, sg) => ({ at: [sg * 0.55, 2.85, rz + sg * sw * 0.8], elbow: [sg * 0.5, 3.85, rz + sg * sw * 0.3], pose: "open" });
    const mixA = (a, b) => a.map((v, i) => lerp(v, b[i], wA));
    const hands = {};
    for (const [sd, sg] of [["L", 1], ["R", -1]]) { const h = hang(sd, sg), c = sP.hands[sd]; hands[sd] = { ...c, at: mixA(c.at, h.at), elbow: mixA(c.elbow, h.elbow), pose: "open" }; }
    pose = { ...sP, hands }; yaw = bY; kk = HH * q.s; px = q.x + bx * kk; py = q.y;
    if (cam.depth(wp) < 60) kk = 0;
  }
  logSurface({ id: "floor", a: [0, py], b: [1080, py] });
  if (kk > 0) {
    cAt = { x: px, y: py, k: kk, yaw, on: "floor" };
    x.face(px, py - 4.6 * kk, 0.5 * kk);
    cSvg = drawLayered(chen, { ...pose, expr: "fear" }, cAt) + bodyLight(chen, { ...pose, expr: "fear" }, cAt, { from: lp, col: PK.E.lamp, a: 0.3 });
  }
  const poolT = floorPool({ x: qT.x, y: qT.y, rx: 1.4 * kT, col: PK.E.lampPool, k: lv });
  const poolC = floorPool({ x: qC.x, y: qC.y, rx: 1.4 * kC, col: PK.E.lampPool, k: lv });
  const S = room(x, t, v, th);
  return finish(S.back + poolT + poolC + taoSvg + cSvg + S.mid + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shots 34 / 35 (the heap, grey before dawn)
// F-fix D34 + S31 + S10 + S19 (11 Dec): the madman is the subject; Chen comes in from frame LEFT and kneels at his left (so his R = far hand strikes toward her with the stick it holds all through: Am dir -1, as p3b);
// two small passers cross behind him with real travel (their walk clips start before the cut), the third (crowd3) stands and laughs; the camera is near (the lane's SW side), not the lib's far view.
const MAD_FEET = [230, 345, 0], CHEN_FEET = [105, 355, 0], CROWD3 = [380, 275, 0];
const TILT = -45, GRIPY = 0;
const T_IMP = 78.4667, T_SW0 = 78.30, STICK_HIGH = -160, STICK_BACK = 20;   // impact frame; swing start (5 f before it); wind-up angle (long end up, a little behind); the angle after the recoil
const SEAT = 1.8, M = Am.strike({ seated: true, seat: SEAT });                 // the basket seat: 1.8 hh (actions.mjs header)
const crowd2 = makeStock("man", { owner: "crowd2", palette: "brick" }), A2 = actor(crowd2, { dir: -1 });
// Chen: walkTo (frame left -> her spot, 2.2 hh), cut after its last step (walk stops at tW), a 0.8 s bridge into the kneel clip (the clip's own 1 s settle would delay the kneel past the shot)
const CH_X0 = 2.2, CW = walkTo(Ac, { ...Ac.rest(0), x: -CH_X0 }, 0, { dur: 1 }), KC = Ac.kneel(60);
const CH_TW = (() => { for (let t = 0; t < CW.dur; t += 0.01) if (Math.abs(play(t, CW).pose.root[2]) >= CH_X0 - 0.02) return t; return CW.dur; })(), CH_BR = 0.8;
const CH_APPROACH = { name: "approach", dur: CH_TW + CH_BR, at: (t) => (t <= CH_TW ? CW.at(t) : bridge(CW.at(CH_TW), KC.at(0), ease((t - CH_TW) / CH_BR))) };
// F-fix2 (framecheck FACE_EDGE 74.80): the log of her face was the feet point, not the drawn head (the walk leans and travels, the head is ~200 px ahead of it): it is now the measured head (probeOf), and the walk starts 0.1 s earlier so the head is
// fully in frame (x 87, r 66) from the first frame of the shot and she walks on to her spot
const T_CHEN = 72.20;
// the head centre and the shoulder joint nearest the madman (greatest screen x) of a drawn person, measured from a test draw with the logs of the real draws kept apart
function probeOf(person, pose, at) {
  const LG = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], sv = LG.map((g) => globalThis[g]);
  LG.forEach((g) => { globalThis[g] = null; }); globalThis.__ARMLOG = []; globalThis.__HEADLOG = [];
  try {
    drawLayered(person, pose, at);
    const own = person.fig?.owner ?? person.owner, a = globalThis.__ARMLOG.filter((e) => String(e.owner).startsWith(own)).map((e) => e.shoulder);
    return { head: globalThis.__HEADLOG.at(-1).head, shoulder: a.reduce((m, q) => (q[0] > m[0] ? q : m)) };
  } finally { LG.forEach((g, i) => { globalThis[g] = sv[i]; }); }
}
function heap(t, x, v, n) {
  const th = mood(n), u = t - x.t0, cam = PW.camera(v), moon = PW.moonAt(cam), from = [Math.min(1500, Math.max(-400, moon.x)), moon.y];
  const P = PL.laneParts(v, t, { dawn: PK.dawnAmt() });
  const cool = (person, pose, at) => bodyLight(person, pose, at, { from, col: PK.E.moon, a: 0.15, mode: "multiply" });
  // ---- the madman (dir -1: faces screen left, toward Chen)
  const qM = cam.project(MAD_FEET), kM = HH * qM.s, sM = play(Math.max(1.9, t - 74.80), M);
  const song = t >= 74.50 && t < 76.45 ? { state: "talk", talk: 0.35 + 0.25 * Math.sin(2 * Math.PI * 2.2 * t) } : null;
  const l17 = n === 35 ? x.talk("L17", t) : 0;
  const expr = l17 > 0.03 ? { state: "talk", talk: l17 } : n === 35 ? { state: "talk", talk: 0.4 } : song ?? "calm";
  const nod = n === 34 ? lerp(-14, 0, ease((t - 75.40) / 0.30)) : 0;
  const mPose = { ...sM.pose, expr, head: { ...(sM.pose.head ?? {}), tilt: (sM.pose.head?.tilt ?? 0) + 6 * Math.sin(2 * Math.PI * 0.8 * t), nod: (sM.pose.head?.nod ?? 0) + nod } };
  const mAt = { x: qM.x + sM.x * kM, y: qM.y, k: kM, yaw: sM.yaw, on: "floorM" };
  x.face(mAt.x, mAt.y - 5.2 * kM, 0.5 * kM);
  logSurface({ id: "floorM", a: [0, qM.y], b: [1080, qM.y] });
  const madSvg = drawLayered(mad, mPose, mAt) + cool(mad, mPose, mAt);
  // ---- Chen: walkTo from frame left, then the kneel (one chain)
  const qC = cam.project(CHEN_FEET), kC = HH * qC.s, sC = play(t - T_CHEN, CH_APPROACH, KC);
  // F-fix2 (Sol 19): the blow lands at T_IMP (the impact frame): her near shoulder dips and the head ducks within 2 f, stays down, then she drops (slump forward, 0.4 s) and holds
  const hit = n === 35 ? ease((t - T_IMP + 0.03) / 0.07) : 0, slump = n === 35 ? ease((t - T_IMP - 0.12) / 0.4) : 0;
  const cPose = { ...sC.pose, expr: "fear", pitch: (sC.pose.pitch ?? 0) + 9 * slump, side: (sC.pose.side ?? 0) + SIDE * hit, head: { ...(sC.pose.head ?? {}), nod: (sC.pose.head?.nod ?? 0) + 14 * hit + 6 * slump } };
  const cAt = { x: qC.x + sC.x * kC, y: qC.y, k: kC, yaw: sC.yaw, on: "floorC" };
  logSurface({ id: "floorC", a: [0, qC.y], b: [1080, qC.y] });
  const cPr = probeOf(chen, cPose, cAt);
  x.face(cPr.head[0], cPr.head[1], 0.5 * kC);   // the drawn head (the walk leans and the root travels: the feet point is not under it)
  const chenSvg = drawLayered(chen, cPose, cAt) + cool(chen, cPose, cAt);
  // ---- the stick (R hand). 34: upright in the hand. 35: the hand rises 76.85-78.05 (the clip's wind-up), the stick settles HIGH BEHIND (long end up and back) by 78.2, then a 5 f overhead swing (T_SW0 -> T_IMP) whose long end ends ON
  // her shoulder (aimed from the hand to SHO each frame, the grip slid so the end reaches it), then it recoils off her within 4 f (not laid across her)
  const striking = t >= 76.85, kS = kM / HH;
  let stickSvg;
  if (n === 34 || !striking) stickSvg = holdProp(mad, mPose, mAt, "R", { ...PP.holdSpec("stick", kS, { t }), turn: false, rot0: 0 }).svg;
  else {
    const spec = (o) => ({ ...PP.holdSpec("stick", kS, { t, rot0: 180 + TILT }), ...o });
    const sv = globalThis.__PROPLOG; globalThis.__PROPLOG = null;
    let ref; try { ref = holdProp(mad, mPose, mAt, "R", spec({})); } finally { globalThis.__PROPLOG = sv; }
    const near = (a, b) => a + 360 * Math.round((b - a) / 360);                       // a, turned by whole turns to lie closest to b
    const sho = cPr.shoulder, dx = sho[0] - ref.x, dy = sho[1] - ref.y, D = Math.hypot(dx, dy);
    const aimA = (Math.atan2(-dx, dy) * 180) / Math.PI;                                // long end -> her shoulder (rot r points the long end along (-sin r, cos r))
    const gy = 80 * kS - D;                                                            // grip slid along the stick so the long end stops at the shoulder
    const high = near(STICK_HIGH, ref.rot), wH = ease((t - 78.0) / 0.2);
    let rot = ref.rot + wH * (high - ref.rot);
    const sw = clamp((t - T_SW0) / (T_IMP - T_SW0));
    if (sw > 0) rot = high + (near(aimA, high - 200) - high) * (sw * sw);              // overhead, down in front: the angle falls from high behind through up to the shoulder
    const rec = ease((t - T_IMP - 0.07) / 0.13);                                       // after 2 f on the shoulder the stick is drawn back up
    if (rec > 0) rot = near(aimA, high - 200) + rec * (near(STICK_BACK, near(aimA, high - 200)) - near(aimA, high - 200));
    const gripY = sw > 0 ? gy * (1 - rec) : 0;
    stickSvg = holdProp(mad, mPose, mAt, "R", spec({ turn: false, rot0: rot, grip: [0, gripY] })).svg;
  }
  // ---- the crowd: crowd1 crosses behind L -> R, crowd2 R -> L further back (34, the clips start before the cut so they are at stride at it); crowd3 stands, head to the madman, laughs from 78.55 (35)
  let crowd = "";
  const q3 = cam.project(CROWD3), k3 = HH * q3.s, r3 = A3.rest(u), laugh = n === 35 && t >= 78.55 ? { state: "talk", talk: 0.5 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * t)) } : "calm";
  const p3 = { ...r3.pose, expr: laugh }, a3 = { x: q3.x, y: q3.y, k: k3, yaw: r3.Y, on: "floor3" };
  logSurface({ id: "floor3", a: [0, q3.y], b: [1080, q3.y] });
  const crowd3Svg = drawLayered(crowd3, p3, a3) + cool(crowd3, p3, a3);   // behind the madman (she is farther back: y 270 against his 345)
  const walker = (A, ps, from, to, y, tStart, id, st) => {
    const q = cam.project([...ps.slice(0, 1), y, 0]), k = HH * q.s, s1 = play(t - tStart, walkTo(A, { ...A.rest(0), x: from }, to, { dur: 1 }));
    const a1 = { x: q.x + s1.x * k, y: q.y, k, yaw: s1.yaw, on: id };
    logSurface({ id, a: [0, q.y], b: [1080, q.y] });
    return drawLayered(st, s1.pose, a1) + cool(st, s1.pose, a1);
  };
  const back = n !== 34 ? "" : walker(A1, [PASS1[0]], PASS1[1], PASS1[2], PASS1[3], 72.25, "floor1", crowd1) + walker(A2, [PASS2[0]], PASS2[1], PASS2[2], PASS2[3], 72.25, "floor2", crowd2);
  const front = n === 35 && t >= 78.30 && t < 78.75;   // the blow: the stick is drawn over her shoulder
  const body = P.back + (n === 34 ? back : "") + crowd3Svg + madSvg + (front ? "" : stickSvg) + P.mid + chenSvg + crowd + (front ? stickSvg : "") + P.front + P.light(faceBoxes());
  return th, body;
}
const PASS1 = [270, -3, 3, 110], PASS2 = [265, 3, -3, 190], SIDE = -8;   // [world x of the lane origin, x from, x to (hh), world y (cm)]
const C34 = [60, 620, 100], A34 = aim(C34, [190, 370, 70]);
const heapView = (F, xMad) => { const v = { ...PW.view("s2-heap-dawn"), C: C34, ...A34, cx: 540, cy: 1000, F }; return { ...v, cx: 540 + xMad - PW.camera(v).project(MAD_FEET).x }; };   // the madman's feet at screen x = xMad
function draw34(t, x) { const u = t - x.t0; return finish(heap(t, x, heapView(lerp(1380, 1430, ease(u / (x.t1 - x.t0))), 650), 34), t); }
function draw35(t, x) { const u = t - x.t0; return finish(heap(t, x, heapView(lerp(1500, 1540, ease(u / (x.t1 - x.t0))), 700), 35), t); }

export const shots = [{ shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }, { shot: 35, draw: draw35 }];
