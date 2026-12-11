// Painted Skin, board slice p3a = shots 32-35 (SHOT-SPEC-P3.md lines 12-87, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// 32 / 33: PB.bedroom after the people (faceBoxes needs their heads): S.back -> pools -> people -> S.mid -> S.front -> S.light. 34 / 35: PL.laneParts: P.back -> madman (on the heap) -> P.mid -> crowd + Chen -> P.front -> P.light.
// DEPARTURE: the madman faces screen RIGHT (dir +1, yaw +35): Chen is right of him in both heap views (spec says dir -1 'toward Chen').
// Shared clips: Chen's kneel Ac.kneel(60) (33: its up phase, 34-35: after walkTo, one chain, one tc = t - 73.75); the madman's seated strike M (34-35: tc = max(1.9, t - 74.80)).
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
const Ac = actor(chen, { dir: 1 }), Ac2 = actor(chen, { dir: -1 }), At = actor(tao, { dir: -1 }), Am = actor(mad, { dir: 1 });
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
const T_BR = 0.30;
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
    let sP = sr.pose;
    if (t < T_RUN + T_BR) { const b = bridge({ pose: turnEnd.pose, Y: turnEnd.yaw, x: turnEnd.x }, { pose: sr.pose, Y: 180, x: 0 }, (t - T_RUN) / T_BR); sP = b.pose; }
    const wA = ease((t - T_RUN) / T_BR), sw = clamp(-(sr.pose.feet.L.ball[2] - sr.pose.feet.R.ball[2]) * 0.3, -0.45, 0.45), rz = sr.pose.root[2];
    const hang = (sd, sg) => ({ at: [sg * 0.55, 2.85, rz + sg * sw * 0.8], elbow: [sg * 0.5, 3.85, rz + sg * sw * 0.3], pose: "open" });
    const mixA = (a, b) => a.map((v, i) => lerp(v, b[i], wA));
    const hands = {};
    for (const [sd, sg] of [["L", 1], ["R", -1]]) { const h = hang(sd, sg), c = sP.hands[sd]; hands[sd] = { ...c, at: mixA(c.at, h.at), elbow: mixA(c.elbow, h.elbow), pose: "open" }; }
    pose = { ...sP, hands }; yaw = 180; px = q.x; py = q.y; kk = HH * q.s;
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
const MAD_FEET = [230, 345, 0], CHEN_FEET = [205, 430, 0], CROWD1 = [60, 640, 0], CROWD3 = [300, 620, 0];
const SEAT = 1.8, M = Am.strike({ seated: true, seat: SEAT });                 // the basket seat: 1.8 hh (actions.mjs header)
const CHEN_WALK = walkTo(Ac2, { ...Ac2.rest(0), x: 5.0 }, 0, { dur: 1.35 }), CHEN_CLIP = [CHEN_WALK, Ac2.kneel(60)];
// walkTo(..., { dur: 1.35 }) is infeasible (the clip is 3.64 s for 5 hh: bridge-in 0.7 + settle 0.9 + 5 steps at the fastest cadence): the clip starts at 72.40 (already walking at the cut, 3.4 hh from the madman), the kneel at 76.04, both knees down 78.09 (spec 77.15)
const T_CHEN = 72.40;
function heap(t, x, v, n) {
  const th = mood(n), u = t - x.t0, cam = PW.camera(v), moon = PW.moonAt(cam), from = [Math.min(1500, Math.max(-400, moon.x)), moon.y];
  const P = PL.laneParts(v, t, { dawn: PK.dawnAmt() });
  const cool = (person, pose, at) => bodyLight(person, pose, at, { from, col: PK.E.moon, a: 0.15, mode: "multiply" });
  // ---- the madman
  const qM = cam.project(MAD_FEET), kM = HH * qM.s, sM = play(Math.max(1.9, t - 74.80), M);
  const song = t >= 74.50 && t < 76.45 ? { state: "talk", talk: 0.35 + 0.25 * Math.sin(2 * Math.PI * 2.2 * t) } : null;
  const l17 = n === 35 ? x.talk("L17", t) : 0;
  const expr = l17 > 0.03 ? { state: "talk", talk: l17 } : n === 35 ? { state: "talk", talk: 0.4 } : song ?? "calm";
  const nod = n === 34 ? lerp(-14, 0, ease((t - 75.40) / 0.30)) : 0;
  const mPose = { ...sM.pose, expr, head: { ...(sM.pose.head ?? {}), tilt: (sM.pose.head?.tilt ?? 0) + 6 * Math.sin(2 * Math.PI * 0.8 * t), nod: (sM.pose.head?.nod ?? 0) + nod } };
  const mAt = { x: qM.x + sM.x * kM, y: qM.y, k: kM, yaw: sM.yaw, on: "floorM" };
  logSurface({ id: "floorM", a: [0, qM.y], b: [1080, qM.y] });
  const striking = t >= 76.85;
  const stick = n === 34 || !striking ? { ...PP.holdSpec("stick", kM / HH, { t }), turn: false, rot0: 0 } : PP.holdSpec("stick", kM / HH, { t });
  const madSvg = drawLayered(mad, mPose, mAt) + cool(mad, mPose, mAt);
  const stickSvg = holdProp(mad, mPose, mAt, n === 34 ? "R" : "L", stick).svg;   // dir +1: near hand R (34, upright), striking (far) hand L (35)
  // ---- Chen: walkTo from frame right (73.75-75.10), then the kneel (both knees down at 77.15); one chain
  const qC = cam.project(CHEN_FEET), kC = HH * qC.s, sC = play(t - T_CHEN, ...CHEN_CLIP);
  const flinch = n === 35 ? 10 * (ease((t - 78.45) / 0.10) - ease((t - 78.55) / 0.25)) : 0;
  const cPose = { ...sC.pose, expr: "fear", head: { ...(sC.pose.head ?? {}), nod: (sC.pose.head?.nod ?? 0) + flinch } };
  const cAt = { x: qC.x + sC.x * kC, y: qC.y, k: kC, yaw: sC.yaw, on: "floorC" };
  logSurface({ id: "floorC", a: [0, qC.y], b: [1080, qC.y] });
  x.face(cAt.x, cAt.y - 4.4 * kC, 0.5 * kC);
  const chenSvg = drawLayered(chen, cPose, cAt) + cool(chen, cPose, cAt);
  // ---- the crowd: crowd1 walks across the foreground (34), crowd3 stands with the head to the madman (laughs in 35, talk 0.5 sine 4 Hz from 78.55)
  let crowd = "";
  const q3 = cam.project(CROWD3), k3 = HH * q3.s, r3 = A3.rest(u), laugh = n === 35 && t >= 78.55 ? { state: "talk", talk: 0.5 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * t)) } : "calm";
  const p3 = { ...r3.pose, expr: laugh }, a3 = { x: q3.x, y: q3.y, k: k3, yaw: r3.Y, on: "floor3" };
  logSurface({ id: "floor3", a: [0, q3.y], b: [1080, q3.y] });
  crowd += drawLayered(crowd3, p3, a3) + cool(crowd3, p3, a3);
  if (n === 34) {
    const q1 = cam.project(CROWD1), k1 = HH * q1.s, s1 = play(t - x.t0, walkTo(A1, { ...A1.rest(0), x: -3 }, 3, { dur: x.t1 - x.t0 }));
    const a1 = { x: q1.x + s1.x * k1, y: q1.y, k: k1, yaw: s1.yaw, on: "floor1" };
    logSurface({ id: "floor1", a: [0, q1.y], b: [1080, q1.y] });
    crowd += drawLayered(crowd1, s1.pose, a1) + cool(crowd1, s1.pose, a1);
  }
  const body = P.back + madSvg + stickSvg + P.mid + chenSvg + crowd + P.front + P.light(faceBoxes());
  return th, body;
}
function draw34(t, x) { const u = t - x.t0, v = PW.view("s2-heap-dawn", { F: lerp(1000, 1050, ease(u / (x.t1 - x.t0))) }); return finish(heap(t, x, v, 34), t); }
function draw35(t, x) { const u = t - x.t0, v = PW.view("s2-heap-med", { F: lerp(1100, 1140, ease(u / (x.t1 - x.t0))) }); return finish(heap(t, x, v, 35), t); }

export const shots = [{ shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }, { shot: 35, draw: draw35 }];
