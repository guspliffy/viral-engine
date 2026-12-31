// Jersey Devil slice p1b: shots 3, 4, 5, 11 (SHOT-SPEC-P1.md 135-176, SHOT-SPEC-P2.md 39-51). RAW px (the board mirrors); every number from R.cam + the spec.
//   3  6.45-7.50  F-LOWBED: the bundle kicks (hoofKick), girl STILL (k ~251), smile -> fear (wide) at 7.08
//   4  7.50-9.85  A F-LOWBED (burst f 0-20 + holdBoth release f 6) / B F-HEADS (him final left, girl falls back, scream 8.30-9.20)
//   5  9.85-11.65 JD-HEARTH: wheel + chimneyUp, sparks, smoke wisps, camera pitch -8 -> -14 over u 1.07-1.47
//   11 34.00-36.70 JD-HEARTH: flueScramble (the forked tail in the flue), flare 35.13, soot, creep F 1100 -> 1150
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { holdBoth } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const girl = preset("girl-linen", { owner: "girl" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 600) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, pose, at, heads) => (R.light.fire ? bodyLight(girl, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(girl, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const GIRL_AT = [440, 352, 36];   // the girl kneels on the bed E end

// ---- the girl: kneel, both mittens on the bundle (holdBoth, fixed target 0.4 / 3.1 hh), STILL in A, fallBack in 4B (clips built once)
const GA = actor(girl, { dir: 1 });   // raw dir 1 = faces raw right = final LEFT (toward Mother)
const CA = GA.fallBack({ lead: 9, yaw: 70, stay: 0.3 }), TCA = CA.marks.kneeled + 0.6;
const GB = actor(girl, { dir: 1 }), CB = GB.fallBack({ lead: 0.55, fall: 0.4, stay: 1.2, recover: 0.8, yaw: 90 });
const tcB = (t) => CB.marks.fall + (t - 8.32);   // its `fall` mark = 8.32

function kneelGirl(R, A, clip, tc, o) {
  const m = clip.marks, s0 = play(tc, clip), f = A.dir, g = pxAt(R, [GIRL_AT[0] + (o.dxp ?? 0), GIRL_AT[1], GIRL_AT[2]]), k = g.k;
  const s = o.head ? { ...s0, pose: { ...s0.pose, head: { ...(s0.pose.head ?? {}), ...o.head } } } : s0;
  const at = { x: g.x + s.x * k, y: g.y, k, yaw: s.yaw, on: "bed" };
  surf("bed", g.x, g.y);
  const pool = R.poolAt([440 + (o.dxp ?? 0), 352, 0], { r: 60 });
    if (tc < m.kneeled || tc >= m.fall + 0.4) return { svg: drawLayered(girl, { ...s.pose, expr: o.expr ?? s.pose.expr }, at), pose: s.pose, at, pool, k };
  const wool = { id: "bundle" + o.id, grip: [0, 0], grip2: [f * 0.9 * k, 0], k: 1, turn: false, draw: (x, y) => o.prop ? o.prop(x + f * 0.45 * k, y, k) : "" };
  const hb = holdBoth(A, { pose: { ...s.pose, expr: o.expr ?? s.pose.expr }, Y: s.yaw, x: s.x }, at, wool, { target: o.target ?? (() => [f * 0.4, 3.1]), t: tc, t0: m.kneeled, ramp: o.ramp ?? 0.4, reach: { t1: m.fall + 0.4 }, log: !!o.log });
  return { svg: drawLayered(girl, hb.pose, at) + (o.prop ? hb.svg : ""), pose: hb.pose, at, pool, k, ctr: [hb.x + f * 0.45 * k, hb.y] };
}

// ---- him: the hooves' plan point so that B lands them at final x 440 (raw 640) on the quilt; solved once on F-HEADS' camera
const HOOFS = {};
function hoofPlan(dxp = 0) {
  if (HOOFS[dxp]) return HOOFS[dxp];
  const R = jdRoom("F-HEADS", 8.2, { seed: 4 });
  let a = 330, b = 440;   // plan x west of the girl
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (R.cam.project([m, 352, 36]).x > 640 ? (a = m) : (b = m)); }
  return (HOOFS[dxp] = [(a + b) / 2 + dxp, 352, 36]);
}
const FACE = (x, q, r = 0.7) => x.face(q.x, q.y, r * q.k);

// =============================================================== SHOT 3
function shot3(t, x) {
  const u = t - x.t0;
  resetIds();
  const R = jdRoom("F-LOWBED", t, { sets: x.TIM.sets, over: { push: [1100, 1140] }, p: ease(u / 1.05), seed: 3 });
  const g = kneelGirl(R, GA, CA, TCA, { id: 3, expr: u < 0.40 ? { state: "smile" } : u < 0.63 ? { state: "calm", look: 0.9 } : { state: "fear", look: 0.9 * (1 - ease((u - 0.63) / 0.2)), blink: 0.35 * (1 - ease((u - 0.63) / 0.15)) }, head: u < 0.40 ? undefined : { nod: u < 0.63 ? 6 * ease((u - 0.40) / 0.23) : 6 - 14 * ease((u - 0.63) / 0.1) * (1 - 0.5 * ease((u - 0.8) / 0.25)) }, prop: (px, py, k) => { const H = JD.hoofKick(u, { at: [px, py], k, rot: 0 }); return H.front + H.back; }, log: true });
  { const q = R.cam.project([442, 352, 114]); FACE(x, { x: q.x, y: q.y, k: g.k }); }
  return R.back + R.floor + g.pool + R.mid + R.bedBack + R.cover + g.svg + rim(R, g.pose, g.at, 5) + R.over + R.front + R.tail;
}

// =============================================================== SHOT 4
function shot4(t, x) {
  const u = t - x.t0, A = x.fr === "A", f = u * 30;
  resetIds();
  const R = jdRoom(A ? "F-LOWBED" : "F-HEADS", t, A ? { sets: x.TIM.sets, over: { push: [1260, 1300], pitch: -12 }, p: clamp(u / 0.67), seed: 4 } : { sets: x.TIM.sets, seed: 4 });
  const DXP = A ? 0 : -40, hp = hoofPlan(DXP), hq = pxAt(R, hp), gq = pxAt(R, [GIRL_AT[0] + DXP, GIRL_AT[1], GIRL_AT[2]]);
  const clip = A ? CA : CB, Ag = A ? GA : GB, tc = A ? TCA : tcB(t);
  const flinch = A ? ease((f - 2) / 6) : 1 - ease((u - 0.9) / 0.4);
  const expr = A ? { state: "fear", look: 0.9, blink: 0.55 * flinch } : { state: "fear", look: 0.9, blink: u > 0.8 && u < 0.95 ? 0.5 : 0 };
  const hd = A ? { nod: -9 * flinch } : undefined;
  // the girl's face px (plan point above her knee): the muzzle target + keep-out disc
  const faceQ = R.cam.project([442 + DXP, 352, 114]), face = [faceQ.x, faceQ.y];
  // the bundle's middle px = between her mittens in A (hoofKick's anchor); in B it is gone
  const g = kneelGirl(R, Ag, clip, tc, { id: 4, expr, head: hd, dxp: DXP, ramp: A ? 0.2 : 0.4, target: A ? undefined : () => [Ag.dir * 0.3, 2.9], prop: A && f < 6 ? () => "" : null, log: false });
  const ctr = g.ctr ?? [gq.x, gq.y - 3 * g.k], bun = { x: ctr[0], y: ctr[1] };   // the bundle's middle = between her mittens
  const S = JD.burst(u, { at: { x: hq.x, y: hq.y, k: hq.k }, bundle: [bun.x, bun.y], face, yaw: -90 });
  const D = JD.draw(S, { ...S.at, k: hq.k }, { keepOut: [{ x: face[0], y: face[1], r: 0.6 * g.k }] });
  // the wool: leaves her mittens at f 6, falls out of frame (g = 980 cm/s2 in the view's px)
  const dt = Math.max(0, u - 0.2), fall = 0.5 * 980 * dt * dt * gq.s, wob = Math.min(1, dt * 6);
  const BL = u < 1.0 ? JD.blanket("burst", clamp((f - 2) / 12), { at: [bun.x + 40 * wob * (A ? 1 : 0), bun.y + fall], k: g.k * 0.9, rot: 14 * wob, t: u, id: "p1b4" }).svg : "";
    FACE(x, { x: face[0], y: face[1], k: g.k });
  const shake = !A && u >= 8.30 - x.t0 && u < 8.63 - x.t0 ? 2 * Math.sin((u - (8.30 - x.t0)) * 80) : 0;
  const body = R.back + R.floor + g.pool + R.mid + R.bedBack + R.cover + D.back + g.svg + BL + D.mid + D.front + rim(R, g.pose, g.at, 5) + R.over + R.front + R.tail;
  return shake ? `<g transform="translate(${shake.toFixed(2)} ${(shake * 0.6).toFixed(2)})">${body}</g>` : body;
}

// =============================================================== SHOT 5
function shot5(t, x) {
  const u = t - x.t0, p = ease((u - 1.07) / 0.4), pitch = -8 + (-14 + 8) * p;
  resetIds();
  const R = jdRoom("JD-HEARTH", t, { sets: x.TIM.sets, over: { pitch }, seed: 5 });
  const land = pxAt(R, [455, 205, 0]), flue = R.hearth.flue, k = land.k;
  const yaw0 = 60, dist = 6, yawEnd = yaw0 + 150;
  // he ends his run at the landing crouch; the walk adds dist * k * sin(yawEnd) on screen
  const startX = land.x - dist * k * Math.sin(yawEnd * Math.PI / 180);
  const at = { x: startX, y: land.y, k, walk: true };
  const S = JD.wheel(u, { yaw: yaw0, turn: 150, dist, at, flue: [flue.x, flue.y] });
  const D = JD.draw(S, at, { clip: undefined });
  const wisps = u > 34 / 30 ? JD.smokeWisps(u - 34 / 30, { at: [land.x, land.y - 2.4 * k], k, n: 5 }) : "";
  return R.back + R.floor + R.mid + D.back + D.mid + D.front + wisps + R.over + R.front + R.tail;
}

// =============================================================== SHOT 11
function shot11(t, x) {
  const u = t - x.t0;
  resetIds();
  const R = jdRoom("JD-HEARTH", t, { sets: x.TIM.sets, over: { push: [1100, 1150] }, p: u / 2.7, seed: 11 });
  const flue = R.hearth.flue, k = 25.5 * flue.s;
  const F = JD.flueScramble(u, { at: [flue.x, flue.y], k, flareAt: 35.13 - 34.0 });
  return R.back + R.floor + R.mid + F.svg + R.over + R.front + R.tail;
}

export const shots = [{ shot: 3, draw: shot3 }, { shot: 4, draw: shot4 }, { shot: 5, draw: shot5 }, { shot: 11, draw: shot11 }];
