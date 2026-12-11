// Slice p2c (Jersey Devil, 11 Dec 2026): shots 19 (JD-GAP, hooves under the door) and 20 (F-DOOR, the girl drops the bar, the kick). SHOT-SPEC-P2 l.143-end. Raw px (the board mirrors).
// His part is only JD.doorLean (hooves, shadows); the girl: reachTo (both hands on the bar), turnTo (back to the door -> facing the lens, via front).
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { doorLean } from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")), SETS = TIM.sets;
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const girl = preset("girl-linen", { owner: "girl" });
const mk = (view, t, n, p, over) => { resetIds(); return jdRoom(view, t, { sets: SETS, seed: n, over: over ?? {}, p }); };
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");

// ================================================================ SHOT 19  JD-GAP 53.30-54.90
const GAPK = 1;   // tunable: hoof k multiplier (spec: each hoof >= 70 px wide)
function shot19(t, x) {
  const u = t - x.t0, p = clamp(u / (x.t1 - x.t0)), R = mk("JD-GAP", t, 19, p, { F: 1200 + 40 * p });
  const a = R.door.anchors, A = a.gapA, B = a.gapB, mid = a.gapMid;
  const k = HH * (mid.s ?? A.s) * GAPK;
  const D = doorLean(u, { at: { x: mid.x, y: (A.y + B.y) / 2, k }, gap: 0.25, id: "jd19" });
  return R.back + R.floor + R.mid + R.bedBack + R.cover + D.shadows + D.back + R.over + R.front + R.tail;
}

// ================================================================ SHOT 20  F-DOOR 54.90-56.40
const GA = actor(girl, { dir: 1 });
const near = (Y) => (Math.sin(Y * Math.PI / 180) >= 0 ? "R" : "L");
function shot20(t, x) {
  const u = t - x.t0, p = clamp(u / (x.t1 - x.t0)), R = mk("F-DOOR", t, 20, p, { F: 840 });
  const q = R.cam.project([92, 378, 0]), k = HH * q.s, fg = { x: q.x, y: q.y };
  const an = R.door.anchors, near1 = an.barE ?? an.barGrip, far1 = an.barGrip;
  const Y0 = 180;                                                       // back to us, facing the door
  let s0 = { ...GA.rest(0), Y: Y0 };
  const tgt = (g) => () => [(g.x - fg.x) / k, (fg.y - g.y) / k];
  s0 = reachTo(GA, s0, "L", tgt(near1), { t, t0: 54.90, t1: 56.00, ramp: 0.33, pose: "hold", step: false, comfort: 1 });
  s0 = reachTo(GA, s0, "R", tgt(far1), { t, t0: 54.90, t1: 56.00, ramp: 0.33, pose: "hold", step: false, comfort: 1 });
  // turn 55.90-56.40 (front): from the reached state
  let pose = s0.pose, Y = s0.Y, xo = s0.x ?? 0;
  if (t >= 55.90) {
    const clip = turnTo(GA, { pose: s0.pose, Y: s0.Y, x: s0.x ?? 0 }, 0, { via: "front", dur: 0.5, lead: 0.1 });
    const s = play(t - 55.90, clip); pose = s.pose; Y = s.yaw; xo = s.x;
  }
  const kick = clamp((t - 55.63) / 0.1), jolt = 8 * Math.sin(Math.PI * clamp((t - 55.63) / 0.2));
  const shut = t >= 55.63 && t < 55.90;
  pose = { ...pose, head: { ...(pose.head ?? {}), nod: (pose.head?.nod ?? 0) + jolt }, expr: shut ? { state: "shut" } : { state: "fear", look: 0 } };
  void kick;
  const at = { x: fg.x + xo * k, y: fg.y, k, yaw: Y, on: "floorG" };
  logSurface({ id: "floorG", a: [fg.x - 500, fg.y], b: [fg.x + 500, fg.y] });
  x.face(at.x, at.y - 4.6 * k, 0.45 * k);
  const sh = t >= 55.63 && t < 55.80 ? 4 * Math.sin((t - 55.63) * 30 * 2.1) : 0;
  const body = drawLayered(girl, pose, at) + rim(R, girl, pose, at, 5);
  const fr = R.back + R.floor + R.poolAt([92, 378], { r: 45 }) + R.mid + R.bedBack + R.cover + body + R.over + R.front + R.tail;
  return sh ? `<g transform="translate(${sh.toFixed(2)} ${(-sh * 0.5).toFixed(2)})">${fr}</g>` : fr;
}

export const shots = [{ shot: 19, draw: shot19 }, { shot: 20, draw: shot20 }];
