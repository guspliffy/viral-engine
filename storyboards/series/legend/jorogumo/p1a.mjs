// Jorogumo, board slice p1a = shots 1-4 (SHOT-SPEC-P1.md lines 15-88, 11 Dec 2026; LIB-NOTES wins where it differs). Exports shots = [{ shot, draw(t, x) }].
// 1 I1: the sleeping girl, the thread, the 8-leg shadow (F-FRAME0 push) | 2 I2: loops + the sandal slips (F-ANKLE) | 3 the spell on her face (F-FACE) | 4 the father runs with the axe (F-EDGE pan).
// Every px comes from FW.anchor / KW.camera of the view; k = stock px per hh at the point. Frames are heavy: stills only.
import * as FW from "../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as J from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import * as JL from "../../../../tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { lieSide, drawLie } from "../../../../tools/svg2d/lib/folklore/stock/lie.mjs";
import { carry } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { shadowX } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const E = JLK.E;
// exact reframe of a named view (SLICES.md): scale F by sc, keep plan point P on screen px
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it); faces() reports and restores
let KEEP = null;
const begin = () => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); JLK.resetIds(); };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => JLK.grade() + JLK.vignette() + JLK.grain(Math.round(t * 30));

const girl = preset("girl-redskirt", { owner: "girl" });
const Ag = actor(girl, { dir: 1 });
const dad = preset("man-woodcutter", { owner: "dad" });
const Ad = actor(dad, { dir: 1 });
const AN = FW.ANCHORS, WATERDY = 0.8;
globalThis.P1A_LOG = !!process.env.P1A_LOG;
const pt = (v, P) => KW.camera(v).project(P);

// ---------------------------------------------------------------- the girl on the rock (one placement for shots 1-3)
// view v, board time t, slide(t) in hh, S0 = the slide at the shot's first frame (the ankle anchor px is the foot at S0), x.TIM pulses
function girlOn(v, t, x, slide, S0, o = {}) {
  const ank = FW.anchor(v, "ankle"), k = ank.k, s0 = ank.s;
  const FOOTDX = 0.55;                                                   // measured: the shelf's drawn edge sits 0.55 k right of the ankle anchor (FW anchor lands on rock); the foot goes into the water there
  const edge = ank.x - (0.22 + 0.4 * S0 - FOOTDX) * k;                   // the foot (ankle = edge + 0.22 k + 0.4 slide k) lands FOOTDX k right of the ankle anchor at S0
  const surfPlan = [AN.ankle[0] - (ank.x - edge) / s0 - 1.3 * k / s0, -292, 30];
  const surf = pt(v, surfPlan).y;
  const wl = surf + WATERDY * k;                                         // the water the foot is cut at (measured on the drawn shelf)
  if (globalThis.P1A_LOG) console.log("girlOn", { k, surf, wl, edge });
  const base = { k, y: surf, edge, water: wl, dir: 1, view: "side", footIn: 1, lids: "fakeSleep", pulse: x.TIM.lids.pulse, slide: { d: slide, t0: t - 2, dur: 2 } };
  let xx = edge - 1.3 * k;
  if (o.headAt) { const s0_ = lieSide(Ag, t, { ...base, x: 0 }); xx = o.headAt[0] - s0_.headAt[0]; }
  const s = lieSide(Ag, t, { ...base, x: xx });
  return { s, k, surf, edge, wl, s0 };
}
// the loops limb every frame from the figure's own leg points
const limbOf = (g) => TH.ankleOf(girl, g.s.pose, "low", g.s.at);

// foot rings every 0.6 s: sources at the foot's water point
function footRings(px, py, k, t, t0 = 0) {
  const L = []; for (let j = Math.max(0, Math.floor((t - t0 - 2.2) / 0.6)); j <= Math.floor((t - t0) / 0.6); j++) L.push({ x: px, y: py, t0: t0 + j * 0.6, k: 0.3 * k, n: 3, life: 2.2 });
  return L;
}

// ================================================================== SHOT 1 (0.00-2.55) I1
const V1_0 = FW.VIEWS["F-FRAME0"], ANK1 = FW.anchor(V1_0, "ankle");
const view1 = (u) => reframe(V1_0, lerp(1.0, 1.18, sm(u / 2.55)), AN.ankle, [ANK1.x, ANK1.y]);
function draw1(t, x) {
  begin();
  const u = t - x.t0, v = view1(u), th = 0.80;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const g = girlOn(v, t, x, 0.10 * u / 2.55, 0);
  // the woman behind the falls: a dim shape at the gap (face point -> her floor point), no features
  const gp = FW.anchor(v, "gap"), kw = gp.k, spin = J.joroSpin(t, "spin");
  const D = J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw: 0, t, face: "sweet", dim: 1, dimCol: "#5d71a0", hands: spin }, { silent: true });
  // her shadow on the cliff: the lit area fills 2.2 x her profile body
  const cs = FW.anchor(v, "cliffShadow"), kb = cs.h / (7.8 * 2.2);
  const cliffD = `M${(cs.x - cs.w / 2).toFixed(1)},${(cs.y - cs.h / 2).toFixed(1)} H${(cs.x + cs.w / 2).toFixed(1)} V${(cs.y + cs.h / 2 + 20).toFixed(1)} H${(cs.x - cs.w / 2).toFixed(1)} Z`;
  const Bd = JL.joroProfileBody(t, { x: cs.x, y: cs.y + cs.h / 2, k: kb, mode: "spin" });
  const gold = `<defs><radialGradient id="p1aCliffGold" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f0b060" stop-opacity="0.55"/><stop offset="1" stop-color="#f0b060" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="${cs.x.toFixed(1)}" cy="${cs.y.toFixed(1)}" rx="${(0.62 * cs.w).toFixed(1)}" ry="${(0.6 * cs.h).toFixed(1)}" fill="url(#p1aCliffGold)"/>`;   // D1: warm gold light under the shadow so it reads as a dark woman, not a tree
  const shadow = gold + JL.joroShadow(Bd, "cliff", { at: [cs.x, cs.y + cs.h / 2], t, open: 1, flex: true, within: cliffD, colour: "#120a18", opacity: 0.85 });
  const lim = limbOf(g), out = D.out;
  const head = TH.loopHead(out, lim, { turns: 5 });
  const wind = lerp(0.6, 1.0, clamp(u / 0.30));
  const taut = TH.thread([out, head], "taut", t, { k: 5, hh: g.k, pluckAt: [0.32], threat: 1 });
  const loops = TH.thread([out, head], "loops", t, { k: 5, hh: g.k, around: lim, turns: 5, wind, threat: 1 });
  // props: the pair of sandals on the rock
  const kc = pt(v, AN.rockEdge).s, A = pt(v, [AN.rockEdge[0] - 10, AN.rockEdge[1], 30]), B = pt(v, [AN.rockEdge[0] - 26, AN.rockEdge[1] + 22, 30]);
  const sA = JP.prop("sandal", A.x, A.y, kc, { state: "step", dir: 1 }, t), sB = JP.prop("sandal", B.x, B.y, B.s, { state: "step", dir: 1 }, t);
  const body = () => drawLie(girl, g.s);
  const rings = FW.rings(footRings(lim.ankle[0], g.wl, g.k, t), t);
  let svg = S.back + shadow + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  svg += taut + loops.back + body() + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + loops.front;
  svg += sB + sA + rings + S.front + S.light;
  faces(x);
  svg += air({ x: 140, y: 380, r: 320, col: E.sun, a: 0.08, faces: faceBoxes() });
  return svg + finish(t);
}

// ================================================================== SHOT 2 (2.55-4.95) I2
const V2_0 = FW.VIEWS["F-ANKLE"], ANK2 = FW.anchor(V2_0, "ankle");
const SLIDE2 = (u) => 0.10 + 0.75 * sm((u - 0.10) / 0.45) + 0.05 * sm(u / 2.40);
const view2 = (u) => reframe(V2_0, lerp(1.0, 1.08, sm(u / 2.40)), AN.ankle, [ANK2.x, ANK2.y]);
function draw2(t, x) {
  begin();
  const u = t - x.t0, v = view2(u), th = 0.85;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const g = girlOn(v, t, x, SLIDE2(u), 0.10);   // Sol 1: the wrapped ankle is dragged 0.3 hh toward the pool (body slide 0.75 = ankle 0.4 x) BEFORE the sandal drifts (u .60)
  const lim = limbOf(g), gp = FW.anchor(v, "gap");
  const dx = gp.x - ANK2.x, dy = gp.y - ANK2.y, dl = Math.hypot(dx, dy) || 1, far = [lim.ankle[0] + dx / dl * 1500, lim.ankle[1] + dy / dl * 1500];
  const head = TH.loopHead(far, lim, { turns: 5 });
  const taut = TH.thread([far, head], "taut", t, { k: 5, hh: g.k, pluckAt: [2.75, 3.55], threat: 1 });
  const loops = TH.thread([far, head], "loops", t, { k: 5, hh: g.k, around: lim, turns: 5, wind: lerp(0.7, 1, clamp(u / 0.30)), tight: sm((u - 0.05) / 0.40), threat: 1 });   // Sol 1: the coils cinch first
  // sandal A: on the rock lip until the slip (u .60), then it falls to the water and floats on the current
  const kc = pt(v, AN.rockEdge).s, A = pt(v, [AN.rockEdge[0] - 10, AN.rockEdge[1], 30]), B = pt(v, [AN.rockEdge[0] - 26, AN.rockEdge[1] + 22, 30]);
  const fl = FW.sandalAt(v, 0);
  let sA, ring = [];
  const T_SLIP = 0.60, T_FALL = 0.14;
  if (u < T_SLIP) sA = JP.prop("sandal", A.x, A.y, kc, { state: "step", dir: 1 }, t);
  else {
    const f = FW.sandalAt(v, t - (x.t0 + T_SLIP)), e = clamp((u - T_SLIP) / T_FALL), fall = e * e, kf = JP.points("sandal", fl.x, fl.y, fl.k / 25.5, { state: "float", dir: 1 }, 0);
    const px = u < T_SLIP + T_FALL ? lerp(A.x, f.x, fall) : f.x, py = u < T_SLIP + T_FALL ? lerp(A.y, f.y, fall) : f.y;
    sA = JP.prop("sandal", px, py, f.k / 25.5, { state: "float", dir: 1, water: py, rings: u < T_SLIP + T_FALL ? 0 : 1 }, t - (x.t0 + T_SLIP));
    if (u >= T_SLIP + T_FALL) ring.push({ x: f.x, y: f.y, t0: x.t0 + T_SLIP + T_FALL, k: 0.12 * f.k, n: 3, life: 2.2 });
  }
  const sB = JP.prop("sandal", B.x, B.y, B.s, { state: "step", dir: 1 }, t);
  const body = () => drawLie(girl, g.s);
  const rings = FW.rings([...footRings(lim.ankle[0], g.wl, g.k, t, x.t0), ...ring], t);
  let svg = S.back + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  svg += taut + loops.back + body() + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + loops.front;
  svg += sB + sA + rings + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

// ================================================================== SHOT 3 (4.95-6.35) the spell
const V3_0 = FW.VIEWS["F-FACE"];
const SLIDE3 = (u) => 0.90 + 0.10 * sm((u - 0.35) / 0.60);   // Sol 2: the shoulder slips 0.1 hh along the rock, then settles
const PULSE3 = [5.05, 5.45, 5.583, 5.85, 6.25];   // Sol 2: 5.45 and 5.583 run together = one clear eyelid flutter (8 f)
const view3 = (u) => ({ ...V3_0, F: V3_0.F * (1 + 0.04 * sm(u / 1.4)) });
function draw3(t, x) {
  begin();
  const u = t - x.t0, v = view3(u), th = 0.85;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const hd = FW.anchor(v, "girlHead"), ank = FW.anchor(v, "ankle"), k = hd.k;
  // lieSide with the head on the girlHead anchor; the foot (and its edge) sit off frame to the right
  const base = { k, y: 0, dir: 1, view: "side", footIn: 1, lids: "fakeSleep", pulse: PULSE3, slide: { d: SLIDE3(u), t0: t - 2, dur: 2 } };
  const surf = pt(v, [AN.girlHead[0], -292, 30]).y, edge = hd.x + 6.5 * k, water = surf + 0.42 * k;
  // the head sits on the anchor at the shot's first frame (slide 0.15); the slide then moves her toward the feet
  const o1 = { ...base, y: surf, edge, water }, s0 = lieSide(Ag, x.t0, { ...o1, x: 0, slide: { d: SLIDE3(0), t0: x.t0 - 2, dur: 2 } }), xx = hd.x - s0.headAt[0], s = lieSide(Ag, t, { ...o1, x: xx });
  const lim = TH.ankleOf(girl, s.pose, "low", s.at), gp = FW.anchor(v, "gap");
  const far = [gp.x, gp.y], head = TH.loopHead(far, lim, { turns: 5 });
  const taut = TH.thread([far, head], "taut", t, { k: 5, hh: k, pluckAt: [], threat: 1 });
  const body = () => drawLie(girl, s);
  let svg = S.back + S.veil + S.mid;
  svg += floorPool({ x: s.hip[0], y: surf, rx: 300 * k / 105, col: E.sun, a: 0.30 });
  svg += taut + body() + bodyLight(body, s.pose, s.at, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

// ================================================================== SHOT 4 (6.35-7.65) the father runs
const V4_0 = FW.VIEWS["F-EDGE"], DIRX = 1;
const RUN = Ad.run(3), TC0 = 0.85;   // Sol 3: start inside the full-speed steps (no standing ramp)
const RZ4 = (t) => play(t, RUN).pose.root?.[2] ?? 0;
const OFF4 = -RZ4(TC0 + 0.65) * 25.5;   // cm toward the rock from the block: his hips pass over the block at u .65
// the camera follows him: cx shifts by (540 - his root screen x, 4 f ago) so he stays near the middle
const KD4 = FW.anchor(V4_0, "block").k;
const toRock4 = [AN.rockEdge[0] - AN.block[0], AN.rockEdge[1] - AN.block[1]], tl4 = Math.hypot(...toRock4);
const P04 = [AN.block[0] + OFF4 * toRock4[0] / tl4, AN.block[1] + OFF4 * toRock4[1] / tl4, 25];
const baseX = (u) => pt(V4_0, P04).x + (play(TC0 + Math.max(0, u), RUN).pose.root?.[2] ?? 0) * KD4;
const view4 = (u) => ({ ...V4_0, cx: V4_0.cx + 540 - baseX(u - 4 / 30) });
const AXE_K = 0.0;   // set per frame (px per cm from the father's k)
function draw4(t, x) {
  begin();
  const u = t - x.t0, dur = x.t1 - x.t0, v = view4(u), th = 0.70;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  // father: starts at the block + 60 cm toward the rock, k from the block anchor
  const bq = FW.anchor(V4_0, "block"), kd = bq.k;
  const toRock = [AN.rockEdge[0] - AN.block[0], AN.rockEdge[1] - AN.block[1]], tl = Math.hypot(...toRock);
  const P0 = [AN.block[0] + OFF4 * toRock[0] / tl, AN.block[1] + OFF4 * toRock[1] / tl, 25], f0 = pt(V4_0, P0), f = pt(v, P0);
  const kcm = kd / 25.5;
  const axe = JP.holdSpec("axe", kcm, { state: "held", dir: 1 });
  const C = carry(Ad, [RUN], "R", axe), r = C.play(TC0 + u);
  const at = { x: f.x + r.x * kd, y: f.y, k: kd, yaw: r.yaw, on: "floor" };
  const pose = { ...r.pose, expr: "stern" };
  // the dim woman in the gap (dim 1) behind the falls
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  const D = J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw: 0, t, face: "sweet", dim: 1, dimCol: "#5d71a0", hands: J.joroSpin(t, "spin") }, { silent: true });
  const ank4 = FW.anchor(v, "ankle");
  const gl = TH.thread([D.out, [ank4.x, ank4.y]], "taut", t, { k: 3, hh: kd, threat: 1 });
  const sh = shadowX(r);
  const shadow = `<ellipse cx="${(f.x + sh * kd).toFixed(1)}" cy="${(f.y + 2).toFixed(1)}" rx="${(0.9 * kd).toFixed(1)}" ry="${(0.14 * kd).toFixed(1)}" fill="#1a1020" opacity="0.35"/>`;
  const body = () => drawStock(dad, pose, at);
  const held = C.hold(dad, { pose }, at);
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid + shadow + gl;
  svg += body() + bodyLight(body, pose, at, { from: [-300, 500], col: E.sun, a: 0.30 }) + held.svg;
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }, { shot: 3, draw: draw3 }, { shot: 4, draw: draw4 }];
