// Painted Skin, board slice p1a = shots 1-3 (SHOT-SPEC-P1.md lines 77-153, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (study, outside views): set back -> [slots.back: floor pool, demon, bodyLight] -> set mid (table) -> [slots.mid: the skin on the table] -> wall (hole mask) -> [slots.wall: Wang, back view]
//   -> yard -> front -> light (air with faceBoxes()) -> PK.grade -> PK.vignette -> PK.grain. Inside views: back = room (people stand behind the table), mid = table (+ skin), light.
// SHOT 1: near hand of the demon (PS.last.hands at f0, 3/4 right, yaw 35) = R (the camera-side hand of a figure facing screen right); far hand L rests on the table edge. Wang's near hand (to the hole) = R in back view.
//   Both reaches start at t0 = -0.25 / -0.02 (spec t0 0 gives hand weight 0 on frame 0: the hand would hang until 0.25 s; frame 0 must already paint).
// SHOT 2 / 3 as in the spec (shake window, caption rule: face centre >= 640 in 2; skinWipe frames = (t - 4.05) x 30 in 3).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as SD from "../../../../tools/svg2d/lib/legend-pskin-study.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { skinCloth, skinLast } from "../../../../tools/svg2d/lib/folklore/stock/skin.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface, heldProp, logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const wang = preset("scholar-blue", { owner: "wang" });
const girl = preset("girl-loops", { owner: "girl" });
const her = PS.demon();
const A = actor(her, { dir: 1 }), A2 = actor(wang, { dir: -1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
let BEATS = null;
const beats = (x) => (BEATS ??= PW.shotBeats(x.T, {}));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));

// ------------------------------------------------------------------------------------------------ shot 1
const WANG_FEET = [-82, 60, 0];   // Departure 3 + the reach: at -40 / -60 the hole-edge target is at his shoulder (picture-plane reachTo folds the arm, elbow flips at 0.9 s); -82 keeps an open bent arm all shot
const WANG_X = { v: null };
const DXS = +(process.env.P1A_DXS ?? 1), DX = +(process.env.P1A_DX ?? -0.45);   // the demon kneels 0.45 hh left of the spec spot (skin fixed): with the hand under the shoulder the reachTo elbow side flipped at 0.4-0.5 s (ARM_POP 218 px); here the hand is 0.5 hh forward of the shoulder line all shot, the elbow stays down-back, and the mouth is within reach
const TILT = -15, BRUSH_LEN = 0.60;   // brush bristles down (rest pose rot 0), top leaning 15 deg toward the demon; the creature's hand angle is a screen angle (hanging = 90), the stock one hanging = 180, so ang + ROT0 was 90 deg off the forearm: the brush no longer follows the hand angle
const GRIP_FIX = 0.5 / 0.7;   // the creature draws its hand grip at 0.70 of the hand, the stock hand log (and reachTo's target) at 0.50: hang the brush from the logged point (GRIP_GAP 16 px -> 0)
// the paper point Wang's hand rests on: 40 px left of the hole outline at the hole's centre height at frame 0, as a plan point on the wall (y 3), fixed in the world
function paperPoint(x) {
  if (WANG_X.v == null) {
    const v0 = PW.viewAt(x.T[1], beats(x)), h = SD.hole(v0), cam = PW.camera(v0), cy = h.c[1], out = h.outline;
    let xl = Infinity;
    for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; if ((a[1] - cy) * (b[1] - cy) <= 0 && a[1] !== b[1]) { const xx = a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); if (xx < xl) xl = xx; } }
    const px = xl - 40, depth = v0.C[1] - 3;           // yaw -90: screen x ~ world x
    WANG_X.v = [v0.C[0] + (px - v0.cx) * depth / v0.F, 3, 107];
  }
  return WANG_X.v;
}
function draw1(t, x) {
  const th = mood(1), u = t - x.t0, L = light(x), v = PW.viewAt(t, beats(x)), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  // ---- the skin on the table (first: it gives the brush tip)
  // DEPARTURE: at the table-edge point x 20 the doll's mouth lands 3.5 hh to the right, outside the hole (mouth x 1252 at f0, hole edge 1038). The bend point is moved
  // left so the mouth sits 1.0 demon-hh right of her feet (under her face): at.x = feet.x + 1.0 k - 3.51 sk; y stays on the table's near edge.
  const sq = cam.project([20, -80, 38]), fq = cam.project([20, -150, 15]), k = HH * fq.s, sk = HH * sq.s;
  const skinSvg = skinCloth(girl, "flat", u, { at: { x: fq.x + 1.0 * k - 3.51 * sk, y: sq.y, k: sk }, dir: 1 }), tip = skinLast().tip;
  // ---- the demon: held kneel, brush in her near hand (R), far hand (L) on the table edge
  const hs = play(2.1 + u, A.kneel(60)), base = { pose: { ...hs.pose, head: { ...(hs.pose.head ?? {}), nod: 12 } }, Y: hs.yaw, x: hs.x };
  const at0 = { x: cam.project([20 + DX * HH * DXS, -150, 15]).x, y: fq.y, k };
  const brushGrip = () => [(tip[0] - at0.x) / k - BRUSH_LEN * Math.sin(-TILT * Math.PI / 180), (at0.y - tip[1]) / k + BRUSH_LEN * Math.cos(TILT * Math.PI / 180), 0.3];
  const edge = cam.project([20, -112, 40]), LX = +(process.env.P1A_LX ?? 1.1);   // far hand: on the table top behind the skin, LX hh right of her feet (an X of the two forearms over her chest read as crossed arms)
  let st1 = reachTo(A, base, "R", brushGrip, { t: u, t0: -0.25, ramp: 0.25, step: false });
  st1 = reachTo(A, st1, "L", () => [LX, (at0.y - edge.y) / k], { t: u, t0: -0.25, ramp: 0.25, pose: "open", step: false });
  const at = { x: at0.x + st1.x * k, y: fq.y, k, yaw: st1.Y, on: "floor" };
  const dst = { hunch: 0.8, face: "calm", blink: PS.blinkAt(t), t, lag: [0, 0] };
  // the brush hangs from the hand's own grip (heldProp logs it: contactcheck heldBy demon.R); `log` only on the real draw
  const brushOf = (log) => ({ R: (h) => { const ang = (h.ang * 180) / Math.PI, gp = [h.wrist[0] + (h.grip[0] - h.wrist[0]) * GRIP_FIX, h.wrist[1] + (h.grip[1] - h.wrist[1]) * GRIP_FIX], r = log ? heldProp({ id: "brush", hand: { grip: gp, ang }, by: "demon.R", grip: [0, 0], k: h.k / HH, turn: false, rot0: TILT }) : { x: gp[0], y: gp[1], rot: TILT };
    return PP.brush({ x: r.x, y: r.y, k: h.k / HH, rot: r.rot }); } });
  logSurface({ id: "floor", a: [0, fq.y], b: [1080, fq.y] });
  const herDraw = (log = false) => PS.draw(her, st1.pose, at, dst, { held: brushOf(log) });
  const herSvg = herDraw(true), head = PS.last.head;
  // the table (set mid) and the skin cover her hands that reach over them: her two arms + the brush are drawn again after the skin (PS.draw o.only "arms")
  const armsSvg = PS.draw(her, st1.pose, at, dst, { held: brushOf(false), only: "arms", silent: true });
  x.face(head[0], head[1], 0.45 * k);
  const candle = SD.anchorAt(v, "candle");
  const herLight = bodyLight(() => herDraw(false), null, at, { from: [candle.x, candle.y], col: PK.E.candle, a: 0.35 });
  const pool = floorPool({ x: fq.x, y: fq.y, rx: 1.4 * k, col: PK.E.candlePool, k: lv });
  // ---- Wang: back view, still stand, near hand flat on the paper (palm on the wall plane)
  let wangSvg = "";
  const wq = cam.project(WANG_FEET), wk = HH * wq.s;
  if (cam.depth(WANG_FEET) > 60) {
    const ws = play(1.0 + u, A2.stand(4)), wb = { pose: ws.pose, Y: 180, x: 0 }, pp = cam.project(paperPoint(x));
    const w1 = reachTo(A2, wb, "R", () => [(pp.x - wq.x) / wk, (wq.y - pp.y) / wk], { t: u, t0: -0.02, ramp: 0.01, pose: "open", step: false });
    const wAt = { x: wq.x + w1.x * wk, y: wq.y, k: wk, yaw: 180, on: "floor" };
    wangSvg = drawLayered(wang, w1.pose, wAt) + bodyLight(wang, w1.pose, wAt, { from: [540, 1920], col: PK.E.moon, a: 0.2, mode: "multiply" });
  }
  const S = SD.layers(v, t, { candle: lv, t, faces: faceBoxes() });
  const set = S.back + pool + herSvg + herLight + S.mid + skinSvg + armsSvg + S.wall + wangSvg + S.yard + S.front + S.light;
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 2
const HOLD_OFF = +(process.env.P1A_OFF ?? 1.4), LOW_START = 1.2, RISE = 0.55, BRUSH_FALL = 0.30;
const CY2 = 1245;   // spec cy 1040 puts her face at y ~476 in the caption band (reworked s1-inside-med, k 146): cy raised until her face stays >= 660 (the idle bob spans 35 px)
function draw2(t, x) {
  const th = mood(2), u = t - x.t0, L = light(x), dur = x.t1 - x.t0;
  const v = PW.view("s1-inside-med", { F: lerp(1000, 1050, ease(u / dur)), cy: CY2 }), cam = PW.camera(v);
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const fq = cam.project([20, -170, 15]), k = HH * fq.s;
  const g = ease((t - 3.30) / 0.30);                                            // from 3.30 back to the lens
  const s = PS.stand(her, u, { yaw: -35, hunch: 0.35 });
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), yaw: lerp(-20, 0, g) } };
  const st = { ...s.st, face: PS.faceMix("calm", "grin", ease((t - 2.45) / 0.25)), look: lerp(-0.4, 0, g) };
  // the skin: PS.skinHold = 0.9 hh to screen-left of her centre line, grips 5.6 hh up (floor point + 0.3 hh toward the camera). Cut from shot 1 (hands on the table, 2 hh under the
  // shoulders): the skin starts LOW_START hh lower and rises to the hold over the first 0.30 s (her hands ride the grips), and the brush she had in her R hand falls to the floor
  // in that time; into shot 3 (hands at the face) the grips rise RISE hh over 3.70-4.05 (she lifts the skin toward her head).
  const shake = t < 2.55 ? 0 : t < 3.22 ? 1 : t < 3.45 ? lerp(1, 0.15, ease((t - 3.22) / 0.23)) : 0.15;
  const H = PS.skinHold({ x: fq.x, y: fq.y + 0.3 * k, k }, { off: HOLD_OFF }), up = ease(u / 0.30), rise = RISE * ease((t - 3.70) / 0.35);
  const sAt = { ...H.at, y: H.at.y + LOW_START * (1 - up) * k };
  // the brush from shot 1 leaves her R hand on the cut: it falls from the R grip as it was at u 0 (probe pass first, the real skin pass above stays the last one) and lies on the floor
  const g0 = (() => { const keep = skinCloth(girl, "held", 0, { at: { ...H.at, y: H.at.y + LOW_START * k }, gripH: H.gripH, flop: H.flop, shake: 0, hz: 3 }); void keep; return skinLast().R; })();
  const skinSvg = skinCloth(girl, "held", u, { at: sAt, gripH: H.gripH + rise, flop: H.flop, shake, hz: 3 }), G = skinLast();
  const fall = clamp((u - 0.034) / BRUSH_FALL), bx = g0[0] + 0.12 * k * ease(fall), by = lerp(g0[1], fq.y + 0.25 * k, fall * fall), brot = lerp(TILT, 100, ease(fall));
  logSurface({ id: "mat", a: [0, fq.y + 0.25 * k], b: [1080, fq.y + 0.25 * k] });
  if (u < 0.034) logProp({ id: "brush", at: [bx, by], grip: [bx, by], heldBy: "demon.R" });          // frame 0 of the shot: still in the hand, as at the end of shot 1
  else if (fall < 1) logProp({ id: "brush", at: [bx, by], free: "falling out of her hand" });
  else logProp({ id: "brush", at: [bx, by], base: [bx, by], on: "mat" });
  const brushSvg = PP.brush({ x: bx, y: by, k: k / HH, rot: brot });
  const lane = (p) => [(p[0] - fq.x) / k, (fq.y - p[1]) / k];
  const base = { pose, Y: s.yaw, x: 0 };
  let st1 = reachTo(A, base, "L", () => lane(G.L), { t: u, t0: -0.02, ramp: 0.01, step: false });
  st1 = reachTo(A, st1, "R", () => lane(G.R), { t: u, t0: -0.02, ramp: 0.01, step: false });
  const at = { x: fq.x + st1.x * k, y: fq.y, k, yaw: st1.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, fq.y], b: [1080, fq.y] });
  const herDraw = () => PS.draw(her, st1.pose, at, st, {});
  const herSvg = herDraw(), head = PS.last.head;
  x.face(head[0], head[1], 0.45 * k);
  const herLight = bodyLight(herDraw, null, at, { from: [900, 1900], col: PK.E.candle, a: 0.35 });
  const pool = floorPool({ x: fq.x, y: fq.y, rx: 1.4 * k, col: PK.E.candlePool, k: lv });
  const S = SD.layers(v, t, { candle: lv, t, faces: faceBoxes() });
  const set = S.back + pool + herSvg + herLight + brushSvg + skinSvg + S.mid + S.wall + S.yard + S.front + S.light;
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 3
function draw3(t, x) {
  const th = mood(3), u = t - x.t0, L = light(x), dur = x.t1 - x.t0;
  const v = PW.view("s1-close", { F: lerp(4700, 4850, ease(u / dur)), cy: 1660 });
  const lv = PW.lampLevel(L.level("candle1", t), t);
  const k = 900, at = { x: 540, y: 1120 + girl.fig.P.head * k, k, yaw: 0 };
  const wipe = () => PS.skinWipe(her, girl, u, at, { f: Math.round(u * 30), hands: "green" });
  const wipeSvg = wipe();
  x.face(540, 1120, 0.5 * k);
  const lit = bodyLight(wipe, null, { x: 540, y: at.y, k: 900 }, { from: [800, 1920], col: PK.E.candle, a: 0.3 });
  const S = SD.layers(v, t, { candle: lv, t, faces: faceBoxes() });
  const set = S.back + wipeSvg + lit + S.mid + S.wall + S.yard + S.front + S.light;
  return finish(set, t);
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }, { shot: 3, draw: draw3 }];
