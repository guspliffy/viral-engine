// Jorogumo, board slice p1c = shots 9-12 (SHOT-SPEC-P1.md lines 167-224 + Departure 20 of SHOT-SPEC-P3.md; LIB-NOTES wins where it differs). Exports shots = [{ shot, draw(t, x) }].
// 9 I5 the stump torn into the falls (F-STUMP) | 10 calm beat, the woman dim in the gap (F-FACE reframe) | 11 "Clever... clever." A F-LOW, B F-GAP push | 12 carry away, the pale hand takes the sandal (F-WIDE).
// Every px comes from FW.anchor / KW.camera of a view. Frames are heavy: stills only.
import * as FW from "../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as J from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { embrace, drawEmbrace } from "../../../../tools/svg2d/lib/folklore/stock/embrace.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const E = JLK.E;
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const pt = (v, P) => KW.camera(v).project(P);
const AN = FW.ANCHORS;
const wob = (u, a, f, ph) => a * Math.sin(u * f * 6.2832 + ph);
const shakeAt = (v, dx, dy) => ({ ...v, cx: v.cx + dx, cy: v.cy + dy });

let KEEP = null;
const begin = () => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); JLK.resetIds(); };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => JLK.grade() + JLK.vignette() + JLK.grain(Math.round(t * 30));

const girl = preset("girl-redskirt", { owner: "girl" }), Ag = actor(girl, { dir: 1 });
const dad = preset("man-woodcutter", { owner: "dad" }), Ad = actor(dad, { dir: 1 });

// the woman far behind the falls at the gap: a dim shape (no face drawn at dim 1), hands per mode
function womanFar(v, t, mode, yaw = 0, extra = {}) {
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  return J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw, t, face: "sweet", dim: 1, hands: J.joroSpin(t, mode), ...extra }, { silent: true });
}
// the pair, embrace clutch at a plan point; yaw 35 * dir
function pair(v, P, dir, tt, o = {}) {
  const q = pt(v, P), k = Math.min(130, 25.5 * q.s) * (o.kMul ?? 1);
  const s = embrace(Ad, Ag, tt, { phase: "clutch", yaw: 35 * dir });
  return { s, q, k, svg: () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k }) };
}

// ================================================================== SHOT 9 (15.35-17.50) I5: the stump torn into the falls
// PROVISIONAL (BLOCKED, reported): F-STUMP puts the pair spot at px (1604, 1274) = off frame; F-GRAB (Departure 20 camera of 5 / 8A) gives (682, 1331) k146, stump (202, 926) k68
const V9 = { C: [-140, -60, 135], yaw: -75.1, pitch: 7.3, F: 1050, cx: 600, cy: 860, wl: 1300, th: 0.45, dawn: 0 };
const stumpEllipse = (v) => {
  const top = pt(v, [AN.stump[0], AN.stump[1], 60]), bot = pt(v, [AN.stump[0], AN.stump[1], 0]), a = pt(v, [AN.stump[0], AN.stump[1] - 45, 60]), b = pt(v, [AN.stump[0], AN.stump[1] + 45, 60]);
  return { c: [top.x, top.y], rx: 45 * top.s, ry: Math.abs(b.y - a.y) / 2, h: bot.y - top.y };
};
// the lib rips at stumpGone 0.18 (RIP): shake 0 -> 0.18 over u 0.10-0.50 so the rip lands at u 0.50, then 0.18 -> 1 over u 0.50-1.70 (spec said 0.05: the lib header RIP is 0.18)
const RIP = 0.18, S_END = [310, -1444];
function stumpGoneAt(u) { return u < 0.10 ? 0 : u < 0.50 ? (RIP - 0.005) * sm((u - 0.10) / 0.40) : u < 1.70 ? lerp(RIP, 1, (u - 0.50) / 1.20) : 1; }
// the stump's moving base on the plan (same formula as the lib stumpBody) -> plan point at mid height
function stumpPlan(g) {
  const S = FW.PLAN.STUMP; if (g < RIP) return [S.x, S.y, 30];
  const w = (g - RIP) / (1 - RIP), e = Math.pow(w, 0.85), lift = 28 * Math.sin(Math.PI * Math.min(1, w * 2.4));
  return [lerp(S.x, S_END[0], e), lerp(S.y, S_END[1], e), 25 + lift + 30 * Math.cos(lerp(7, 78, sm(w * 3.2)) * Math.PI / 180)];
}
function draw9(t, x) {
  begin();
  const u = t - x.t0, th = 0.9;   // S09-S11 share th 0.9 / dawn 0 (Sol 10)
  let v = V9;
  if (u >= 0.50 && u <= 0.70) { const a = (u - 0.50) / 0.20, d = Math.sin(a * Math.PI) * 10; v = shakeAt(v, wob(u, d, 11, 0.4), wob(u, d, 9, 1.9)); }
  if (u >= 1.70 && u <= 1.85) { const a = (u - 1.70) / 0.15, d = Math.sin(a * Math.PI) * 6; v = shakeAt(v, wob(u, d, 11, 0.4), wob(u, d, 9, 1.9)); }
  JLK.mood(th, 0); JLK.M.stump = "#a5734a"; JLK.M.stumpTop = "#e0b27a";   // Sol 8: fresh wood + roots lighter (roots share M.stump: lib has one colour for both)
  const S = FW.pool(v, t, { dawn: 0, threat: th, stumpGone: stumpGoneAt(u), seed: 1, keepMood: true });
  const D = womanFar(v, t, "pause");
  const P = [AN.rockEdge[0] - 60, AN.rockEdge[1] + 40, 30];
  const pr = pair(v, P, 1, u + 2);
  const g = stumpGoneAt(u), e0 = stumpEllipse(v), hh = 25.5 * pt(v, AN.stump).s;
  const sp = pt(v, stumpPlan(g)), sp0 = pt(v, stumpPlan(0)), inFalls = u >= 1.70, gone = Math.max(0, 1 - sm((g - 0.86) / 0.14));
  const e = { ...e0, c: [e0.c[0] + sp.x - sp0.x, e0.c[1] + sp.y - sp0.y], rx: e0.rx * Math.max(0.2, gone), ry: e0.ry * Math.max(0.2, gone) }, sl = TH.stumpLoops(e.c, e.rx, e.ry, e.h * gone, 3);
  const tight = clamp((u - 0.05) / (4 / 30));
  const head = TH.loopHead(D.out, sl.around, { turns: 3 });
  const end = inFalls ? [sp.x, sp.y] : head;
  const line = TH.thread([D.out, end], "tighten", t, { k: 5, hh, tight, pluckAt: [15.45], threat: 1 });
  const loops = inFalls ? { back: "", front: "" } : TH.thread([D.out, head], "loops", t, { k: 5, hh, ...sl, wind: 1, tight: 1, threat: 1 });
  const man = () => pr.svg();
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: pr.q.x, y: pr.q.y, rx: 260 * pr.k / 105, col: E.sun, a: 0.30 });
  svg += line + loops.back + loops.front + man() + bodyLight(man, pr.s.F.pose, { x: pr.q.x, y: pr.q.y, k: pr.k, on: "floor" }, { from: [-300, 500], col: E.sun, a: 0.30 });   // Sol 8: the coils stay behind the pair
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}


// head turn: his first, hers 3 f later; amount in deg (+ toward screen right), ramp 6 f
const turn = (u, u0, d, f = 6) => d * sm((u - u0) / (f / 30));
function setHeads(s, dF, dK) { s.F.pose.head = { ...(s.F.pose.head ?? {}), yaw: (s.F.pose.head?.yaw ?? 0) + dF }; s.K.pose.head = { ...(s.K.pose.head ?? {}), yaw: (s.K.pose.head?.yaw ?? 0) + dK }; }

// ================================================================== SHOT 10 (17.50-19.25) calm beat: the pair breathes, the dim woman stands in the gap
const V10 = FW.VIEWS["F-FACE"], P10 = [AN.rockEdge[0] - 60, AN.rockEdge[1] + 40, 30], PH10 = [AN.girlHead[0], AN.girlHead[1], 30];   // 10 and 11A: the pair at the her-head plan point (the rockEdge spot is behind / off the F-FACE and F-LOW cameras)
function draw10(t, x) {
  begin();
  const u = t - x.t0, th = 0.9;
  const v = reframe(V10, 0.75 * (1 + 0.03 * clamp(u / 1.75)), PH10, [520, 1200]);
  const S = FW.pool(v, t, { dawn: 0, threat: th, stumpGone: 1, seed: 1 });
  const D = womanFar(v, t, "pause");
  const q = pt(v, PH10), k = 25.5 * q.s;
  const s = embrace(Ad, Ag, u + 5, { phase: "clutch", yaw: 35, exprF: "stern", exprK: "fear" });
  // Sol 9: two uneven breaths (1.1 s, 0.8 s) then settle; amplitude 0.04 hh via the breath channel
  const br = u < 1.1 ? Math.sin(Math.PI * u / 1.1) : u < 1.9 ? Math.sin(Math.PI * (u - 1.1) / 0.8) * 0.85 : 0;
  s.F.pose.breath = clamp(br); s.K.pose.breath = clamp(br * 0.9);
  for (const p of [s.F.pose, s.K.pose]) { p.breathAmp = 0.04; p.breathSh = 0.04; }
  const f = (u - 0.9) * 30; s.K.pose.blink = f < 0 || f > 6 ? 0 : f < 2 ? f / 2 : 1 - (f - 2) / 4;
  const man = () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k });
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: q.x, y: q.y, rx: 260 * k / 105, col: E.sun, a: 0.30 });
  svg += man() + bodyLight(man, s.F.pose, { x: q.x, y: q.y, k, on: "floor" }, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

// ================================================================== SHOT 11 (19.25-21.45) "Clever... clever.": A F-LOW the pair + falls, B F-GAP her face talking
const V11A = V9, V11B = FW.VIEWS["F-GAP"], PH = AN.girlHead;
function draw11A(t, x) {
  begin();
  const u = t - x.t0, th = 0.9, v = reframe(V11A, 1.4, [P10[0], P10[1], 120], [560, 900]);   // D8: F-GRAB reframed on the pair's heads, girl head k ~200
  const S = FW.pool(v, t, { dawn: 0, threat: th, stumpGone: 1, seed: 1 });
  const D = womanFar(v, t, "pause");
  const q = pt(v, P10), k = 25.5 * q.s;
  const s = embrace(Ad, Ag, u + 6, { phase: "clutch", yaw: 35, exprF: "stern", exprK: "fear" });
  const uw = t - x.word("L04", 0);   // first "Clever" (19.45): his head turns to the falls over 8 f, hers 3 f later
  setHeads(s, turn(uw, 0, 20, 8), turn(uw, 3 / 30, 20, 8));
  const stop = clamp((uw + 0.1) / 0.1); s.F.pose.breath *= 1 - stop; s.K.pose.breath *= 1 - stop;   // breath stops on the word
  const man = () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k });
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: q.x, y: q.y, rx: 260 * k / 105, col: E.sun, a: 0.30 });
  svg += man() + bodyLight(man, s.F.pose, { x: q.x, y: q.y, k, on: "floor" }, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}
function draw11B(t, x) {
  begin();
  const uB = t - x.cut[0], th = 0.9, g0 = FW.anchor(V11B, "gap");
  const v = reframe(V11B, 1.08, AN.gap, [540, 900]);
  const S = FW.pool(v, t, { dawn: 0, threat: th, stumpGone: 1, seed: 1 });
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  const f = (t - 21.35) * 30, blink = f < 0 || f > 8 ? 0 : f < 3 ? f / 3 : 1 - (f - 3) / 5;   // one slow blink after the word
  const D = J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw: 0, t, face: "sweet", dim: 0, blink, hands: J.joroSpin(t, "pause"), talk: x.talk("L04", t), threat: 0.5 });
  D.__ = g0;
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}
function draw11(t, x) { return t < x.cut[0] ? draw11A(t, x) : draw11B(t, x); }

// ================================================================== SHOT 12 (21.45-23.85) wide: he carries her away, the pale hand takes the sandal
const V12 = FW.VIEWS["F-WIDE"], T_HAND = 22.20, CL = [22.40, 23.00];   // Sol 12: close-up on the sandal 22.40-23.00 (0.6 s); hand rise 5 f, close 10 f, down 10 f so the whole grab + pull fits
const PATH_A = [-700, 150, 25];   // Sol 11: the path to the SW (lib SPOTS pathA); they walk toward it
function draw12(t, x) {
  begin();
  const u = t - x.t0, th = 0.9, close = t >= CL[0] && t < CL[1];
  const mkS = (v) => FW.pool(v, t, { dawn: 0, threat: th, stumpGone: 1, seed: 1 });
  const sandalFx = (v, R) => {
    const sq = FW.sandalAt(v, t - 3.15), kcm = sq.k / 25.5;
    const hand = J.joroHand(t - T_HAND, { at: [sq.x, sq.y], k: sq.k, waterY: sq.y, owner: "joro", rise: 5, close: 10, down: 10 });
    const wlq = FW.waterLine(v, sq.x - 200, sq.x + 200, t, sq.y);
    const sink = clamp((t - T_HAND - 0.5) / 0.45);   // the hand drags it down (down phase 0.5-0.83 s after T_HAND): the sandal's own sink 0..1
    const sandal = JP.prop("sandal", sq.x, sq.y, kcm, { state: "float", water: sq.y, sink }, t);
    if (t >= T_HAND + 0.1) R.push({ x: sq.x, y: sq.y, t0: T_HAND + 0.1, k: 0.8 * sq.k, n: 3, life: 2.2 });
    if (t >= 23.00) R.push({ x: sq.x, y: sq.y, t0: 23.00, k: sq.k, n: 3, life: 2.2 });
    return wlq.wrap(sandal + (t >= T_HAND ? hand.svg : ""));
  };
  const R = [];
  if (close) {
    const sq0 = FW.sandalAt(V12, CL[0] - 3.15), sc = 450 / sq0.k;   // sandal point of the view follows the sandal (camera locked on it)
    const v = reframe(V12, sc, FW.sandalPlan(t - 3.15), [540, 1450]);
    const S = mkS(v);
    let svg = S.back + S.veil + S.mid;
    svg += sandalFx(v, R);
    svg += FW.rings(R, t) + S.front + S.light;
    faces(x);
    return svg + finish(t);
  }
  const v0 = V12, sc = 1 + 0.03 * clamp(u / 2.4);
  const v = reframe(v0, sc, P10, [pt(v0, P10).x, pt(v0, P10).y]);
  const S = mkS(v);
  const D = womanFar(v, t, "pause", -40);
  const s = embrace(Ad, Ag, u + 2.0, { phase: "walk", travel: 6 });
  // Sol 11: two+ planted steps, the pair drifts down the path toward the left frame edge (x -3.5 k per hh walked, 0.12 k down: the lib walk is in place, the drawing moves)
  const trav = s.travel ?? 0, q0 = pt(v, P10), k = 25.5 * q0.s, q = { x: q0.x - trav * k * 3.5, y: q0.y + trav * k * 0.12 };
  const man = () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k });
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += man() + bodyLight(man, s.F.pose, { x: q.x, y: q.y, k, on: "floor" }, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += sandalFx(v, R);
  svg += FW.rings(R, t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

export const shots = [{ shot: 9, draw: draw9 }, { shot: 10, draw: draw10 }, { shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }];
