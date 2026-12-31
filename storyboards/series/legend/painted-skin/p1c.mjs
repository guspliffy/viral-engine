// Painted Skin, board slice p1c = shots 7-10 (SHOT-SPEC-P1.md lines 218-297, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (lane set, PL.laneParts): P.back -> floor pools -> people BEHIND the stall table (the Taoist, 8-10) / far people -> P.mid (stall table) -> people in front (Wang) -> held props -> P.front -> P.light(faceBoxes()) -> grade.
// SHOT 7 depth run (SLICES Departure 1): Wang = A.run(12) at tc = u, drawn at yaw 0 (toward us), plan point [0, 2600 - vg u, 0]; the camera is PW.viewAt(shotBeats({ g7: [2600, 2600 - vg 4.35] })).
//   vg is measured ONCE from the clip: a stock run travels INSIDE pose.root (state.x stays 0), so vg = (root z hh at tc 5 - at tc 3) / 2 x 25.5 cm/hh = 3.10 hh/s x 25.5 = 79.2 cm/s (printed by `VG()`; checked
//   against the head's px travel at yaw 90 as well). At yaw 0 the pose has no lateral drift (head x constant, measured), so the spec's "lateral x is dropped" costs nothing.
// SHOT 8-10: the Taoist stands BEHIND the stall table (between P.back and P.mid); Wang is in front of it. Reach targets are computed in the holder's lane (hh from the feet, y up) from screen px.
//   Hand targets that follow another figure (Wang -> the Taoist's near forearm) read that figure from a QUIET probe draw (fresh log arrays: the board render has no __ARMLOG).
// SHOT 10 hand-over (24.50): before it the whisk is holdProp of the Taoist's near hand (L); from it, holdProp of Wang's upper hand (R) with the grip at the handle's upper end (grip offset -7 cm), so the whisk does not jump:
//   Wang's hands sit 7 cm above / below the handle middle in both phases. The prop's scale eases from the Taoist's px/cm to Wang's over 23.90-24.50 (the whisk comes toward the camera; a 2x size jump on one frame was the alternative).
// FACES: girl `sweet` = calm. Hand sides (which of Wang's hands is the upper one, which of the Taoist's hands is on which table point) are my pick: R upper, L lower; Taoist's near hand L on the screen-right point.
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PL from "../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo, shadowX } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const wang = preset("scholar-blue", { owner: "wang" });
const girl = preset("girl-loops", { owner: "girl" });
const tao = preset("taoist-grey", { owner: "taoist" });
const Aw = actor(wang, { dir: 1 }), Ag = actor(girl, { dir: 1 }), At = actor(tao, { dir: -1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
let BEATS = null, BEATS_VG = null;
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));

// ---- a quiet probe: fresh checker logs, returns { r, arms, hands, heads }
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG", "__PROPLOG", "__SURFLOG"];
function quiet(fn) {
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try { const r = fn(); return { r, arms: globalThis.__ARMLOG, hands: globalThis.__HANDLOG, heads: globalThis.__HEADLOG }; }
  finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
const probe = (person, pose, at) => quiet(() => drawLayered(person, pose, at));
const headOf = (person, pose, at) => probe(person, pose, at).heads.at(-1).head.slice();
function atForHead(person, pose, yaw, k, to) {
  const at = { x: to[0], y: to[1] + person.fig.P.head * k, k, yaw, on: "floor" }, h = headOf(person, pose, at);
  return { ...at, x: at.x + (to[0] - h[0]), y: at.y + (to[1] - h[1]) };
}
// the face box of a drawn person from a QUIET probe (the board render sets no __HEADLOG, so faceBoxes() would be empty there): null for back views
function faceBox(person, pose, at) {
  const r = quiet(() => drawLayered(person, pose, at)), keep = globalThis.__HEADLOG;
  globalThis.__HEADLOG = r.heads; const f = faceBoxes().find((b) => b.owner === String(person.owner ?? person.fig?.owner ?? r.heads.at(-1)?.owner)) ?? faceBoxes().at(-1); globalThis.__HEADLOG = keep;
  return f ?? null;
}
const addFace = (x, boxes, person, pose, at, r) => { const f = faceBox(person, pose, at); if (f) { x.face(f.x, f.y, r); boxes.push(f); } };
const laneOf = (at, k, p) => [(p[0] - at.x) / k, (at.y - p[1]) / k];                  // screen px -> the holder's lane (hh from the feet origin, y up)
const mouthExpr = (x, id, t, base) => { const m = x.talk(id, t); return m > 0.03 ? { state: "talk", talk: m } : base; };

// ------------------------------------------------------------------------------------------------ shot 7
const T7 = 4.35;
// FIX PASS p1c shot 7 (Sol 7, director answer 2): knee-up framing, no feet in frame; Wang at head (300, 1010) k 200 (boots start ~ y 1940); the arms pump at his sides (armsOut: the pump as hand height at his sides, never across the chest).
const K7 = 210, WH7x = 440, GX7 = -110;
let AT7 = null;
const armsOut = (p) => { const h = {}; for (const n of ["L", "R"]) { const q = p.hands?.[n]; if (!q) { h[n] = q; continue; } const sg = n === "L" ? 1 : -1, r = p.root, u = clamp((q.at[2] - r[2] - 1.1) / 1.0, -0.2, 1.4); h[n] = { ...q, at: [sg * (0.95 + 0.08 * u), r[1] + 0.65 + 0.5 * u, r[2] + 0.1], elbow: [sg * 2.0, r[1] + 0.6, r[2] - 0.2] }; } return p.hands ? { ...p, hands: h } : p; };   // the stock run swings the hands 2-3.8 hh FORWARD (z): at yaw 0 the flat arm folds across the chest; here the swing (z) becomes the hand's height (3.3 +- 0.55 hh) at his sides, elbow pole outward
const WX7 = -45;   // DEPARTURE: spec has Wang on the lane axis (x 0, head 540,795): at k 120 his body (+-190 px) hides the girl, who walks +-54 px about the axis 1.6 km behind him. Wang runs 45 cm west of the axis (head x ~ 330); the girl stays on the axis.
const RUN_TC0 = 0.8;   // DEPARTURE: the clip starts from the rest stand (0.4 s gait ease-in): at tc 0 Wang would STAND on the cut from shot 6 (BEFORE NEXT BEAT says still running). Start 0.8 s in; the out leg (5.2 s) still covers 0.8 + 4.35. vg is unchanged (steady gait).
let VGv = null;
export const VG = () => (VGv ??= (() => { const c = Aw.run(12), z = (tc) => play(tc, c).pose.root[2]; return ((z(5) - z(3)) / 2) * HH; })());   // cm/s at 1x cadence
function draw7(t, x) {
  const th = mood(7), u = t - x.t0, L = light(x);
  const vg = VG();
  BEATS_VG ??= PW.shotBeats(x.T, { g7: [2600, 2600 - vg * T7] });
  const v = PW.viewAt(t, BEATS_VG), cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  // ---- Wang: run at 1x cadence, in place, yaw 0, KNEE-UP (FIX-PASS p1c: feet never in frame, the hem + boots fall below the frame): k 200, head at (WH7x, 1010); arms pumped at the sides (armsOut)
  const wy = 2600 - vg * u, q = cam.project([WX7, wy, 0]);
  const clip = (Aw._run12 ??= Aw.run(12)), s = play(RUN_TC0 + u, clip);
  const lk = ease((t - 14.20) / 0.25) * (1 - ease((t - 14.80) / 0.30));
  const pose = armsOut({ ...s.pose, head: { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 50 * lk }, expr: { state: "fear" } });
  const k = K7;
  AT7 ??= atForHead(wang, armsOut(play(RUN_TC0, clip).pose), 0, K7, [WH7x, 1140]);
  const at = { ...AT7, y: AT7.y + 0.7 * (s.pose.root[1] - 3.17) * K7, on: "floor7w" };   // the track camera takes 70 % of the run bob out (ARM_POP / LEG_POP at k 210 were the bob: 0.4 hh = 84 px in 0.1 s)
  logSurface({ id: "floor7w", a: [0, AT7.y], b: [1080, AT7.y] });
  // the nearest lantern south of him (above-behind: he runs north)
  const ly = [1000, 1450, 1900, 2350, 2800, 3250, 3700].find((y) => y > wy + 250 && cam.depth([0, y, 330]) > 60) ?? 3700, lq = cam.project([0, ly, 330]);
  const wSvg = drawLayered(wang, pose, at);
  const wLit = bodyLight(wang, pose, at, { from: [lq.x, lq.y], col: PK.E.lantern, a: 0.3 });
  const boxes = []; addFace(x, boxes, wang, pose, at, 0.45 * k);
  // ---- the slim figure: walkTo from 13.60 in lane y 3700 (lantern 7), lit only inside the pool
  let gSvg = "", gPool = "", gLit = "";
  if (t >= 13.60) {
    const gq = cam.project([GX7, 3700, 0]), gk = HH * gq.s, gc = (Ag._w7 ??= walkTo(Ag, { ...Ag.rest(0), x: -2.4 }, 6.2, { dur: 2.7 }));
    const gs = play(t - 13.60, gc), gx = gq.x + gs.x * gk, gpose = { ...gs.pose, expr: { state: "calm" } };
    const gat = { x: gx, y: gq.y, k: gk, yaw: gs.yaw, on: "floor7g" }, sx = gq.x + shadowX(gs) * gk;
    const lvl = 1 - ease((Math.abs(gs.x) - 1.5) / 0.9);                       // lit while |x| < 1.5 hh, out by 2.4
    const glq = cam.project([GX7, 3700, 330]);
    logSurface({ id: "floor7g", a: [0, gq.y], b: [1080, gq.y] });
    gPool = floorPool({ x: sx, y: gq.y, rx: 1.4 * gk, col: PK.E.lanternPool, k: lvl });
    gSvg = drawLayered(girl, gpose, gat);
    gLit = bodyLight(girl, gpose, gat, { from: [glq.x, glq.y], col: PK.E.lantern, a: 0.45 * lvl })
      + (lvl < 0.99 ? bodyLight(girl, gpose, gat, { from: [gx, gq.y], col: "#0d1030", a: 0.6 * (1 - lvl), mode: "multiply" }) : "");
  }
  const set = P.back + gPool + gSvg + gLit + wSvg + wLit + P.mid + P.front + P.light(boxes);
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 8
// DEPARTURE: walkTo ignores dur 0.75 (its lead-in turn 0.75 s + the walk + a 0.98 s settle = 3.48 s whatever o.dur says; walkTo clips never run shorter than ~2.2 s). To have Wang at his place by 17.00 (his grip starts then):
// the clip starts at 0.75 (the turn-in skipped: yaw 90 from frame 0) and runs at 2.5x until its end (u = 1.09 s), then the stand clip at 1x. His 4 steps are the spec's quick stumble.
const WALK_S = 1.4, W8X = 360, W8START = -1.6;   // FIX PASS (ARM_POP / LEG_POP 16.32-16.57): the walk covers 1.6 hh (was 3.0) at 1.4x (was 1.6x): ~2.2 hh/s instead of 3.8
const WALK_C0 = 1.25;   // the clip's out leg (root z 0 -> D) runs clip-time 1.05-2.2: the turn-in before it is skipped
const wTime = (u, dur) => { const uEnd = (dur - WALK_C0) / WALK_S; return u < uEnd ? WALK_C0 + WALK_S * u : dur + (u - uEnd); };
function draw8(t, x) {
  const th = mood(8), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-stall", { F: lerp(1100, 1150, ease(u / dur)) }), cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  // ---- the Taoist (behind the table): stand, both hands on the table top (packing), the near hand back to rest by 17.40
  const tq = cam.project([-250, 360, 0]), tk = HH * tq.s * 1.06, tt = cam.project(PW.ANCHORS.s2StallTable);
  const ts = play(t, At.stand(60)), tb = { pose: ts.pose, Y: -35, x: 0 };
  const tHead = (a, b) => ease((t - a) / b);
  const orig = { x: tq.x, y: tq.y };
  const p1 = laneOf(orig, tk, [tt.x - 0.15 * tk, tt.y]), p2 = laneOf(orig, tk, [tt.x + 0.15 * tk, tt.y]);
  // FIX PASS: the near hand does NOT go back to rest (the sleeve would vanish behind the table): from 16.9 it rises to pL, the table left (Wang side), 0.75 tk above the cloth, and stays there to the end: the sleeve Wang grabs is held out between them in plain view
  const pL = laneOf(orig, tk, [tt.x - 0.85 * tk, tt.y - 0.75 * tk]), pN = () => { const e = ease((t - 16.9) / 0.35); return [lerp(p2[0], pL[0], e), lerp(p2[1], pL[1], e), lerp(p2[2] ?? 0, pL[2] ?? 0, e)]; };
  let s1 = reachTo(At, tb, "L", pN, { t, t0: 16.05, ramp: 0.4, pose: "open", step: false });
  s1 = reachTo(At, s1, "R", () => p1, { t, t0: 16.05, ramp: 0.4, pose: "open", step: false });
  const hy = -25 * tHead(17.00, 0.3);
  const l8 = s1.pose.hands?.L;   // FIX PASS (CUT_NEW 19.10): the whisk is in his near (L) hand from here on (shot 9 and 10 keep it there), hanging from it
  const tpose = { ...s1.pose, hands: { ...s1.pose.hands, ...(l8 ? { L: { ...l8, pose: "hold" } } : {}) }, head: { ...(s1.pose.head ?? {}), yaw: (s1.pose.head?.yaw ?? 0) + hy }, expr: { state: hy < -1 ? "stern" : "calm" } };
  logSurface({ id: "floor8t", a: [0, tq.y], b: [1080, tq.y] });
  const tat = { x: tq.x + s1.x * tk, y: tq.y, k: tk, yaw: s1.Y, on: "floor8t" };
  const tSvg = drawLayered(tao, tpose, tat) + holdProp(tao, tpose, tat, "L", { ...PP.holdSpec("whisk", tk / HH, { swing: 0, n: 28 }), turn: false, rot0: 0 }).svg;
  const lq1 = cam.project([-300, 250, 320]), lq2 = cam.project([-300, 650, 320]);
  const tLit = bodyLight(tao, tpose, tat, { from: [lq1.x, lq1.y], col: PK.E.lantern, a: 0.3 });
  const tPool = floorPool({ x: tq.x, y: tq.y, rx: 1.4 * tk, col: PK.E.lanternPool, k: 0.8 });
  const boxes = []; addFace(x, boxes, tao, tpose, tat, 0.45 * tk);
  const tArm = quiet(() => drawLayered(tao, tpose, tat)).arms.filter((a) => String(a.owner).endsWith(".L")).at(-1);   // the Taoist's near forearm (probe: elbow + wrist in px)
  // ---- Wang: stumbles in (walkTo 4 steps, 0.75 s, from the left), then stands; from 17.00 his near hand grips the Taoist's near forearm
  const wq = { ...cam.project([-215, 470, 0]), x: W8X }, wk = HH * wq.s;   // FIX PASS: Wang stands LEFT (feet x W8X), the Taoist stays at his stall right (x ~ 597): both readable, a gap between them, his reach spans it   // spec LEFT-OVERS fallback (the walk pops at k 112): feet [-215, 470] (k 99)
  const wc = (Aw._w8 ??= walkTo(Aw, { ...Aw.rest(0), x: W8START }, 0, { dur: 0.75 })), wl = play(wTime(t - x.t0, wc.dur), wc, Aw.stand(60));
  const wb = { pose: wl.pose, Y: wl.yaw, x: wl.x }, worig = { x: wq.x, y: wq.y };
  const mid = () => { const a = tArm; return laneOf(worig, wk, [(a.elbow[0] + a.wrist[0]) / 2, (a.elbow[1] + a.wrist[1]) / 2]); };
  const w1 = reachTo(Aw, wb, "R", mid, { t, t0: 17.00, ramp: 0.3, pose: "hold", step: false });
  const wexpr = mouthExpr(x, "L06", t, { state: "fear" });
  const wpose = { ...w1.pose, expr: { ...wexpr, look: 0.5 * ease((t - 16.90) / 0.2) } };
  const wat = { x: wq.x + w1.x * wk, y: wq.y, k: wk, yaw: w1.Y, on: "floor8w" };
  logSurface({ id: "floor8w", a: [0, wq.y], b: [1080, wq.y] });
  const wSvg = drawLayered(wang, wpose, wat);
  const wLit = bodyLight(wang, wpose, wat, { from: [lq2.x, lq2.y], col: PK.E.lantern, a: 0.3 });
  const wPool = floorPool({ x: wq.x, y: wq.y, rx: 1.4 * wk, col: PK.E.lanternPool, k: 0.8 });
  addFace(x, boxes, wang, wpose, wat, 0.45 * wk);
  const set = P.back + tPool + tSvg + tLit + P.mid + wPool + wSvg + wLit + P.front + P.light(boxes);
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 9
let AT9 = null;
function draw9(t, x) {
  const th = mood(9), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-taoist-close", { F: lerp(2300, 2400, ease(u / dur)) }), cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  const k = 318, ts = play(t, At.stand(60)), P9 = tao.fig.P;
  const still = { ...ts.pose, blink: t >= 20.5 && t < 22.9 ? 0 : (ts.pose.blink ?? 0) };
  AT9 ??= atForHead(tao, play(x.t0, At.stand(60)).pose, -15, k, [540, 870]);
  const tb = { pose: still, Y: -15, x: 0 };
  // two taps (4 f each) on "heart": z forward 0.85 hh + 0.10 hh x pulse, at shoulder height - 0.4 hh in front of the chest
  const pulse = (a) => { const f = (t - a) * 30; return f >= 0 && f < 4 ? Math.sin((f / 4) * Math.PI) : 0; };
  // FIX PASS (Sol 15): the old point (0, chest, 0.85) lay on his own chest + beard. Now the hand goes OUT to his near side (x -1.2 hh, screen left of the body), at chest-low (shoulder - 0.8 hh, above the table banner) and forward 1.5 hh = toward the lens = Wang's chest; each tap jabs 0.15 hh down and 0.08 in (more and the elbow flips across the chest).
  const tap = (tt) => { const pl = Math.max(pulse(22.31), pulse(22.44)); return [-1.3 + 0.08 * pl, P9.shoulder - 0.7 - 0.15 * pl, 1.5]; };
  const near = reachTo(At, tb, "R", () => { const [a, b, c] = tap(t); return [a, b, c]; }, { t, t0: 21.90, t1: 22.95, ramp: 0.3, pose: "point", step: false });
  const mouth = mouthExpr(x, "L07", t, { state: "stern" });
  // FIX PASS (CUT_NEW 22.95): the whisk is in his far (L) hand all through shot 9, hanging at his side behind the stall table, so shot 10 starts with it already in that hand (only the handle top shows above the cloth)
  const lh = near.pose.hands?.L, pose = { ...near.pose, hands: { ...near.pose.hands, ...(lh ? { L: { ...lh, pose: "hold" } } : {}) }, expr: { ...mouth, look: 0, blink: 0 } };
  const at = { ...AT9, x: AT9.x + near.x * k, yaw: near.Y };
  const tSvg = drawLayered(tao, pose, at) + holdProp(tao, pose, at, "L", { ...PP.holdSpec("whisk", k / HH, { swing: 0, n: 28 }), turn: false, rot0: 0 }).svg;
  const tLit = bodyLight(tao, pose, at, { from: [200, 300], col: PK.E.lantern, a: 0.25 });
  const boxes = []; addFace(x, boxes, tao, pose, at, 0.5 * k);
  const set = P.back + tSvg + tLit + P.mid + P.front + P.light(boxes);
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 10
const T_OFFER = 23.05, T_GRAB = 23.55, T_HAND = 24.50, T_REACH = 22.95;   // FIX PASS: the Taoist's reach starts with the shot (ramp 0.9, was 0.4: PROP_POP 143 px at 23.22), Wang's hands go in from 23.55 (ramp 0.55, was 23.90 / 0.35: the SNAP); the whisk grows from the Taoist's scale x1.3 (hair readable) to Wang's over the same time
const swingOf = (t) => (t < T_OFFER ? 0 : 0.9 * Math.sin(2 * Math.PI * 1.2 * t) * Math.exp(-(t - T_OFFER) / 1.2));
let AW10 = null;
function draw10(t, x) {
  const th = mood(10), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-whisk", { F: lerp(1300, 1360, ease(u / dur)) }), cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  const H = PW.anchor(v, "s2WhiskHands");
  const tq = cam.project([-250, 360, 0]), tk = HH * tq.s * 1.06, wk = 300;
  const kT = tk / HH;                                                         // Taoist's px per cm
  const kW = wk / HH;                                                         // Wang's px per cm
  const kk = (tt) => lerp(kT * 1.3, kW, ease((tt - T_GRAB) / (T_HAND - T_GRAB)));  // the whisk's scale: the Taoist's until 23.90, Wang's from 24.50
  const spec = (tt, gy = 0) => { const s = PP.holdSpec("whisk", kk(tt), { swing: swingOf(tt), n: 28 }); return { ...s, grip: [0, gy * kk(tt)], turn: false, rot0: 0 }; };   // turn:false, rot0 0: the whisk hangs vertical (the hand angle of a forward reach would lay it flat)
  // ---- the Taoist
  const tState = (tt) => {
    const ts = play(tt, At.stand(60)), tb = { pose: ts.pose, Y: -35, x: 0 }, orig = { x: tq.x, y: tq.y };
    let s = reachTo(At, tb, "L", () => laneOf(orig, tk, [H.x, H.y]), { t: tt, t0: T_REACH, t1: 25.40, ramp: 0.9, pose: "hold", step: false });
    const lh = s.pose.hands?.L, pose = { ...s.pose, hands: { ...s.pose.hands, ...(lh ? { L: { ...lh, pose: "hold" } } : {}) }, expr: { ...mouthExpr(x, "L08", tt, { state: "stern" }) } };   // the hand stays "hold" (the whisk is in it from shot 8 on: CUT_POSE 22.95)
    return { pose, at: { x: tq.x + s.x * tk, y: tq.y, k: tk, yaw: s.Y, on: "floor10t" } };
  };
  logSurface({ id: "floor10t", a: [0, tq.y], b: [1080, tq.y] });
  const T = tState(t), tSvg = drawLayered(tao, T.pose, T.at);
  const tLit = bodyLight(tao, T.pose, T.at, { from: [cam.project([-250, 400, 330]).x, cam.project([-250, 400, 330]).y], col: PK.E.lantern, a: 0.3 });
  const tPool = floorPool({ x: tq.x, y: tq.y, rx: 1.4 * tk, col: PK.E.lanternPool, k: 0.8 });
  const boxes = []; addFace(x, boxes, tao, T.pose, T.at, 0.45 * tk);
  // ---- the whisk before the hand-over: where the handle ends are (grip middle +- 7 cm along the handle)
  const endsOf = (w, tt) => { const r = (w.rot * Math.PI) / 180, ux = Math.sin(r), uy = -Math.cos(r), d = 7 * kk(tt); return { up: [w.gx + ux * d, w.gy + uy * d], dn: [w.gx - ux * d, w.gy - uy * d], rot: w.rot }; };
  const tw = (tt, tS, real) => {
    const f = () => holdProp(tao, tS.pose, tS.at, "L", spec(tt));
    const w = real ? f() : quiet(f).r;
    const hq = quiet(() => drawLayered(tao, tS.pose, tS.at)).hands.filter((h) => String(h.owner).endsWith(".L")).at(-1);
    return { ...w, gx: hq.grip[0], gy: hq.grip[1] };
  };
  const frozen = t >= T_HAND ? endsOf(tw(T_HAND, tState(T_HAND), false), T_HAND) : null;
  let wSvgs = "", whiskSvg = "";
  // ---- Wang: head target (150, 840) k 300 yaw 125; both hands to the handle ends from 23.90
  const wpose0 = play(x.t0, Aw.stand(60)).pose;
  AW10 ??= atForHead(wang, wpose0, 125, wk, [150, 840]);
  const ws = play(t, Aw.stand(60)), wb = { pose: ws.pose, Y: 125, x: 0 };
  let ends;
  if (t < T_HAND) { const w = tw(t, T, t < T_HAND); ends = endsOf(w, t); whiskSvg = w.svg; }
  else { const e = ease((t - 25.00) / 0.6), d = 0.45 * wk * e, dy = 0.28 * wk * e; ends = { up: [frozen.up[0] - d, frozen.up[1] + dy], dn: [frozen.dn[0] - d, frozen.dn[1] + dy], rot: frozen.rot }; }   // FIX PASS: both hands draw the whisk toward his chest (left 0.45 wk, down 0.28 wk) and it ENDS there in his RIGHT hand: p1d's shot 11 starts from this
  const wo = { x: AW10.x, y: AW10.y };
  const lane = (p) => laneOf(AW10, wk, p);
  // FIX PASS (ARM_POP: the reach arm flips its elbow when the hand goes from hanging to a point near the shoulder): both hands are already RAISED (ready, low-left of the handle) when the shot starts (reach from 22.65, weight 1 at 22.95: the flip happens before the cut), then glide to the handle ends over 23.55-24.10
  const gl = ease((t - T_GRAB) / 0.55), pre = (e, dy) => [lerp(e[0] - 0.45 * wk, e[0], gl), lerp(e[1] + dy * wk, e[1], gl)];
  let w1 = reachTo(Aw, wb, "R", () => lane(pre(ends.up, 0.55)), { t, t0: x.t0 - 0.35, ramp: 0.3, pose: "hold", step: false });
  w1 = reachTo(Aw, w1, "L", () => lane(pre(ends.dn, 0.7)), { t, t0: x.t0 - 0.35, ramp: 0.3, pose: "hold", step: false });
  const wpose = { ...w1.pose, expr: { state: "calm", look: 0 } };
  const wat = { ...AW10, x: AW10.x + w1.x * wk, yaw: w1.Y };
  if (t >= T_HAND) { const w = holdProp(wang, wpose, wat, "R", spec(t, -7)); whiskSvg = w.svg; }
  const wSvg = drawLayered(wang, wpose, wat);
  const wLit = bodyLight(wang, wpose, wat, { from: [cam.project([-250, 400, 330]).x, cam.project([-250, 400, 330]).y], col: PK.E.lantern, a: 0.3 });
  addFace(x, boxes, wang, wpose, wat, 0.5 * wk);   // back 3/4: skipped when the stock draws the back of the head
  const set = P.back + tPool + tSvg + tLit + P.mid + wSvg + wLit + whiskSvg + P.front + P.light(boxes);
  return finish(set, t);
}

export const shots = [{ shot: 7, draw: draw7 }, { shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }, { shot: 10, draw: draw10 }];
