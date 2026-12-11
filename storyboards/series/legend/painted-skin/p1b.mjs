// Painted Skin, board slice p1b = shots 4-6 (SHOT-SPEC-P1.md lines 154-213, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// SHOT 4 (s1-from-inside, camera looks SOUTH through the hole): SD slots: Wang's eye -> slots.back (behind the paper, seen only through the hole), the girl's head -> slots.mid (nearer than everything).
// SHOT 5 (s1-face-big, camera = Wang's eye at the hole, looks NORTH into the room): the girl -> slots.back (behind her table); she is the whole frame (k 900).
// SHOT 6 (s1-courtyard-wide): Wang -> slots.yard (in front of the wall); her silhouette -> slots.wall (on the window paper, after the wall layer: SD has no window-content slot).
// FACES (SPEC P1 "Faces"): girl states `sweet` / `held` are NOT in the stock yet: sweet = { state: "calm" }, held = { state: "calm", blink: 0 } (no blink all shot).
// DEPTH-LESS head target: the girl's `at` is solved once from her REST pose (yaw 35) head (probe draw, logs cut off); the turn then swings the head about the body origin (measured, see CHECKS).
// SHOT 6 run: A.run(14) at tc = 2 x u (Departure 2); the plan point is a WORLD x (cm) solved so Wang's x at 11.80 = gate px x - 20; every frame he is projected through that frame's camera (pan-drift),
//   so planted feet keep their world x (the clip's own x moves the body; no glide added).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as SD from "../../../../tools/svg2d/lib/legend-pskin-study.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const wang = preset("scholar-blue", { owner: "wang" });
const girl = preset("girl-loops", { owner: "girl" });
const Ag = actor(girl, { dir: 1 }), Aw = actor(wang, { dir: 1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));

// a probe draw with every checker log swapped out; returns the last head entry's head [x, y] (px)
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
function headProbe(person, pose, at) {
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); const L = globalThis.__HEADLOG; return L[L.length - 1].head.slice(); }
  finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// the face box of a drawn person from a quiet probe (the board render sets no __HEADLOG, so faceBoxes() is empty there); null for back views
function faceBox(person, pose, at) {
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); return faceBoxes().at(-1) ?? null; } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// `at` that puts the head centre of `pose` on `to` (feet off frame): origin y from the head height, then one probe correction
function atForHead(person, pose, yaw, k, to) {
  let at = { x: to[0], y: to[1] + person.fig.P.head * k, k, yaw, on: "floor" };
  const h = headProbe(person, pose, at);
  return { ...at, x: at.x + (to[0] - h[0]), y: at.y + (to[1] - h[1]) };
}

// ------------------------------------------------------------------------------------------------ shot 4
const TURN0 = 6.45, TURNDUR = 1.5, TURNLEAD = 0.1;   // spec fallback (ARM_POP at k 370 with dur 1.1 from 6.48): dur 1.5 starting 6.45
let CLIP4 = null, AT4 = null;
function girl4(t) {
  CLIP4 ??= turnTo(Ag, Ag.rest(0), -150, { via: "front", dur: TURNDUR, lead: TURNLEAD });
  const s = play(t - TURN0, CLIP4), tu = ease((t - TURN0) / (TURNDUR + TURNLEAD));
  // expr: sweet until 7.68, then held (no blink); look: screen right until 6.48, then follows the turn to the hole
  const held = t >= TURN0 + TURNDUR + TURNLEAD - 0.02;
  s.pose = { ...s.pose, expr: { state: "calm", look: lerp(0.5, -0.5, tu), ...(held ? { blink: 0 } : {}) }, ...(held ? { blink: 0 } : {}) };
  return s;
}
function draw4(t, x) {
  const th = mood(4), u = t - x.t0, L = light(x), dur = x.t1 - x.t0;
  const v = PW.view("s1-from-inside", { F: lerp(1500, 1560, ease(u / dur)), cy: 1210 }), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const h = SD.hole(v);
  const k = 370, hc = [h.c[0] + 350, h.c[1] - 310];   // DEPARTURE: spec hole.x + 290; the reworked hole is 289 px half-wide, at +290 the head (130 px radius) is 0-10 px from its outline, at +350 it is >= 45 (measured)
  AT4 ??= atForHead(girl, Ag.rest(0).pose, 35, k, hc);
  // ---- Wang's eye in the hole (slots.back): front view yaw 0, head centre = hole centre + [0, -0.06 k], k = 25.5 s at [-2, 8, 135]
  const wq = cam.project([-2, 8, 135]), wk = HH * wq.s;
  const wpose = { ...play(1.0 + u, Aw.stand(4)).pose, expr: { state: "calm", look: 0.3, blink: t >= 7.00 && t < 7.13 ? Math.sin(((t - 7.00) / 0.13) * Math.PI) : 0 } };
  let wangSvg = "";
  if (cam.depth([-2, 8, 135]) > 60) {
    const wat = atForHead(wang, wpose, 0, wk, [h.c[0], h.c[1] - 0.06 * wk]);
    wangSvg = drawLayered(wang, wpose, wat);
  }
  // ---- the girl (slots.mid): turn clip from 6.48, `at` fixed from her rest head
  const gs = girl4(t);
  let at = { ...AT4, yaw: gs.yaw, x: AT4.x + gs.x * k };
  { const hp = headProbe(girl, gs.pose, at); at = { ...at, x: at.x + hc[0] - hp[0], y: at.y + hc[1] - hp[1] }; }   // head target every frame (the turn swings the head about the body origin: it would sweep over the hole)
  const gSvg = drawLayered(girl, gs.pose, at);
  const gLit = bodyLight(girl, gs.pose, at, { from: [1080, 1500], col: PK.E.candle, a: 0.3 });
  const fb = faceBox(girl, gs.pose, at), boxes = fb ? [fb] : [];
  if (fb && t < 8.05) x.face(fb.x, fb.y, 0.45 * k);
  const S = SD.layers(v, t, { candle: lv, t, faces: boxes });
  const set = S.back + wangSvg + S.mid + S.wall + S.yard + gSvg + gLit + S.front + S.light;   // the girl is nearer than the wall (slots.mid would put the wall over her)
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 5
const T_SPLIT = 8.78;
function draw5(t, x) {
  const th = mood(5), u = t - x.t0, L = light(x), dur = x.t1 - x.t0;
  const v = PW.view("s1-face-big", { F: lerp(6450, 6700, ease(u / dur)), cy: 1500 }), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const k = 900, s0 = play(u + 1.0, Ag.stand(4)), split = ease((t - T_SPLIT) / 0.47);
  const pose = { ...s0.pose, expr: { state: "calm", look: 0, blink: 0 }, blink: 0, split };
  const at = atForHead(girl, pose, 0, k, [540, 1300]);
  const gSvg = drawLayered(girl, pose, at);
  const gLit = bodyLight(girl, pose, at, { from: [200, 1920], col: PK.E.candle, a: 0.3 });
  x.face(540, 1300, 0.5 * k);
  const fb5 = faceBox(girl, pose, at), S = SD.layers(v, t, { candle: lv, t, faces: fb5 ? [fb5] : [] });
  const set = S.back + gSvg + gLit + S.mid + S.wall + S.yard + S.front + S.light;
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 6
const RUN_AT = 11.80, GATE_DX = 20;
let CLIP6 = null, WX0 = null;
const run6 = (t, x) => { CLIP6 ??= Aw.run(14); return play(2.0 * (t - x.t0), CLIP6); };
function wx0(x) {   // world x (cm) of the run's plan point so that his head x at 11.80 is 20 px left of the gate centre (the run travels INSIDE the pose: pose.root, state.x stays 0)
  if (WX0 == null) {
    const v = PW.view("s1-courtyard-wide", { C: [310 + 40 * ease((RUN_AT - x.t0) / 2.2), 760, 85] }), cam = PW.camera(v), G = PW.ANCHORS.s1GateC;
    const gq = cam.project(G), pr = cam.project([G[0], 75, 0]), s = run6(RUN_AT, x);
    const off = headProbe(wang, s.pose, { x: 0, y: 0, k: 100, yaw: s.yaw, on: "floor" })[0] / 100 * HH * pr.s;   // px the head sits right of the plan point at 11.80
    WX0 = G[0] + (gq.x - GATE_DX - off - pr.x) / pr.s;
  }
  return WX0;
}
function draw6(t, x) {
  const th = mood(6), u = t - x.t0, L = light(x);
  const v = PW.view("s1-courtyard-wide", { C: [310 + 40 * ease(u / 2.2), 760, 85] }), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const win = clamp(L.level("studyWin", t));
  // ---- Wang: run clip at 2x cadence, out leg only, yaw as the clip plays (profile, running east)
  const s = run6(t, x), P0 = [wx0(x), 75, 0], q = cam.project(P0), k = HH * q.s;
  const hy = 0;   // pose.head.yaw offset: one look back toward the window 10.70-10.95, hold to 11.20, back by 11.45
  const lk = ease((t - 10.70) / 0.25) * (1 - ease((t - 11.20) / 0.25));
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + hy - 70 * lk }, expr: { state: "fear", blink: 0 } };
  const at = { x: q.x, y: q.y, k, yaw: s.yaw, on: "floor" };
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  const wSvg = drawLayered(wang, pose, at);
  const mq = q;
  const pool = floorPool({ x: mq.x, y: q.y, rx: 1.4 * k, col: PK.E.moon, a: 0.2 });
  const wLit = bodyLight(wang, pose, at, { from: [900, 0], col: PK.E.moon, a: 0.2, mode: "multiply" });
  // ---- her silhouette in the window: stock girl pose A3.stand (yaw -90, profile) as one flat shape, head at s1WindowC + [0, -10]
  const wc = cam.project(PW.ANCHORS.s1WindowC), gk = HH * 1.3 * 1.0 * wq(cam);
  const gpose = play(1.0 + u, Ag.stand(4)).pose;
  const gat0 = { x: 0, y: 0, k: gk, yaw: -90, on: "floor" };
  const gh = headProbe(girl, gpose, gat0);
  const gat = { ...gat0, x: wc.x - gh[0], y: wc.y - 10 - gh[1] };
  const sil = win > 0.01 ? PS.girlShadow(girl, gpose, gat, { col: PK.E.shadowPaper, silent: true }) : "";
  const fb6 = faceBox(wang, pose, at), S = SD.layers(v, t, { candle: lv, t, wide: true, faces: fb6 ? [fb6] : [] });
  const set = S.back + S.mid + S.wall + sil + S.yard + pool + wSvg + wLit + S.front + S.light;
  return finish(set, t);
}
// px per hh at the window for a 1.3-scale figure: 25.5 x 1.3 x s (s = px per cm at the window plane)
function wq(cam) { return cam.project(PW.ANCHORS.s1WindowC).s; }

export const shots = [{ shot: 4, draw: draw4 }, { shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }];
