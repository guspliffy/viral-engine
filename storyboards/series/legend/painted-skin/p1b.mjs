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
// S3 (7.62-7.70): the stock draw flips the head + collar from the 3/4 look to the BACK look at |yaw| > 120 (child.mjs, no 3/4-back look), which read as a profile -> back jump;
// the turn now ends at -118 (back 3/4, cheek line toward the hole, as the spec says) so every frame is drawn in the 3/4 look and the yaw steps stay <= 5 deg/frame
const TURN_END = -118;
let CLIP4 = null, AT4 = null;
const W4K = 1150, W4DX = -320, W4DY = 50;   // Wang's face scale (px per hh) and head-centre offset from the hole centre (tuned from stills)
function girl4(t) {
  CLIP4 ??= turnTo(Ag, Ag.rest(0), TURN_END, { via: "front", dur: TURNDUR, lead: TURNLEAD });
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
  // ---- Wang's eye in the hole (slots.back; FIX-PASS D4): his face close behind the paper, face ~1.6 x the hole width (k WK), front view; the face is shifted so ONE eye sits on the hole centre
  // (the other eye + the rest of the face stay behind the paper, hidden by the wall layer); one stock blink 7.00-7.13
  const WK = W4K, wpose = { ...play(1.0 + u, Aw.stand(4)).pose, expr: { state: "calm", look: 0.3, blink: t >= 7.00 && t < 7.13 ? Math.sin(((t - 7.00) / 0.13) * Math.PI) : 0 } };
  const wat = atForHead(wang, wpose, 0, WK, [h.c[0] + W4DX, h.c[1] + W4DY]);
  const wangSvg = drawLayered(wang, wpose, wat);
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
// FIX-PASS D5 + S21: the lib splitCorner draws a ~30 px wedge that reads as a green speck at phone size, so the tear is drawn here (pose.split stays 0): from her LEFT mouth corner (screen right),
// 25 deg up and out, 235 px long, 126 px open at 55 % of its length, #1c0f1c inside, 3 saw teeth (44 px, cream) hanging from the upper edge, a 6 px demon-green edge, the lip colour running on along the lower edge.
// sp 0..1 = ease over 0.47 s from 8.78 (f10-24): the slit runs out first (length 0 -> 1 over sp 0..0.45), then it opens; no tear is drawn below sp 0.04 (no lone speck).
const TEAR = { dx: 0.083, dy: 0.317, L: 0.26, H: 0.14, TH: 0.058, TW: 0.044, A: 25 * Math.PI / 180 };   // in k units from the head centre (k 900: 75/285 px offset, 190 x 100 px, teeth 52 px)
function tearSvg(corner, k, sp) {
  if (sp < 0.04) return "";
  const lenU = Math.min(1, sp / 0.45), open = ease((sp - 0.15) / 0.85), L = TEAR.L * k * lenU, Hh = (TEAR.H * k * open) / 2, a = TEAR.A;
  const u = [Math.cos(a), -Math.sin(a)], nv = [Math.sin(a), Math.cos(a)];   // along the tear (up and out), and its normal (down and out)
  const pt = (t, side) => { const h = Hh * Math.pow(t <= 0.55 ? t / 0.55 : (1 - t) / 0.45, 0.85) * side; return [corner[0] + u[0] * L * t + nv[0] * h, corner[1] + u[1] * L * t + nv[1] * h]; };
  const up = [], dn = [];
  for (let i = 0; i <= 12; i++) { up.push(pt(i / 12, -1)); dn.push(pt(i / 12, 1)); }
  const f = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`, d = "M" + up.concat(dn.slice(0, -1).reverse()).map(f).join(" L") + " Z";
  const cid = PK.uid("tear");
  let o = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="#1c0f1c"/><g clip-path="url(#${cid})">`;
  for (const t of [0.3, 0.52, 0.74]) {   // 3 saw teeth from the upper edge, tips pointing in
    const b = pt(t, -1), tw = TEAR.TW * k * 0.5, th = TEAR.TH * k * Math.min(1, open * 1.4);
    if (th < 4) continue;
    const tri = [[b[0] - tw - 2, b[1] - 6], [b[0] + tw - 2, b[1] - 6], [b[0] + nv[0] * th * 0.3 - 3, b[1] + th]];
    o += `<path d="M${tri.map(f).join(" L")} Z" fill="#efe6d0" stroke="#1c0f1c" stroke-width="${(0.0035 * k).toFixed(1)}" stroke-linejoin="round"/>`;
  }
  o += `</g><path d="${d}" fill="none" stroke="#5f9a52" stroke-width="${Math.max(3, 0.007 * k).toFixed(1)}" stroke-linejoin="round"/>`;
  o += `<path d="M${dn.slice(0, 6).map((q) => f([q[0] + nv[0] * 8, q[1] + nv[1] * 8])).join(" L")}" fill="none" stroke="#a8505e" stroke-width="${(0.02 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;   // the lip runs on along the lower edge
  return o;
}
function draw5(t, x) {
  const th = mood(5), u = t - x.t0, L = light(x), dur = x.t1 - x.t0;
  const v = PW.view("s1-face-big", { F: lerp(6450, 6700, ease(u / dur)), cy: 1500 }), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const k = 900, s0 = play(u + 1.0, Ag.stand(4)), split = ease((t - T_SPLIT) / 0.47);
  const pose = { ...s0.pose, expr: { state: "calm", look: 0, blink: 0 }, blink: 0, split: 0 };
  const at = atForHead(girl, pose, 0, k, [540, 1300]);
  const gSvg = drawLayered(girl, pose, at);
  const hp = headProbe(girl, pose, at);
  const tear = tearSvg([hp[0] + TEAR.dx * k, hp[1] + TEAR.dy * k], k, split);
  const gLit = bodyLight(girl, pose, at, { from: [200, 1920], col: PK.E.candle, a: 0.3 });
  x.face(540, 1300, 0.5 * k);
  const fb5 = faceBox(girl, pose, at), S = SD.layers(v, t, { candle: lv, t, faces: fb5 ? [fb5] : [] });
  const set = S.back + gSvg + tear + gLit + S.mid + S.wall + S.yard + S.front + S.light;
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 6
const RUN_AT = 11.80, GATE_DX = 20;
// FIX-PASS D6: the camera comes in (F 1000 -> 1300: Wang ~340 px tall instead of ~260) and the pan-drift grows 40 -> 205 cm (C.x 225 -> 430 over the 2.2 s shot, ease twice: the camera lingers on the window first, then catches up with him) so the window + her silhouette are
// frame left at the start (x ~155) and the moon gate frame right at the end (x ~865); Wang starts right of the window and ends at the gate; the plan point is re-solved for this camera.
const RUN_T0 = 0.45;   // clip s: the run starts past its 0.4 s ease-in (a standing start slid the planted foot 9 px per 1/12 s at this scale, FOOT_SLIDE 9.77-10.17)
const F6 = 1300, C6a = 225, C6b = 430, DUR6 = 2.2;
const view6 = (u) => PW.view("s1-courtyard-wide", { F: F6, C: [C6a + (C6b - C6a) * ease(ease(u / DUR6)), 760, 85] });
let CLIP6 = null, WX0 = null;
const run6 = (t, x) => { CLIP6 ??= Aw.run(14); return play(RUN_T0 + 2.0 * (t - x.t0), CLIP6); };
function wx0(x) {   // world x (cm) of the run's plan point so that his head x at 11.80 is 20 px left of the gate centre (the run travels INSIDE the pose: pose.root, state.x stays 0)
  if (WX0 == null) {
    const v = view6(RUN_AT - x.t0), cam = PW.camera(v), G = PW.ANCHORS.s1GateC;
    const gq = cam.project(G), pr = cam.project([G[0], 75, 0]), s = run6(RUN_AT, x);
    const off = headProbe(wang, s.pose, { x: 0, y: 0, k: 100, yaw: s.yaw, on: "floor" })[0] / 100 * HH * pr.s;   // px the head sits right of the plan point at 11.80
    WX0 = G[0] + (gq.x - GATE_DX - off - pr.x) / pr.s;
  }
  return WX0;
}
function draw6(t, x) {
  const th = mood(6), u = t - x.t0, L = light(x);
  const v = view6(u), cam = PW.camera(v);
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
