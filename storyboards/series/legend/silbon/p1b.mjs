// El Silbon, board slice p1b = shots 5-7 (SHOT-SPEC-P1.md lines 181-230, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// 5 porch (P-RUN): she runs under his arm into the house; 6 room (H-DOOR -> H-TABLE): slam, bar, candle; 7 crack (H-CRACK -> H-DOOR): fingers, the ají slap.
// Every position is a plan point through the view (SW.camera(view).project); stock k = 25.5 * s at the person's feet point. Times from x (T, t0, t1) and the cues in x.TIM.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as SP from "../../../../tools/svg2d/lib/legend-silbon-porch.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { hammock, hammockSit, drawHammock, hammockSwing } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P3 = (view) => { const cam = SW.camera(view); return (px, py, ph = 0) => cam.project([px, py, ph]); };

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (th) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); LK.mood(th); };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
function cutGlow(glow) {   // no glow over a face (hard rule 6): the jamb glow is masked out of every face box
  const fb = faceBoxes(); if (!glow || !fb.length) return glow;
  const id = LK.uid("gm");
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>${fb.map((f) => `<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="${(f.rx * 1.35).toFixed(1)}" ry="${(f.ry * 1.35).toFixed(1)}" fill="#000" transform="rotate(${(f.rot ?? 0).toFixed(1)} ${f.x.toFixed(1)} ${f.y.toFixed(1)})"/>`).join("")}</mask><g mask="url(#${id})">${glow}</g>`;
}
const finish = (t) => LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// the cast (the girl has her hat back from shot 6 on)
const girlOn = preset("girl-llano", { owner: "girl", hat: "on" });
const girlBack = preset("girl-llano", { owner: "girl", hat: "back" });
const gran = preset("abuela-shawl", { owner: "gran" });

// a hand path in px: keys [[t, [x, y]], ...] (eased between keys, held outside) -> target(t) in hh from the rest spot of a figure standing at feet (gq) with k kg.
// One reachTo that never lets go (weight 1) with the target walking to the hang point: a release by ramping the weight flipped her elbow (ARM_POP 190-250 px), this keeps the elbow on one side.
function path(keys) { return (tt) => { if (tt <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (tt <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i], e = ease((tt - t0) / (t1 - t0)); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; } return keys.at(-1)[1]; }; }
const toHH = (gq, kg, f) => (tt) => { const g = f(tt); return [(g[0] - gq.x) / kg, (gq.y - g[1]) / kg]; };
const HANG = (gq, kg, dx, dy = 2.9) => [gq.x + dx * kg, gq.y - dy * kg];   // where her hand hangs (px): dx hh from her feet, on the SAME side of the shoulder as the grip (the wrist crossing under the shoulder flips the elbow)

// ================================================================================================ SHOT 5 (porch, P-RUN)
const T5 = 8.75, RISE = SW.PLAN.MARKS.himRise;
// P-RUN as designed leaves her 280 px and hides her behind the door post / his legs at the door: over F 1400 (her 1.27x bigger) and cx 820 -> 850 (the door lands x ~370, he x ~500), drift 30 px toward the door
// FIX PASS: cy -120 (camera tilts up): his face, lowered by the lunge to y ~25 at 9.6-10.1, stays wholly above the frame top (FACE_EDGE f2 was 76 % out)
const CY5 = SW.view("P-RUN").cy - 120;
const view5 = (u) => SW.viewAt("P-RUN", { F: 1400, cx: 820, cy: CY5, to: { cx: 850 }, u });
const RUN_STEPS = 5, SWIPE_T = 9.15, SWIPE_AIM_T = SWIPE_T + 0.27;   // FIX PASS: the lunge starts 0.20 s earlier (spec 9.35): his forearm is already up and over her when her face passes under it (FACE_CROSS 9.3-9.5)
const gA = actor(girlOn, { dir: -1 }), gB = actor(girlBack, { dir: -1 });
const RUN_ON = gA.run(RUN_STEPS), RUN_BACK = gB.run(RUN_STEPS);
// FIX PASS (Sol 1): she is IN the hammock at u 0 (as shot 4 ends), the pelvis leaves the cloth at u .20, both feet land on the porch 8.95-9.15 (the stock getting-off bridge, two planted steps of 2 hh that carry her toward the door),
// then the run clip from 9.20 (tc TC_A) at SPEED 1.5 to the door by 10.43. The path starts OFF hh in (the dismount carried her there), so the feet slide 1.7x instead of 2.2x (the clip's own stride 1.06 hh a step cannot cover 9 hh in 1.2 s).
const TC_A = 0.75, TC_END = 2.6, SPEED = 1.5, UD = 0.45, T_OFF = 0.20, OFF = 2.0;
const U_RUN1 = UD + (TC_END - TC_A) / SPEED;
const tcOf = (u) => (u < UD ? TC_A : u < U_RUN1 ? TC_A + (u - UD) * SPEED : Math.min(3.3, TC_END + (u - U_RUN1)));
const R0 = play(TC_A, RUN_ON).pose.root?.[2] ?? 0;
const XS = 26, GX = -25;   // FIX PASS: she stops BESIDE grandma (girl x 26, grandma x -25 = near her S06 spot (-30,-45), both in the doorway, ~125 px apart), not in front of her: grandma's arms never cross the girl's face
const PATH_LEN = [208, 24];   // she stops 31 cm in front of grandma (0,-35), not on her (spec: both at (0,-35))
function pathAt(f) {   // fraction 0..1 of the run (after the dismount steps) -> plan point
  const tot = PATH_LEN[0] + PATH_LEN[1], d0 = OFF * 25.5, d = d0 + clamp(f) * (tot - d0);
  return d <= PATH_LEN[0] ? [lerp(-8, XS, d / PATH_LEN[0]), lerp(225, 20, d / PATH_LEN[0]), 0] : [XS, lerp(20, -4, (d - PATH_LEN[0]) / PATH_LEN[1]), 0];
}
function runState(view, u) {
  const q = P3(view), A = u < 0.8 ? gA : gB, clip = u < 0.8 ? RUN_ON : RUN_BACK, person = u < 0.8 ? girlOn : girlBack;
  const tc = tcOf(u), s = play(tc, clip), end = play(TC_END, clip), D = end.pose.root[2] || 1;
  const f = clamp(((s.pose.root?.[2] ?? 0) - R0) / (D - R0)), pl = pathAt(f), feet = q(...pl), k = 25.5 * feet.s;
  const at = { x: feet.x + (s.pose.root?.[2] ?? 0) * k, y: feet.y, k, yaw: s.yaw, on: "floor" };   // dir -1: the clip's root travel carries her left; the path (not the clip) sets where the feet land
  return { person, pose: { ...s.pose, expr: "fear" }, at, feet, k, f, tc };
}
const girlRun = (view, u) => runState(view, u);
function draw5(t, x) {
  begin(LK.shotThreat(5));
  const u = t - T5, dur = x.t1 - x.t0, th = LK.shotThreat(5);
  const view = view5(u / dur), q = P3(view);
  const Sx = SP.porch(view, t, { shot: 5, threat: th, roofFront: false });   // he stands in the yard (-180,360) in front of the roof, as shot 4: the roof is BEHIND him
  // the hammock: loaded until the pelvis leaves the cloth (u .20), the dent out in 8 f, then the empty swing
  const gf = q(-8, 225, 0), a = q(...SW.PLAN.PORCH.chinchorro.hooks[0]), b = q(...SW.PLAN.PORCH.chinchorro.hooks[1]);
  const hOpt = { k: 25.5 * gf.s, floor: gf.y, seat: 1.9, seatX: gf.x, colour: LK.M.hamGirl, legs: -1 };
  const load = u < T_OFF ? 1 : 1 - ease((u - T_OFF) / (8 / 30));
  const H = hammock([a.x, a.y], [b.x, b.y], load, { ...hOpt, sway: hammockSwing(t, { amp: 6, die: 1.5, t0: T5 }) });
  // the girl: the dismount (stock getting-off bridge) until UD, then the run
  let hamSvg = H.back + H.front, G = null, girlSvg = "";
  if (u < UD) {
    const HS = hammock([a.x, a.y], [b.x, b.y], 1, { ...hOpt, sway: 0 });
    const gs = hammockSit(gA, HS, t, { dangle: true, yaw: -35, expr: "fear" });
    const B0 = girlRun(view, UD);
    const A0 = { pose: { ...gs.pose, expr: "fear" }, Y: gs.state.Y, x: 0 }, B1 = { pose: B0.pose, Y: B0.at.yaw, x: (B0.at.x - gs.at.x) / B0.k };
    const e = u / UD, st = bridge(A0, B1, e, { first: "L", win: { L: [0.1, 0.5], R: [0.5, 0.92] } });
    const at = { x: gs.at.x + st.x * B0.k + (1 - ease(e)) * (H.sh(gs.at.x, H.S(gs.at.x)) - HS.sh(gs.at.x, HS.S(gs.at.x))), y: gf.y, k: B0.k, yaw: st.Y, on: "floor" };
    if (e > 0.5) { girlSvg = drawLayered(girlOn, st.pose, at); } else { hamSvg = drawHammock(girlOn, H, { ...gs, pose: st.pose, at: { ...at, on: undefined } }); }
    G = { person: girlOn, pose: st.pose, at, k: B0.k };
  } else { G = girlRun(view, u); girlSvg = drawLayered(G.person, G.pose, G.at); }
  // grandma: in the doorway at (0,-35), facing out (3/4 toward the porch), takes the girl's near HAND at chest height u 1.30-2.05 (hand to hand, never across her face), the pair slips left out of the light by 10.80
  const gq = q(GX, -35, 0), kg = 25.5 * gq.s, gr = actor(gran, { dir: 1 });
  const slip = -0.6 * ease((u - 1.60) / 0.45);
  const hand = (tt) => { const f = faceOf(view, tt); return [f[0] - 0.9 * f[2], f[1] + 1.7 * f[2]]; };   // chest height on the grandmother's side of her face (never in front of it)
  const sh = hand(U_RUN1 + 0.1);   // her hand where she stops (a constant target: the hand never chases the runner)
  const tgt = () => [(sh[0] - gq.x) / kg, (gq.y - sh[1]) / kg];
  const gst = reachTo(gr, gr.rest(t), "L", () => tgt(), { t, t0: T5 + 1.25, t1: T5 + 2.05, ramp: 0.40, step: false, pose: "open" });
  const granSvg = drawLayered(gran, gst.pose, { x: gq.x + (gst.x + slip) * kg, y: gq.y, k: kg, yaw: gst.Y, on: "floor" });
  const girlSlip = u > 1.60 ? drawLayered(G.person, G.pose, { ...G.at, x: G.at.x + slip * G.k }) : girlSvg;
  // him: stands at the rise mark, the swipe at 9.35 closes on air 0.5 hh behind her head at 9.62 and passes ABOVE her head (aim 1.3 girl-hh over the head centre)
  const hq = q(RISE[0], RISE[1], 0), kh = 25.5 * hq.s, hp = headPx(view);
  const target = [hp[0] + 0.5 * G_K(view), hp[1] - 1.3 * G_K(view)];
  const yaw = -35, o5 = { dir: -1, yaw, face: "stare" };
  const s = t < SWIPE_T ? S.stand(t - T5, o5) : S.swipe(t - SWIPE_T, { ...o5, target, fromPose: S.stand(SWIPE_T - T5, o5) });
  const D = S.draw({ ...s, st: { ...s.st, rim: { col: "#cfe0f5", side: 1 } } }, { x: hq.x, y: hq.y, k: kh });
  const svg = Sx.back + Sx.light + hamSvg + granSvg + Sx.mid + D.back + D.front + (u > 1.60 ? girlSlip : girlSvg) + Sx.front + cutGlow(Sx.glow) + finish(t);
  faces(x);
  return svg;
}
// the girl's face centre + k at time u (quiet pre-draw of the run state)
function faceOf(view, tt) {
  const L = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = L.map((l) => globalThis[l]);   // a quiet pre-draw: no check log sees it
  L.forEach((l) => { globalThis[l] = []; });
  const Gx = girlRun(view, tt); drawLayered(Gx.person, Gx.pose, Gx.at);
  const fb = faceBoxes(); L.forEach((l, i) => { globalThis[l] = keep[i]; });
  return fb.length ? [fb[0].x, fb[0].y, Gx.k] : [Gx.at.x, Gx.at.y - 4.4 * Gx.k, Gx.k];
}
// the girl's head px at the swipe aim time (head log of a quiet pre-draw; cached: a pure function of the view at that time)
let AIM = null;
function headPx(view) {
  if (AIM) return AIM;
  const keep = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  const G = girlRun(view5((SWIPE_AIM_T - T5) / 2.05), SWIPE_AIM_T - T5);
  drawLayered(G.person, G.pose, G.at);
  const fb = faceBoxes(); globalThis.__HEADLOG = keep;
  AIM = fb.length ? [fb[0].x, fb[0].y] : [G.at.x, G.at.y - 4.4 * G.k];
  return AIM;
}
const G_K = (view) => girlRun(view5((SWIPE_AIM_T - T5) / 2.05), SWIPE_AIM_T - T5).k;

// ================================================================================================ SHOT 6 + 7 shared (room)
const HAT = { gran: [-30, -45, 0], girl: [40, -60, 0] };
const CUT6 = 11.85, DROP0 = 11.25, DROP1 = 11.65;
const gActor = actor(gran, { dir: 1 }), kActor = actor(girlBack, { dir: -1 });
const GRAN_Y = 145;   // back 3/4 toward the door (stock yaw 180 = back)
const HIDE = kActor.hideFace(9);
function granState(t, o = {}) {   // grandma's state: rest facing the door, then the reach / step of the shot
  const base = { ...gActor.rest(t), Y: GRAN_Y };
  return base;
}
const wrapY = (y) => ((y + 180) % 360 + 360) % 360 - 180;
function drawGran(st, feet, k) { return drawLayered(gran, st.pose, { x: feet.x + (st.x ?? 0) * k, y: feet.y, k, yaw: wrapY(st.Y), on: "floor" }); }
function drawGirlHide(view, t, t0) {
  const q = P3(view)(...HAT.girl), k = 25.5 * q.s, s = play(1.2 + (t - t0), HIDE);
  return { svg: drawLayered(girlBack, { ...s.pose, expr: "fear" }, { x: q.x, y: q.y, k, yaw: s.yaw, on: "floor" }), k };
}

// the bar: upright in her fist at the E (screen right) end, falls 11.25-11.65 into the brackets
function barState(t) { const u = clamp((t - DROP0) / (DROP1 - DROP0)); return u <= 0 ? { state: "drop", u: 0, pivot: "E" } : u >= 1 ? { state: "brackets" } : { state: "drop", u, pivot: "E" }; }
const AJI_S = (R) => R.at.ajiNail;


// ---- shot 6 door: the leaf swung ajar about its W hinge (x -45) toward the porch, the night through the opening; the dust of the slam
const SLAM0 = 10.82, SLAM1 = 10.95, AJAR = 25;
const ajarAng = (t) => AJAR * (1 - clamp((t - SLAM0) / (SLAM1 - SLAM0)) ** 2);
function ajarDoor(view, ang) {
  if (ang < 0.4) return "";
  const q = P3(view), a = ang * Math.PI / 180, Y = -1.5, X0 = -45, X1 = 47, Lw = X1 - X0, xe = X0 + Lw * Math.cos(a), ye = Y + Lw * Math.sin(a);
  const M = LK.M, wood = LK.mix(M.post, M.clay, 0.45), dark = LK.mix(wood, LK.INK, 0.5);
  const P = (pts) => "M" + pts.map((p) => { const c = q(...p); return `${c.x.toFixed(1)} ${c.y.toFixed(1)}`; }).join("L") + "Z";
  const id = LK.uid("dr"), rect = [[X0, Y, 0], [X1, Y, 0], [X1, Y, 169], [X0, Y, 169]], at = (tt, h) => [X0 + tt * (xe - X0), Y + tt * (ye - Y), h];
  let s = `<clipPath id="${id}"><path d="${P(rect)}"/></clipPath><g clip-path="url(#${id})"><path d="${P(rect)}" fill="${LK.mix(M.moon, M.plain, 0.45)}" opacity=".92"/>`;   // the night through the opening
  const edges = [-45, -26.6, -8.2, 10.2, 28.6, 47];
  edges.slice(0, -1).forEach((e0, i) => { const t0 = (e0 - X0) / Lw, t1 = (edges[i + 1] - X0) / Lw; s += `<path d="${P([at(t0, 0), at(t1, 0), at(t1, 169), at(t0, 169)])}" fill="${LK.mix(wood, dark, 0.25 + 0.1 * (i % 2))}"/>`; });
  for (const [h0, h1] of [[26, 37], [133, 144]]) s += `<path d="${P([at(0, h0), at(1, h0), at(1, h1), at(0, h1)])}" fill="${LK.mix(wood, dark, 0.6)}"/>`;
  s += `<path d="${P([at(0.96, 0), at(1, 0), at(1, 169), at(0.96, 169)])}" fill="${M.moon}" opacity=".5"/>`;   // the cold edge of the leaf
  return s + "</g>";
}
function dust6(view, u) {   // u s after the impact: 16 specks off the lintel and the jambs, falling and fading over 0.6 s (positions from the index)
  if (u < 0 || u > 0.6) return "";
  const q = P3(view), life = 1 - u / 0.6, fr = (v) => v - Math.floor(v);
  let s = "";
  for (let i = 0; i < 16; i++) {
    const r1 = fr(Math.sin(i * 12.9898) * 43758.5453), r2 = fr(Math.sin(i * 78.233) * 43758.5453), r3 = fr(Math.sin(i * 39.346) * 43758.5453);
    const c = q(-45 + 92 * r1, -3, 150 + 24 * r2 - 30 * u * (0.5 + r3));
    s += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${((1.6 + 3 * r3) * c.s * (0.6 + u)).toFixed(1)}" fill="${LK.mix(LK.M.lime, LK.M.cane, 0.5)}" opacity="${(0.5 * life).toFixed(2)}"/>`;
  }
  return s;
}

function draw6(t, x) {
  const u = t - x.t0, dur = x.t1 - x.t0, A = t < CUT6;
  const th = A ? 0.6 : 0.5;
  begin(th);
  const view = A ? SW.view("H-DOOR") : SW.viewAt("H-TABLE", { F: 1250, cx: 805, to: { F: 1290 }, u: (t - CUT6) / (x.t1 - CUT6) })   // over: plate 116 px at F 900 -> 161 px, candle 37 -> 51 px (F 900 +40 creep as spec, scaled to 1250 +40), plate centred;
  const L = SW.lightTimeline(6, u, { dur });
  const R = RM.room(view, t, { ...RM.optsFor(6, u, dur), threat: th, seed: 6, bar: false });
  let svg = R.back;
  if (A) {
    const q = P3(view);
    const bc = R.at.bar, kb = bc.s;
    const bst = barState(t);
    // grandma at (-30,-45), back 3/4 to us, her hand on the bar's pivot end until u .5 of the drop
    const gq = q(...HAT.gran), kg = 25.5 * gq.s, st0 = granState(t);
    const gripOf = (tt) => { const p = PR.gripPoint("bar", barState(tt), "endE").p; return [bc.x + p[0] * kb, bc.y + p[1] * kb]; };
    const rel = DROP0 + 0.5 * (DROP1 - DROP0);
    // FIX PASS: the hand on the bar end until the release, then it returns to her side (HANG on the grip's side of the shoulder) over 0.4 s: no held-out hand; open at the cut, closes on the bar 6 f in
    const home = HANG(gq, kg, 0.85, 3.2), back = path([[rel, gripOf(rel)], [rel + 0.46, home]]);
    const tgt6 = (tt) => (tt <= rel ? gripOf(tt) : back(tt));
    const pose6 = t < x.t0 + 0.2 ? "open" : "hold";   // open at the cut (as S05), a fist from 6 f in; the released hand stays a loose fist at her side (no swap while it moves)
    const gst = reachTo(gActor, st0, "R", toHH(gq, kg, tgt6), { t, t0: x.t0 - 1, ramp: 0.2, pose: pose6 });
    const girl = drawGirlHide(view, t, x.t0);
    // FIX PASS (Sol 16): the leaf starts ajar (25 deg), closes over 4 f (10.82-10.95, accelerating) and hits at 10.95: a 2 px frame shake over 4 f + dust; then the door still shaking from outside (2 px, 6 f at 11.20)
    const f2 = (t - 11.20) * 30, dx = f2 >= 0 && f2 < 6 ? 2 * (Math.floor(f2) % 2 ? -1 : 1) : 0;
    const aji = PR.prop("aji", R.at.ajiNail.x, R.at.ajiNail.y, R.at.ajiNail.s, { state: "onNail", id: "aji" }, t);
    svg += `<g transform="translate(${dx.toFixed(1)} 0)">${R.mid}${ajarDoor(view, ajarAng(t))}</g>` + aji + PR.prop("bar", bc.x, bc.y, kb, { ...bst, id: "bar" }, t) + girl.svg + drawGran(gst, gq, kg) + R.front + cutGlow(R.light) + dust6(view, t - SLAM1);
    const fr = (t - SLAM1) * 30;
    if (fr >= 0 && fr < 4) svg = `<g transform="translate(${(2 * (Math.floor(fr) % 2 ? -1 : 1) * (1 - fr / 5)).toFixed(1)} 0)">${svg}</g>`;
  } else {
    const cp = R.at.tablePlate;
    svg += R.mid + PR.prop("candle", cp.x, cp.y, cp.s, { ...PR.candleFromLight(L), id: "candle" }, t) + R.front + R.light;
  }
  svg += finish(t);
  faces(x);
  return svg;
}

// ================================================================================================ SHOT 7
const SIDE7 = "R";
const FDIR = 1;   // fingers run screen right from the crack, over the door leaf (dir 1), the same way in both framings; the ají then lashes back toward the crack (slap dir -FDIR)
// OVER for 7B: in plain H-DOOR the girl at (40,-60) stands exactly in front of the crack (head x 444 vs crack 422) and hides the fingers + the slap, and the fingers are 90 px (phone size 110).
// The camera slides 130 cm west (C x 20 -> -110, yaw 90 -> 78) so the crack lands right of her head, F 1600 (fingers k ~114), cx 840 centres the three of them.
const OVER7B = { C: [-110, -330, 120], yaw: 78, F: 1600, cx: 840 };
const CUT7 = 13.30, FING0 = 12.50, SLAP_T = 13.70, RIP = 13.35, SLAP0 = 13.60;
function draw7(t, x) {
  const u = t - x.t0, A = t < CUT7, th = A ? 0.95 : 0.9;
  begin(th);
  const view = A ? SW.viewAt("H-CRACK", { to: { F: 1380 }, u: (t - x.t0) / (CUT7 - x.t0) }) : SW.view("H-DOOR", OVER7B);
  const R = RM.room(view, t, { ...RM.optsFor(7, u, x.t1 - x.t0), threat: th, seed: 7 });
  const CK = RM.crack(view, t, { ...RM.optsFor(7, u, x.t1 - x.t0), threat: th, seed: 7 });
  const q = P3(view), cm = q(...SW.ANCHORS.crackMid), kc = 25.5 * cm.s;
  const fing = (slap) => S.crackFingers(t - FING0, { at: [R.at.fingers.x, R.at.fingers.y], k: kc, dir: FDIR, curl: 1, slap, silent: false });
  const F = fing(t >= SLAP_T ? SLAP_T - FING0 : null);
  let svg = R.back + `<g transform="translate(${(F.shake || 0).toFixed(1)} 0)">${R.mid}</g>`;
  const fingSvg = F.svg + (F.wisps || "") + CK.front;
  if (A) {
    svg += aji7(R, t, null);
  } else {
    const gq = q(...HAT.gran), kg = 25.5 * gq.s, base = { ...gActor.rest(t), Y: GRAN_Y };
    const lo = q(0, -4.6, 108), nail = [lo.x, lo.y], fist = [cm.x + FDIR * 1.8 * kc, cm.y - 0.1 * kc], hang = HANG(gq, kg, -0.3), chest = [gq.x + 0.1 * kg, gq.y - 4.6 * kg];
    // FIX PASS: the hand takes the string's LOW end (h 108, under her chin line, not up at the nail: her arm never crosses her own face); it is already there at the cut (the reach happened in 7A); rip 13.35, fist to the chest, out to the crack for the slap 13.60, hold, back to the hang by 14.6
    const tgt = toHH(gq, kg, path([[CUT7, nail], [RIP, nail], [SLAP0, fist], [14.0, fist], [14.6, hang]]));
    const gst = reachTo(gActor, base, SIDE7, tgt, { t, t0: CUT7 - 1, ramp: 0.2 });
    const talk = x.talk("L05", t);
    if (talk > 0.03) gst.pose = { ...gst.pose, expr: { state: "talk", talk, look: 0 } };
    const girl = drawGirlHide(view, t, x.t0 - 2);
    svg += girl.svg + drawGran(gst, gq, kg) + aji7(R, t, { gst, gq, kg, cm, fist });
  }
  svg += R.front + cutGlow(R.light) + fingSvg + finish(t);
  faces(x);
  return svg;
}
function aji7(R, t, g) {
  const n = R.at.ajiNail;
  if (t < RIP) return PR.prop("aji", n.x, n.y, n.s, { state: "onNail", id: "aji" }, t);
  if (!g) return "";
  const kc = g.cm.s;
  const pr = t < SLAP0 ? { state: "held", id: "aji" } : { state: "slap", u: clamp((t - SLAP0) / 0.2), dir: -FDIR, id: "aji" };
  const hp = holdProp(gran, g.gst.pose, { x: g.gq.x + (g.gst.x ?? 0) * g.kg, y: g.gq.y, k: g.kg, yaw: wrapY(g.gst.Y), on: "floor" }, "R",
    { id: "aji", grip: [0, 3.2 * kc], draw: (px, py, rot) => PR.prop("aji", px, py, kc, { ...pr, rot }, t) });
  return hp.svg;
}

export const shots = [{ shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }, { shot: 7, draw: draw7 }];
