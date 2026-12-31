// Painted Skin, board slice p2a = shots 16-19 (SHOT-SPEC-P2.md lines 13-81, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (bedroom): PB.back -> people -> PB.mid (quilt) -> PB.front -> PB.light -> PK.grade -> PK.vignette -> PK.grain. People are placed through PW.camera(view) BEFORE PB.bedroom is called (faceBoxes for the halos).
// SHOTS 16 + 17: the demon's shadow on the door paper (PB doorShadow function, screen px; feet on the paper's bottom edge h 25, k = 25.5 x paper px/cm like 13 / 14 of p1d), the whisk shadow is PB's own.
//   The walk-in is a walkTo clip frozen at its planted end (root travel 4.3 hh, yaw 90): walkTo's settle would turn her back to the rest yaw 35 and the spec has her in profile (yaw +90) for the grind.
// SHOT 18: the door opens, the girl in the doorway (carry: the brush stays in her near hand through stand + the depth walk, plan point moves exactly the clip's root travel, Departure 1).
// SHOT 19: Chen's scream (expr only), the dish falls, the girl's moon shadow sweeps over the quilt.
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp, carry } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const chen = preset("wife-pine", { owner: "chen" });
const girl = preset("girl-loops", { owner: "girl" });
const her = PS.demon();
const AD = actor(her, { dir: -1 }), AC = actor(chen, { dir: 1 }), AG = actor(girl, { dir: 1 }), AGL = actor(girl, { dir: -1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
const swing = (t, t0, a0, per = 0.9, tau = 1.4) => (t < t0 ? 0 : a0 * Math.exp(-(t - t0) / tau) * Math.cos((2 * Math.PI * (t - t0)) / per));
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function headOf(person, pose, at) {                                              // head centre of a drawn person (quiet probe)
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); const h = globalThis.__HEADLOG.at(-1); return h ? h.head : null; } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// a flat shadow-colour copy of any svg (the same colour matrix PP.silhouette uses for props without a native silhouette)
const flatShadow = (svg) => {
  const id = PK.uid("sf"), c = PK.E.shadowPaper, v = [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3));
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${v[0]}  0 0 0 0 ${v[1]}  0 0 0 0 ${v[2]}  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${svg}</g>`;
};

// ================================================================================================ shots 16 + 17: the demon's shadow on the door paper
const WHISK_DX = 69, WHISK_HY = -92 + WHISK_DX, WHISK_H = 157.5;                                           // the whisk shadow's grip on the paper plane (PB: hook y -92 + whiskDx 69 = 35 % across the paper (F-fix), handle h 175 - 17.5); hair root = grip - 11 cm
const DEMON_K = 0.85, STOP_T = 37.03, GRIND_T = 38.20, RISE_T = 37.79, RIP_T = 39.55;
let DWALK = null, DWALK_STOP = 0;
// F-fix (Sol 8, director 16-17 BLOCKING): the demon comes back from the paper's RIGHT edge facing left (toward the whisk shadow), grows 0.78 -> 1.0 as she nears, and plants centred (1.3 hh right of the whisk shadow, claws reach left onto it).
// A normal-cadence walkTo clip (root ~2.5 hh/s from clip t 1.2) played at DW_RATE from clip t DW_TC0 at the cut 36.30: no foot slide, planted at clip root z 4.0 (about 39.0).
const DW_TC0 = 1.25, DW_RATE = 0.8, DW_STOPX = 1.7, DW_ZSTOP = 4.0;
function demonWalk() {
  if (!DWALK) {
    DWALK = walkTo(AD, { ...AD.rest(0), x: DW_STOPX + DW_ZSTOP }, DW_STOPX + DW_ZSTOP - 4.3, {});
    for (let tc = 0; tc < DWALK.dur; tc += 1 / 60) { const s = play(tc, DWALK); if (Math.abs(s.x - (DW_STOPX + DW_ZSTOP)) < 1e-3 && Math.abs(s.pose.root[2]) > DW_ZSTOP) { DWALK_STOP = tc; break; } }
  }
  return DWALK;
}
const demonState = (t) => { const W = demonWalk(); return play(clamp(DW_TC0 + DW_RATE * (t - 36.30), 0, DWALK_STOP), W); };
const demonSt = (t) => {
  if (t < RISE_T) return { hunch: 0.6, face: "calm", blink: 0, t, lag: [0, 0] };
  const r = PS.rise(her, t - RISE_T, { dur: 10 / 30, from: 0.6, to: 0.3, yaw: -90 });
  return { ...r.st, hunch: r.st.hunch, face: t >= GRIND_T ? "grind" : "calm", blink: 0, t };
};
function demonShadow(t, ctx, over = {}) {
  const x0 = ctx.proj(WHISK_HY, 0)[0], footY = ctx.proj(0, 25)[1], k = DEMON_K * HH * ctx.k * lerp(0.78, 1.0, ease((t - 36.30) / 1.50));   // 0.85 x the girl's scale: at 1.0 the 7.0 hh demon is 749 px on a 692 px paper and her head (the grind) is cut off at the top
  const s = demonState(t), grip = ctx.proj(WHISK_HY, WHISK_H), root = ctx.proj(WHISK_HY, WHISK_H - 11);
  let pose = s.pose, st = demonSt(t);
  if (over.hands) { const r = over.hands({ s, x0, footY, k, grip, root }); pose = r.pose; }
  const at = { x: x0 + s.x * k + (over.dx ?? 0) * k, y: footY, k, yaw: -90 };
  return { svg: PS.shadow(her, pose, at, st, { col: PK.E.shadowPaper }), x0, footY, k, grip, root, hands: PS.last?.hands };
}
function drawDoor(n, t, x, F0, F1, o) {
  const th = mood(n), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-door-paper", { F: lerp(F0, F1, ease(u / dur)) });
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(0.35, t), door: 0, quiltFront: true, faces: faceBoxes(), ...o(t) });
  return S;
}
// F-fix (Sol 24, ARM_POP 39.32): both claws start to close on the whisk shadow in shot 16 (from 38.30, 1.0 s ramp, so at the cut 39.30 they already rest on it), the rip stays at 39.55
const CLAW_T0 = 38.30, CLAW_RAMP = 1.00;
function clawHands(t, rip) {
  return (c) => {
    const tgtUp = () => [(c.grip[0] - c.x0) / c.k + RAPART.up[0] * rip, (c.footY - c.grip[1]) / c.k + RAPART.up[1] * rip];
    const tgtDn = () => [(c.grip[0] - c.x0) / c.k + RAPART.dn[0] * rip, (c.footY - c.root[1]) / c.k + RAPART.dn[1] * rip - 0.05];
    let st1 = { pose: { ...c.s.pose, head: { ...(c.s.pose.head ?? {}), nod: (c.s.pose.head?.nod ?? 0) - 6 * ease((t - CLAW_T0) / 0.4) } }, Y: -90, x: c.s.x };
    const cp = t < 39.25 ? "open" : "hold";                                          // the claws close on the whisk when the reach has arrived (no swap while the hand travels)
    st1 = reachTo(AD, st1, "R", tgtUp, { t, t0: CLAW_T0, ramp: CLAW_RAMP, pose: cp, step: false });
    st1 = reachTo(AD, st1, "L", tgtDn, { t, t0: CLAW_T0, ramp: CLAW_RAMP, pose: cp, step: false });
    return { pose: st1.pose };
  };
}
const RAPART = { up: [0.5, 0.4], dn: [-0.5, -0.4] };                              // each target moves 0.6 hh: the two halves end 1.2 hh apart (handle up-right, hair down-left; she faces left: the pull is away from her... see draw17)
function draw16(t, x) {
  const th = mood(16), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-door-paper", { F: lerp(1340, 1400, ease(u / dur)) });
  const fn = (ctx) => demonShadow(t, ctx, t >= CLAW_T0 - 0.05 ? { hands: clawHands(t, 0) } : {}).svg;
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(0.35, t), door: 0, quiltFront: true, whisk: { swing: swing(t, x.t0 - 2.0, 0.1) }, whiskDx: WHISK_DX, doorShadow: fn, faces: faceBoxes() });
  return finish(S.back + S.mid + S.front + S.light, t);
}
// 17: both claws on the whisk shadow (upper on the handle, lower on the hair root), the rip at 39.55; the 14 loose strands are WHITE (drawn over the paper, not in the multiply shadow group)
const STRAND = "#f3efe4";
function draw17(t, x) {
  const th = mood(17), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-door-paper", { F: lerp(1400, 1440, ease(u / dur)) });
  const rip = ease((t - RIP_T) / (4 / 30));
  let top = "";
  const fn = (ctx) => {
    const r = demonShadow(t, ctx, { hands: clawHands(t, rip) });
    let svg = r.svg;
    if (t >= RIP_T) {                                                            // the halves in the claws + 14 strands falling 40 f from the rip point
      const hs = r.hands, kc = ctx.k, k = r.k;
      const up = hs?.R?.grip ?? r.grip, dn = hs?.L?.grip ?? r.root;
      svg += PP.silhouette("whisk", { torn: 1, k: kc, x: up[0], y: up[1] + 0.2 * k * 0, rot: 20 * rip });
      svg += flatShadow(PP.whiskStrands(t, { n: 7, len: 40, k: kc, x: dn[0], y: dn[1] + 0.35 * k, seed: 3 }));
      const rx = r.grip[0], ry = r.grip[1] + 0.05 * k, g = clamp((t - RIP_T) / (40 / 30)), SK = 1.35 * k;
      for (let i = 0; i < 14; i++) {
        const h1 = Math.sin(i * 12.9898) * 43758.5453, rr = h1 - Math.floor(h1), sw = (rr - 0.5) * 3.2 * SK, d0 = (i % 5) * 0.02;
        const gi = clamp(g - d0), y0 = ry + gi * 2.6 * SK, xx = rx + sw * gi + Math.sin(gi * 5 + i) * 0.1 * SK, L = 1.15 * SK;
        const d = `M${xx.toFixed(1)},${y0.toFixed(1)} c${(0.08 * SK).toFixed(1)},${(0.18 * L).toFixed(1)} ${(-0.08 * SK).toFixed(1)},${(0.5 * L).toFixed(1)} ${(0.03 * SK).toFixed(1)},${L.toFixed(1)}`, op = (1 - clamp((g - 0.85) / 0.15)).toFixed(3);
        top += `<path d="${d}" fill="none" stroke="#2a2f55" stroke-width="9" stroke-linecap="round" opacity="${(0.35 * +op).toFixed(3)}"/><path d="${d}" fill="none" stroke="${STRAND}" stroke-width="6" stroke-linecap="round" opacity="${op}"/>`;
      }
    }
    return svg;
  };
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(0.35, t), door: 0, quiltFront: true, whisk: t < RIP_T ? { swing: 0.1 } : null, whiskDx: WHISK_DX, doorShadow: fn, faces: faceBoxes() });
  return finish(S.back + S.mid + S.front + top + S.light, t);
}

// ================================================================================================ shot 18: the door opens, the girl in the doorway with the brush
const GIRL_FEET = [-10, 0], WALK18 = 41.95, WALK_RATE = 3, BR_T0 = 41.66, STAND_HOLD = 0.85, BRUSH_S = 1.7, BRUSH_TILT = 35, TIP_T = [41.55, 41.75];
let GC = null;                                                                   // carry(AG, [stand, walk], "R", brush): the brush stays in the near hand through both clips
function girlCarry(k) { return carry(AG, [AG.stand(1.3), AG.walk(2)], "R", PP.holdSpec("brush", BRUSH_S * k / HH, { rot0: PP.ROT0.brush + BRUSH_TILT }), { ramp: 0 }); }
function draw18(t, x) {
  const th = mood(18), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-door-paper", { F: lerp(1250, 1300, ease(u / dur)) }), cam = PW.camera(v);
  const door = ease((t - 40.80) / 0.55);
  const base = cam.project([GIRL_FEET[0], GIRL_FEET[1], 0]), k0 = HH * base.s;
  const gc = (GC ??= girlCarry(k0));
  // Departure 1 + director answer 2: the walk clip's turn into profile takes clip t 0-0.7, then the root travels in the figure frame (root z; x stays). Played in place at yaw 0 from clip t 0.7 at WALK_RATE x
  // so the stride matches the ground speed on screen (the plan point moves exactly the root travel): no foot slides along the view axis.
  const tw = t - WALK18, walking = tw > 0, STAND_END = 1.3, TW0 = STAND_END + 0.7;
  const sW = gc.play(TW0 + WALK_RATE * Math.max(0, tw)), z0 = gc.play(TW0).pose.root[2];
  // F-fix (LOOK FIRST 3, FOOT_SLIDE 41.82, SNAP 41.90): the stand is held from clip t 0.85 (its tail re-steps the feet), and bridge() steps her feet from that stand into the walk-in-place pose over 41.60-41.95: planted feet, no pop
  const sA = gc.play(Math.min(u, STAND_HOLD)), sB = gc.play(TW0), bu = clamp((t - BR_T0) / (WALK18 - BR_T0));
  const s = walking ? sW : t > BR_T0 ? ((b) => ({ pose: b.pose, yaw: 0, x: b.x }))(bridge({ pose: sA.pose, Y: 0, x: 0 }, { pose: sB.pose, Y: 0, x: 0 }, bu)) : sA;
  const travel = walking ? Math.abs(sW.pose.root[2] - z0) * HH : 0;
  const plan = [GIRL_FEET[0] - travel, GIRL_FEET[1]];
  const q = cam.project([plan[0], plan[1], 0]), k = HH * q.s;
  const expr = { state: "calm", look: 0, blink: 0 };
  const pose0 = { ...s.pose, expr };
  let st1 = { pose: pose0, Y: 0, x: 0 };
  const at0 = { x: q.x, y: q.y, k, yaw: 0, on: "floor" };
  // the hand lifts 0.15 hh on the SWISH (reachTo to the hand's own rest grip + 0.15 hh), the brush tip turns up 25 deg and back
  const bump = ease((t - TIP_T[0]) / 0.10) * (1 - ease((t - (TIP_T[1] - 0.10)) / 0.10));
  const probe = holdProp(girl, pose0, at0, "R", PP.holdSpec("brush", BRUSH_S * k / HH, { rot0: PP.ROT0.brush + BRUSH_TILT }));
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  const rest = [probe.x, probe.y];
  const tg = () => [(rest[0] - at0.x) / k, (at0.y - rest[1]) / k + 0.15 * bump];
  if (bump > 0.001) st1 = reachTo(AG, st1, "R", tg, { t, t0: TIP_T[0], t1: TIP_T[1] + 0.10, ramp: 0.10, pose: "hold", step: false });
  const at = { ...at0, x: at0.x + st1.x * k };
  const body = drawLayered(girl, st1.pose, at);
  const brush = holdProp(girl, st1.pose, at, "R", PP.holdSpec("brush", BRUSH_S * k / HH, { rot0: PP.ROT0.brush + BRUSH_TILT + 25 * bump })).svg;
  const warm = lerp(0.15, 0.35, ease((t - 41.30) / 0.50));
  const lit = bodyLight(girl, st1.pose, at, { from: [540, 300], col: PK.E.moon, a: 0.2, mode: "multiply" }) + bodyLight(girl, st1.pose, at, { from: [0, 1700], col: PK.E.lamp, a: warm });
  const hd = headOf(girl, st1.pose, at); if (hd) x.face(hd[0], hd[1], 0.45 * k);
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(L.level("lamp", t), t), door, quiltFront: true, faces: faceBoxes() });
  // she stands in the doorway: only the opened part of the door shows her (the leaves slide away from the centre: the opening is 170 cm x door)
  const pa = cam.project([5, -85 * door, 100]), pb = cam.project([5, 85 * door, 100]), cid = PK.uid("dc");
  const girlSvg = `<clipPath id="${cid}"><rect x="${Math.min(pa.x, pb.x).toFixed(1)}" y="0" width="${Math.abs(pb.x - pa.x).toFixed(1)}" height="1920"/></clipPath><g clip-path="url(#${cid})">${body + brush + lit}</g>`;
  return finish(S.back + girlSvg + S.mid + S.front + S.light, t);
}

// ================================================================================================ shot 19: Chen screams, the dish falls, the lamp goes out
const CHEN_FEET = [-420, -35, 55], CHEN19_HEAD = [539, 794];
const SHIFT = {};
function draw19(t, x) {
  const th = mood(19), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-bed-close", { F: lerp(1700, 1760, ease(u / dur)) }), cam = PW.camera(v);
  const q = cam.project(CHEN_FEET), k = HH * q.s;
  const scream = t >= 42.55, nod = -10 * ease((t - 42.55) / 0.20) * (1 - ease((t - 42.75) / 0.15));
  const expr = scream ? { state: "scream" } : { state: "fear", look: 0.3 };
  const s = play(2.0 + u, AC.sit(60));
  const yaw = 145, hy = -45;                                                     // her head turned to the lens side (OPEN: yaw 145 is a back view; the head turn brings the face round to 100)
  const pose = { ...s.pose, expr, head: { ...(s.pose.head ?? {}), yaw: hy, nod } };
  if (!SHIFT.v) {
    const c0 = PW.camera(PW.view("s3-bed-close", { F: 1700 })), q0 = c0.project(CHEN_FEET), k0 = HH * q0.s, s0 = play(2.0, AC.sit(60));
    const h = headOf(chen, { ...s0.pose, head: { ...(s0.pose.head ?? {}), yaw: hy } }, { x: q0.x + s0.x * k0, y: q0.y, k: k0, yaw, on: "bed" });
    SHIFT.v = [(CHEN_FEET[0] * 0 + CHEN19_HEAD[0] - h[0]) / k0, (CHEN19_HEAD[1] - h[1]) / k0];
  }
  const at0 = { x: q.x + s.x * k + SHIFT.v[0] * k, y: q.y + SHIFT.v[1] * k, k, yaw, on: "bed" };
  logSurface({ id: "bed", a: [0, at0.y], b: [1080, at0.y] });
  // F-fix (Sol 25, LOOK FIRST 2): the lamp does not blink out in one frame: it is released at 42.80, falls 8 f turning, the flame gutters out with it (0.35 -> 0 over 42.80-43.02) and the room's warm wash drains to blue with the same curve
  const lampOn = t < 42.80 ? L.level("lamp", t) : 0.35 * (1 - ease((t - 42.80) / 0.22)), held = t < 42.80;
  const hd = headOf(chen, pose, at0);
  // the near hand holds the lamp dish at chest height (a point 1.9 hh under the head, 0.4 hh toward the lens) until 42.80
  const tgt = () => [(hd[0] - 0.4 * k - at0.x) / k, (at0.y - (hd[1] + 1.9 * k)) / k];
  let st1 = { pose, Y: yaw, x: 0 };
  st1 = reachTo(AC, st1, "R", tgt, { t, t0: x.t0 - 0.3, ramp: 0.25, pose: "hold", step: false });
  const at = { ...at0, x: at0.x + st1.x * k };
  const body = drawLayered(chen, st1.pose, at);
  let dish = "";
  const lampSpec = (lv) => PP.holdSpec("lamp", k / HH, { level: lv, t });
  if (held) dish = holdProp(chen, st1.pose, at, "R", lampSpec(PW.lampLevel(lampOn, t))).svg;
  else {
    // released at 42.80: the dish falls straight down for 8 f (accelerating), turning 50 deg, out of the bottom of the frame
    const h0 = holdProp(chen, { ...st1.pose }, { ...at }, "R", lampSpec(PW.lampLevel(0.35, 42.80)));
    const g = clamp((t - 42.80) / (8 / 30));
    if (g < 1) dish = PP.lamp({ x: h0.x, y: lerp(h0.y, 2250, g * g), k: k / HH, rot: 50 * g + (h0.rot ?? 0), level: lampOn, t });
  }
  logSurface({ id: "bed", a: [0, at.y], b: [1080, at.y] });
  const lampPx = cam.project(PW.ANCHORS.s3Lamp);
  const lit = bodyLight(chen, st1.pose, at, { from: [lampPx.x, lampPx.y], col: PK.E.lamp, a: 0.35 * clamp(lampOn * 2) });
  // the girl's moon shadow sweeps over Chen and the quilt right -> left, 60 %, over 42.45-43.30 (Departure 5): a walkTo pose at yaw -90 played at 1.6x
  const qq = cam.project([-400, 0, 55]), ks = HH * qq.s;
  const sh = girlSweep(t, ks, qq, hd ? [hd[0], hd[1], 0.62 * k] : null);
  const S = PB.bedroom(v, t, { th, lamp: lampOn < 0.3 ? lampOn : PW.lampLevel(lampOn, t), door: 0, quiltFront: true, lampFallen: 1, faces: faceBoxes() });
  hd && x.face(hd[0], hd[1], 0.45 * k);
  return finish(S.back + body + lit + S.mid + dish + sh + S.front + S.light, t);
}
let SW = null;
// F-fix (director: 3 foot-locked steps toward the bed): the girl's moon shadow WALKS across the quilt right -> left, 1.5x the walkTo cadence from clip t 1.2 (the root travel carries it: the feet are locked to the travel), 3 steps over 42.45-43.52; it fades in over 0.12 s and out over 0.15 s (no pop at the cut)
const SW_TC0 = 1.2, SW_RATE = 1.5, SW_T0 = 42.45, SW_T1 = 43.52;
function girlSweep(t, k, q, face) {
  if (t < SW_T0 || t >= SW_T1 + 0.15) return "";
  SW ??= walkTo(AGL, { ...AGL.rest(0), x: 0 }, -4.0, {});
  const s = play(SW_TC0 + SW_RATE * (t - SW_T0), SW), z0 = play(SW_TC0, SW).pose.root[2];
  const at = { x: 1330 + (z0 - 0) * k * 0 + s.x * k, y: q.y + 0.2 * k, k, yaw: s.yaw };
  const op = 0.6 * clamp((t - SW_T0) / 0.12) * (1 - clamp((t - SW_T1) / 0.15));
  // nothing over a face: the shadow is masked with a feathered hole round Chen's head (a radial mask: clear inside 0.5 r, full at 1.4 r)
  const mid = PK.uid("fm"), gid = PK.uid("fg"), R = face ? face[2] * 1.4 : 1;
  const mask = face ? `<defs><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${face[0].toFixed(1)}" cy="${face[1].toFixed(1)}" r="${R.toFixed(1)}"><stop offset="0" stop-color="#000"/><stop offset="0.4" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="2200"><rect x="-100" y="-100" width="1300" height="2200" fill="url(#${gid})"/></mask></defs>` : "";
  return `${mask}<g ${face ? `mask="url(#${mid})"` : ""}><g opacity="${op.toFixed(3)}" style="mix-blend-mode:multiply">${PS.girlShadow(girl, s.pose, at, { col: PK.E.shadowGround, silent: true })}</g></g>`;
}

export const shots = [{ shot: 16, draw: draw16 }, { shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }, { shot: 19, draw: draw19 }];

